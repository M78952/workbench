// 工作臺 — Electron main process.
// Data lives in <userData>/data/*.json, one file per collection, written atomically.
const { app, BrowserWindow, ipcMain, dialog, shell, clipboard, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

if (process.env.WB_USERDATA) app.setPath('userData', process.env.WB_USERDATA);

const COLS = ['files', 'config', 'bom', 'phrases'];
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

// List one folder level: names, sizes and dates. Hidden, system and Office lock files are skipped.
const LIST_LIMIT = 3000;
const SKIP_RE = /^(desktop\.ini|thumbs\.db|\.ds_store)$/i;
ipcMain.handle('listDir', async (e, p) => {
  p = normPath(p);
  if (!p || /^[a-z][a-z0-9+.-]*:\/\//i.test(p)) return { ok: false, reason: 'not a folder' };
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
    const reason = err.code === 'ENOENT' ? 'not found' : err.code === 'ENOTDIR' ? 'not a folder' : err.code === 'EPERM' || err.code === 'EACCES' ? 'no permission' : err.message;
    return { ok: false, reason };
  }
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

function createWindow() {
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({
    width: 1360,
    height: 900,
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
