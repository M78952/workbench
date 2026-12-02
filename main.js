// 工作臺 — Electron main process.
// Data lives in <userData>/data/*.json, one file per collection, written atomically.
const { app, BrowserWindow, ipcMain, dialog, shell, clipboard, Menu, screen } = require('electron');
const path = require('path');
const fs = require('fs');

if (process.env.WB_USERDATA) app.setPath('userData', process.env.WB_USERDATA);

const COLS = ['files', 'config', 'bom', 'phrases', 'compare'];
const shop = require('./shop.js');
const EXEC_RE = /\.(exe|bat|cmd|com|ps1|psm1|vbs|vbe|js|jse|wsf|wsh|msi|msp|scr|lnk|jar|hta|cpl|reg|pif)$/i;
let win = null;

const dataDir = () => path.join(app.getPath('userData'), 'data');
const colFile = (c) => path.join(dataDir(), c + '.json');

function readCol(c) {
  try { return JSON.parse(fs.readFileSync(colFile(c), 'utf8')); } catch (e) { return null; }
}
function writeCol(c, obj) {
  fs.mkdirSync(dataDir(), { recursive: true });
  const f = colFile(c);
  const tmp = f + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(obj));
  fs.renameSync(tmp, f);
}
function isObj(v) { return v && typeof v === 'object' && !Array.isArray(v); }

ipcMain.handle('load', () => {
  const out = {};
  let fresh = true;
  for (const c of COLS) {
    const v = readCol(c);
    if (v) fresh = false;
    out[c] = isObj(v) ? v : {};
  }
  if (fresh) {
    try {
      out.phrases = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed', 'phrases.json'), 'utf8'));
      writeCol('phrases', out.phrases);
    } catch (e) { /* no seed — start empty */ }
  }
  return out;
});

ipcMain.handle('save', (e, c, obj) => {
  if (!COLS.includes(c) || !isObj(obj)) throw new Error('bad collection');
  writeCol(c, obj);
  return true;
});

ipcMain.handle('export', async () => {
  const d = new Date();
  const stamp = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const r = await dialog.showSaveDialog(win, {
    defaultPath: path.join(app.getPath('documents'), '工作臺數據-' + stamp + '.json'),
    filters: [{ name: 'JSON', extensions: ['json'] }],
  });
  if (r.canceled || !r.filePath) return null;
  const all = { app: 'workbench', format: 1, exportedAt: d.toISOString() };
  for (const c of COLS) all[c] = readCol(c) || {};
  fs.writeFileSync(r.filePath, JSON.stringify(all, null, 1));
  return r.filePath;
});

// Merge an exported file into local data: entries with the same id are replaced, others added.
function mergeInto(local, incoming) {
  const out = { files: { ...local.files }, bom: { ...local.bom }, phrases: { ...local.phrases }, config: { ...local.config } };
  const n = { f: 0, b: 0, p: 0 };
  for (const [id, v] of Object.entries(isObj(incoming.files) ? incoming.files : {})) if (isObj(v)) { out.files[id] = v; n.f++; }
  for (const [id, v] of Object.entries(isObj(incoming.bom) ? incoming.bom : {})) if (isObj(v)) { out.bom[id] = v; n.b += Array.isArray(v.rows) ? v.rows.length : 0; }
  for (const [id, v] of Object.entries(isObj(incoming.phrases) ? incoming.phrases : {})) if (isObj(v)) { out.phrases[id] = v; n.p++; }
  const inCats = incoming.config && incoming.config.files && Array.isArray(incoming.config.files.cats) ? incoming.config.files.cats : null;
  if (inCats) {
    const mine = out.config.files && Array.isArray(out.config.files.cats) ? out.config.files.cats.slice() : null;
    if (!mine) out.config.files = { cats: inCats };
    else {
      const ids = new Set(mine.map((c) => c.id));
      inCats.forEach((c) => { if (c && c.id && !ids.has(c.id)) mine.push(c); });
      out.config.files = { cats: mine };
    }
  }
  return { out, n };
}

ipcMain.handle('import', async () => {
  const r = await dialog.showOpenDialog(win, { properties: ['openFile'], filters: [{ name: 'JSON', extensions: ['json'] }] });
  if (r.canceled || !r.filePaths.length) return null;
  let incoming;
  try { incoming = JSON.parse(fs.readFileSync(r.filePaths[0], 'utf8')); } catch (e) { return { error: 'bad' }; }
  if (!isObj(incoming) || incoming.app !== 'workbench') return { error: 'bad' };
  const local = {};
  for (const c of COLS) local[c] = readCol(c) || {};
  const { out, n } = mergeInto(local, incoming);
  for (const c of COLS) writeCol(c, out[c]);
  return { counts: n };
});

function normPath(p) {
  p = String(p || '').trim().replace(/^"|"$/g, '');
  if (/^file:\/\//i.test(p)) { try { p = decodeURIComponent(new URL(p).pathname.replace(/^\/([a-z]:)/i, '$1')); } catch (err) { /* keep as is */ } }
  return p;
}

const isRemote = (p) => /^[a-z][a-z0-9+.-]*:\/\//i.test(p);
const errReason = (err) => err.code === 'ENOENT' ? 'not found' : err.code === 'ENOTDIR' ? 'not a folder' : err.code === 'EPERM' || err.code === 'EACCES' ? 'no permission' : err.message;

// List one folder level: names, sizes and dates. Hidden, system and Office lock files are skipped.
const LIST_LIMIT = 3000;
const SKIP_RE = /^(desktop\.ini|thumbs\.db|\.ds_store)$/i;
ipcMain.handle('listDir', async (e, p) => {
  p = normPath(p);
  if (!p || isRemote(p)) return { ok: false, reason: 'not a folder' };
  try {
    const ents = (await fs.promises.readdir(p, { withFileTypes: true }))
      .filter((d) => !d.name.startsWith('.') && !d.name.startsWith('~$') && !SKIP_RE.test(d.name));
    const list = ents.slice(0, LIST_LIMIT);
    const entries = await Promise.all(list.map(async (d) => {
      const fp = path.join(p, d.name);
      let st = null;
      try { st = await fs.promises.stat(fp); } catch (err) { /* broken link or no access */ }
      const isDir = st ? st.isDirectory() : d.isDirectory();
      return { name: d.name, path: fp, isDir, size: st && !isDir ? st.size : null, mtime: st ? st.mtimeMs : null };
    }));
    return { ok: true, entries, truncated: ents.length > LIST_LIMIT ? LIST_LIMIT : 0 };
  } catch (err) {
    return { ok: false, reason: errReason(err) };
  }
});

// Index everything under the search folder: [name, folder relative to the root, isDir]. No file contents are read.
const SCAN_LIMIT = 60000;
const SCAN_SKIP = /^(node_modules|\$recycle\.bin|system volume information|__pycache__)$/i;
ipcMain.handle('scan', async (e, root) => {
  root = normPath(root);
  if (!root || isRemote(root)) return { ok: false, reason: 'not a folder' };
  const t0 = Date.now();
  try { if (!(await fs.promises.stat(root)).isDirectory()) return { ok: false, reason: 'not a folder' }; } catch (err) { return { ok: false, reason: errReason(err) }; }
  const items = [];
  let files = 0, dirs = 0, skipped = 0, truncated = false;
  const queue = [''];
  while (queue.length && !truncated) {
    const lists = await Promise.all(queue.splice(0, 16).map(async (rel) => {
      try { return [rel, await fs.promises.readdir(path.join(root, rel), { withFileTypes: true })]; } catch (err) { skipped++; return [rel, []]; }
    }));
    for (const [rel, ents] of lists) {
      for (const d of ents) {
        if (d.name.startsWith('.') || d.name.startsWith('~$') || SKIP_RE.test(d.name)) continue;
        if (items.length >= SCAN_LIMIT) { truncated = true; break; }
        const isDir = d.isDirectory(); // links and junctions are listed but not followed
        items.push([d.name, rel, isDir ? 1 : 0]);
        if (isDir) { dirs++; if (!SCAN_SKIP.test(d.name)) queue.push(rel ? rel + path.sep + d.name : d.name); } else files++;
      }
    }
  }
  return { ok: true, items, files, dirs, skipped, truncated, ms: Date.now() - t0 };
});

// Which registered paths exist, and which are folders. Network paths are never reported as missing
// (the share may just be offline); an unreachable host is tried once.
ipcMain.handle('statPaths', async (e, list) => {
  const out = {};
  const dead = new Set();
  for (const raw of Array.isArray(list) ? list.slice(0, 5000) : []) {
    const p = normPath(raw);
    if (!p || isRemote(p)) continue;
    const unc = /^[\\/]{2}([^\\/]+)/.exec(p);
    if (!unc && !/^[a-z]:[\\/]/i.test(p)) continue;
    if (unc && dead.has(unc[1].toLowerCase())) continue;
    let timer;
    try {
      const st = await Promise.race([fs.promises.stat(p), new Promise((_, rej) => { timer = setTimeout(() => rej(Object.assign(new Error('timeout'), { code: 'ETIMEDOUT' })), unc ? 2500 : 8000); })]);
      out[raw] = { ok: true, isDir: st.isDirectory() };
    } catch (err) {
      if (unc) { if (err.code !== 'ENOENT') dead.add(unc[1].toLowerCase()); } else if (err.code === 'ENOENT') out[raw] = { ok: false };
    } finally { clearTimeout(timer); }
  }
  return out;
});

ipcMain.handle('pick', async (e, opt) => {
  opt = opt || {};
  if (process.env.WB_SMOKE) return process.env.WB_PICK ? [process.env.WB_PICK] : [];
  const from = typeof opt.from === 'string' && opt.from ? normPath(opt.from) : undefined;
  const r = await dialog.showOpenDialog(win, { defaultPath: from, properties: opt.dir ? ['openDirectory'] : ['openFile', 'multiSelections'] });
  return r.canceled ? [] : r.filePaths;
});

ipcMain.handle('reveal', (e, p) => {
  p = normPath(p);
  if (!p || isRemote(p)) return false;
  shell.showItemInFolder(path.normalize(p));
  return true;
});

ipcMain.handle('saveFile', async (e, name, data) => {
  if (!(data instanceof Uint8Array) || data.length > 200 * 1024 * 1024) throw new Error('bad data');
  name = String(name || 'export.xlsx').replace(/[\\/:*?"<>|]/g, '_');
  let target;
  if (process.env.WB_SMOKE) target = path.join(app.getPath('userData'), name);
  else {
    const r = await dialog.showSaveDialog(win, { defaultPath: path.join(app.getPath('documents'), name), filters: [{ name: 'Excel', extensions: ['xlsx'] }] });
    if (r.canceled || !r.filePath) return null;
    target = r.filePath;
  }
  fs.writeFileSync(target, Buffer.from(data));
  return target;
});

ipcMain.handle('open', async (e, p) => {
  p = String(p || '').trim().replace(/^"|"$/g, '');
  if (!p) return { ok: false, reason: 'empty' };
  if (/^https?:\/\//i.test(p)) { await shell.openExternal(p); return { ok: true }; }
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(p) && !/^file:\/\//i.test(p)) return { ok: false, reason: 'scheme' };
  p = normPath(p);
  if (EXEC_RE.test(p)) return { ok: false, reason: 'exec' };
  const err = await shell.openPath(p);
  return err ? { ok: false, reason: err } : { ok: true };
});

ipcMain.handle('copy', (e, s) => { clipboard.writeText(String(s == null ? '' : s)); return true; });
ipcMain.handle('openDataDir', async () => { fs.mkdirSync(dataDir(), { recursive: true }); await shell.openPath(dataDir()); return true; });

// Window size, position and zoom are remembered between runs.
const stateFile = () => path.join(app.getPath('userData'), 'window.json');
function readState() {
  let s = {};
  try { s = JSON.parse(fs.readFileSync(stateFile(), 'utf8')) || {}; } catch (e) { return {}; }
  const out = { max: !!s.max, zoom: typeof s.zoom === 'number' && s.zoom >= -3 && s.zoom <= 3 ? s.zoom : 0 };
  if ([s.x, s.y, s.width, s.height].every(Number.isFinite) && s.width >= 900 && s.height >= 600) {
    const onScreen = screen.getAllDisplays().some((d) => {
      const a = d.workArea;
      return s.x < a.x + a.width - 100 && s.x + s.width > a.x + 100 && s.y >= a.y - 10 && s.y < a.y + a.height - 100;
    });
    if (onScreen) Object.assign(out, { x: s.x, y: s.y, width: s.width, height: s.height });
  }
  return out;
}
function saveState() {
  if (!win || win.isDestroyed() || process.env.WB_SMOKE) return;
  try { fs.writeFileSync(stateFile(), JSON.stringify({ ...win.getNormalBounds(), max: win.isMaximized(), zoom: win.webContents.getZoomLevel() })); } catch (e) { /* not worth interrupting exit */ }
}

function createWindow() {
  Menu.setApplicationMenu(null);
  const st = process.env.WB_SMOKE ? {} : readState();
  win = new BrowserWindow({
    width: st.width || 1360,
    height: st.height || 900,
    x: st.x,
    y: st.y,
    minWidth: 900,
    minHeight: 600,
    title: '工作臺',
    backgroundColor: '#F3F4F6',
    show: !process.env.WB_SMOKE,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  // Links never navigate the app window: web links open in the default browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  // The window only ever shows the app page; anything else (dropped files, links) is kept out.
  win.webContents.on('will-navigate', (ev, url) => {
    ev.preventDefault();
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
  });
  if (st.max) win.maximize();
  win.on('close', saveState);
  // The platform windows used for price comparison stay hidden in the background; they go when the app does.
  win.on('closed', () => { shop.closeAll(); app.quit(); });
  win.webContents.on('did-finish-load', () => { if (st.zoom) win.webContents.setZoomLevel(st.zoom); });
  // Ctrl + / Ctrl - / Ctrl 0: text size.
  win.webContents.on('before-input-event', (ev, input) => {
    if (input.type !== 'keyDown' || !(input.control || input.meta) || input.alt) return;
    const z = win.webContents.getZoomLevel();
    if (input.key === '=' || input.key === '+') win.webContents.setZoomLevel(Math.min(z + 0.5, 3));
    else if (input.key === '-') win.webContents.setZoomLevel(Math.max(z - 0.5, -3));
    else if (input.key === '0') win.webContents.setZoomLevel(0);
    else return;
    ev.preventDefault();
  });
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  if (process.env.WB_SMOKE) {
    const errors = [];
    win.webContents.on('console-message', (ev, level, message) => { if (level >= 2) errors.push(message); });
    win.webContents.on('did-finish-load', () => {
      setTimeout(async () => {
        const probe = await win.webContents.executeJavaScript(`({
          title: document.title,
          tabs: [...document.querySelectorAll('.tabs a')].map(a=>a.textContent),
          filesEmpty: !!document.querySelector('#f-list .empty'),
          phraseCards: document.querySelectorAll('#p-list .pcard').length,
          xlsx: typeof XLSX!=='undefined'
        })`);
        console.log('SMOKE ' + JSON.stringify({ probe, errors }));
        if (process.env.WB_SMOKE === 'full') await require('./test/smoke-full.js')(win, app, mergeInto);
        app.quit();
      }, 1500);
    });
  }
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(createWindow);
  app.on('window-all-closed', () => app.quit());
}

module.exports = { mergeInto };
