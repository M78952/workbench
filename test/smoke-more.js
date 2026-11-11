// Development-only checks, run after smoke-full.js: search folder and refresh, dragging things in,
// path check, shortcuts, BOM price hints and export. Not included in the packaged app.
const fs = require('fs');
const path = require('path');

module.exports = async function run(win, app, root) {
  const exec = async (name, body) => {
    let out, err;
    try { out = await win.webContents.executeJavaScript(body); } catch (e) { err = String(e); }
    console.log(name + ' ' + JSON.stringify({ out, err }));
    return out;
  };
  const pre = `const wait=ms=>new Promise(r=>setTimeout(r,ms));const o={};const $=s=>document.querySelector(s);const $$=s=>[...document.querySelectorAll(s)];
    const type=async v=>{$('#f-q').value=v;$('#f-q').dispatchEvent(new Event('input'));await wait(150)};
    const vibe=()=>$$('.fgrp').find(s=>{const b=s.querySelector('.fgt');return b&&b.textContent.includes('Vibe')});`;
  const dataDir = path.join(app.getPath('userData'), 'data');

  // Search folder: pick it (the dialog is replaced by WB_PICK), browse it, search it, drag a hit into a group.
  process.env.WB_PICK = root;
  await exec('SMOKEROOT', `(async()=>{${pre}
    location.hash='#files';await wait(100);
    o.noneBar=!!$('.rootnone');
    $('[data-act="root-pick"]').click();await wait(1200);
    o.rootSec=!!$('.rootsec');
    o.stat=$('.rstat')&&$('.rstat').textContent;
    o.side=$$('#f-cats .cat .nm').map(n=>n.textContent).slice(0,2);
    o.rootGroups=$$('.roottree > .tgrp > .tgh').map(b=>b.textContent.replace(/[▾▸]/g,'').trim());
    await type('圖');
    o.hit1=$$('#f-rootq .titem.hit .tname').map(n=>n.textContent);
    await type('dwg 方案');
    o.hit2=$$('#f-rootq .titem.hit').length;
    await type('pdf');
    o.hitPdf=$$('#f-rootq .titem.hit').length;
    o.entryPdf=$$('#f-list .frow .fname').map(n=>n.textContent);
    await type('圖');
    const hit=$('#f-rootq .titem.hit');const dt=new DataTransfer();
    hit.dispatchEvent(new DragEvent('dragstart',{bubbles:true,dataTransfer:dt}));
    const cat=$$('#f-cats .cat[data-drop-cat]').find(c=>c.textContent.includes('Vibe'));
    cat.dispatchEvent(new DragEvent('dragover',{bubbles:true,cancelable:true,dataTransfer:dt}));
    cat.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:dt}));
    document.dispatchEvent(new DragEvent('dragend',{bubbles:true}));await wait(400);
    await type('');
    if(!vibe().querySelector('.fgb')){vibe().querySelector('.fgt').click();await wait(100)}
    o.vibe=[...vibe().querySelectorAll('.fname')].map(n=>n.textContent);
    return o})()`);
  let rootOnDisk = null;
  try { rootOnDisk = JSON.parse(fs.readFileSync(path.join(dataDir, 'config.json'), 'utf8')).root.path === root; } catch (e) { rootOnDisk = String(e); }

  // Refresh: a file added on disk afterwards shows up only after refreshing.
  fs.writeFileSync(path.join(root, '方案', '新設備清單.xlsx'), 'x');
  fs.mkdirSync(path.join(root, '項目v1.2'), { recursive: true });
  await exec('SMOKEREFRESH', `(async()=>{${pre}
    await type('新設備');o.before=$$('#f-rootq .titem.hit').length;
    await type('');
    $('#f-refresh').click();await wait(1200);
    o.toast=$$('.toast').map(x=>x.textContent).pop();
    await type('新設備');o.after=$$('#f-rootq .titem.hit .tname').map(n=>n.textContent);
    await type('');
    return o})()`);

  // Things dragged in from outside (text here; real Explorer files go through the same code with their paths),
  // duplicates skipped, a missing local path flagged, a folder with a dot in its name recognised as a folder.
  const dotted = JSON.stringify(path.join(root, '項目v1.2'));
  await exec('SMOKEDROP', `(async()=>{${pre}
    const total=()=>+$('#f-cats .cat[data-fcat="all"] .n').textContent;
    const drop=async text=>{const dt=new DataTransfer();dt.setData('text/plain',text);const tg=$('#f-list');
      tg.dispatchEvent(new DragEvent('dragover',{bubbles:true,cancelable:true,dataTransfer:dt}));o.zone=tg.classList.contains('dragover');
      tg.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:dt}));await wait(700)};
    o.n0=total();
    const text=['C:\\\\__wb_missing__\\\\舊圖紙.pdf','https://example.com/spec',${dotted}].join('\\n');
    await drop(text);o.n1=total();
    await drop(text);o.n2=total();o.dupToast=$$('.toast').map(x=>x.textContent).pop();
    await wait(600);
    const rowOf=n=>$$('#f-list .frow').find(r=>r.querySelector('.fname').textContent.includes(n));
    o.missing=$$('#f-list .frow').filter(r=>r.querySelector('.pill.bad')).map(r=>r.querySelector('.fname').textContent);
    o.dottedType=rowOf('項目v1.2')&&rowOf('項目v1.2').querySelector('.ft').textContent;
    o.linkType=rowOf('spec')&&rowOf('spec').querySelector('.ft').textContent;
    $('#f-add').click();await wait(100);$('[data-act="pick-dir"]').click();await wait(300);
    o.picked=$('#ff-loc').value===${JSON.stringify(root)};$('[data-act="form-close"]').click();
    $('[data-act="fg-all-close"]').click();await wait(100);o.allClosed=$$('#f-list .fgb').length;
    $('[data-act="fg-all-open"]').click();await wait(100);o.allOpen=$$('#f-list .fgb').length;
    return o})()`);

  // Optional screenshots for a visual check: WB_SHOT=<folder>
  const shot = async (name) => {
    if (!process.env.WB_SHOT) return;
    await new Promise((r) => setTimeout(r, 300));
    fs.writeFileSync(path.join(process.env.WB_SHOT, name + '.png'), (await win.webContents.capturePage()).toPNG());
  };
  if (process.env.WB_SHOT) {
    const set = (js) => win.webContents.executeJavaScript('(async()=>{' + pre + js + '})()');
    await set("window.scrollTo(0,0);await type('')");
    await shot('1-files');
    await set("await type('pdf')");
    await shot('2-search');
    await set("await type('');$('#f-add').click();await wait(100)");
    await shot('3-form');
    await set("$('[data-act=form-close]').click();location.hash='#bom';await wait(200);$('#b-q').value='';$('#b-q').dispatchEvent(new Event('input'));await wait(100)");
    await shot('4-bom');
    await set("location.hash='#files';await wait(200)");
  }

  // Shortcuts, BOM price hints, several-word search, export of the filtered rows.
  await exec('SMOKEBOM', `(async()=>{${pre}
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'2',ctrlKey:true,bubbles:true}));await wait(200);o.tab=location.hash;
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'f',ctrlKey:true,bubbles:true}));o.focus=document.activeElement.id;
    const q=async v=>{$('#b-q').value=v;$('#b-q').dispatchEvent(new Event('input'));await wait(150)};
    await q('');
    o.lowest=$$('#b-list tr.r').filter(r=>r.querySelector('.pill.ok')).map(r=>r.children[5].textContent.trim());
    o.above=$$('#b-list tr.r .above').map(x=>x.textContent);
    await q('sfp 乙公司');o.multi=$$('#b-list tr.r').length;
    $('#b-exp').click();await wait(900);o.toast=$$('.toast').map(x=>x.textContent).pop();
    await q('');
    location.hash='#files';await wait(150);
    $('[data-act="root-remove"]').click();await wait(100);$('[data-act="root-remove-yes"]').click();await wait(300);
    o.removed=!$('.rootsec')&&!!$('.rootnone');
    return o})()`);
  let exported = null;
  try {
    const f = fs.readdirSync(app.getPath('userData')).find((n) => /^BOM-.*\.xlsx$/.test(n));
    const XLSX = require('xlsx');
    const wb = XLSX.readFile(path.join(app.getPath('userData'), f));
    exported = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1 });
  } catch (e) { exported = String(e); }
  console.log('SMOKEDISK ' + JSON.stringify({ rootOnDisk, exported }));
};
