// Development-only end-to-end check. Run: WB_SMOKE=full WB_USERDATA=<empty dir> npx electron .
// Not included in the packaged app.
const fs = require('fs');
const path = require('path');

module.exports = async function run(win, app, mergeInto) {
  const scenario = `(async()=>{
    const wait=ms=>new Promise(r=>setTimeout(r,ms));
    const out={};
    const ws=XLSX.utils.aoa_to_sheet([
      ['採購清單 2026'],[],
      ['物料編碼','物料名稱','规格型号','数量','单价(元)','供应商','采购日期'],
      ['M-001','光模塊','SFP-10G-LR',10,850,'甲公司',new Date(2026,9,12)],
      ['M-002','光模塊','SFP-10G-LR',4,790,'乙公司','2026-10-20'],
      ['M-003','尾纖','LC-LC 3m',100,'12.5','甲公司',''],
      ['','合計','','','','','']]);
    const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Sheet1');
    const buf=XLSX.write(wb,{type:'array',bookType:'xlsx'});
    const dt=new DataTransfer();dt.items.add(new File([buf],'測試清單.xlsx'));
    const inp=document.querySelector('#b-file');inp.files=dt.files;inp.dispatchEvent(new Event('change'));
    await wait(800);
    out.map=[...document.querySelectorAll('[data-map]')].map(s=>s.value);
    out.go=document.querySelector('#imp-go')&&document.querySelector('#imp-go').textContent;
    document.querySelector('#imp-go').click();await wait(800);
    out.bomRows=document.querySelectorAll('#b-list tr.r').length;
    out.stats=document.querySelector('#b-stats').innerText.replace(/\\s+/g,' ');
    document.querySelector('#b-q').value='SFP';document.querySelector('#b-q').dispatchEvent(new Event('input'));await wait(100);
    out.searchSFP=document.querySelectorAll('#b-list tr.r').length;
    document.querySelector('#b-list tr.r').click();await wait(200);
    out.lowestShown=!!document.querySelector('.hist tr.low');
    out.lowestPrice=document.querySelector('.hist tr.low td.n')&&document.querySelector('.hist tr.low td.n').textContent;
    location.hash='#files';await wait(100);
    document.querySelector('#f-add').click();await wait(100);
    document.querySelector('#ff-loc').value='\\\\\\\\NAS\\\\項目\\\\合同.pdf';
    document.querySelector('#ff-tags').value='合同, 2026';
    document.querySelector('#file-form').requestSubmit();await wait(400);
    out.files=document.querySelectorAll('#f-list .frow').length;
    out.fileName=document.querySelector('#f-list .fname')&&document.querySelector('#f-list .fname').textContent;
    out.fileType=document.querySelector('#f-list .ft')&&document.querySelector('#f-list .ft').textContent;
    out.openExe=await window.api.open('C:\\\\Windows\\\\notepad.exe');
    document.querySelector('#lang').value='ja';document.querySelector('#lang').dispatchEvent(new Event('change'));await wait(100);
    out.jaTabs=[...document.querySelectorAll('.tabs a')].map(a=>a.textContent);
    document.querySelector('#lang').value='zh-TW';document.querySelector('#lang').dispatchEvent(new Event('change'));
    return out;
  })()`;
  let out, err;
  try { out = await win.webContents.executeJavaScript(scenario); } catch (e) { err = String(e); }
  const dataDir = path.join(app.getPath('userData'), 'data');
  const onDisk = fs.readdirSync(dataDir);
  const bom = JSON.parse(fs.readFileSync(path.join(dataDir, 'bom.json'), 'utf8'));
  const bomRowsOnDisk = Object.values(bom).reduce((a, d) => a + d.rows.length, 0);
  const firstRow = Object.values(bom)[0].rows[0];
  // merge: incoming replaces same id, adds new ones, appends unknown categories
  const m = mergeInto(
    { files: { a: { name: 'old' } }, bom: {}, phrases: {}, config: { files: { cats: [{ id: 'tech', name: 'x' }] } } },
    { files: { a: { name: 'new' }, b: { name: 'b' } }, phrases: { p: { t: {} } }, config: { files: { cats: [{ id: 'tech', name: 'y' }, { id: 'c9', name: 'z' }] } } }
  );
  const merge = { names: Object.values(m.out.files).map((f) => f.name), cats: m.out.config.files.cats.map((c) => c.id + ':' + c.name), n: m.n };
  console.log('SMOKEFULL ' + JSON.stringify({ out, err, onDisk, bomRowsOnDisk, firstRow, merge }));

  // Folder entry: expands into its contents grouped by type; subfolders expand in place.
  const root = path.join(app.getPath('userData'), 'Claude工作環境');
  fs.mkdirSync(path.join(root, '方案'), { recursive: true });
  for (const f of ['a.pdf', 'b.PDF', '報告.docx', '清單.xlsx', '數據.csv', 'note.txt', 'x.unknown', 'desktop.ini', '~$報告.docx']) fs.writeFileSync(path.join(root, f), 'x');
  fs.writeFileSync(path.join(root, '方案', '圖.dwg'), 'x');
  const js = JSON.stringify(root);
  const folder = `(async()=>{
    const wait=ms=>new Promise(r=>setTimeout(r,ms));const o={};
    document.querySelector('#f-add').click();await wait(100);
    document.querySelector('#ff-loc').value=${js};document.querySelector('#ff-name').value='Claude工作環境';
    document.querySelector('#file-form').requestSubmit();await wait(400);
    const row=[...document.querySelectorAll('#f-list .fname')].find(n=>n.textContent.includes('Claude工作環境'));
    o.isDirRow=row&&row.getAttribute('role')==='button';
    row.click();await wait(500);
    o.groups=[...document.querySelectorAll('.tree > .tgrp > .tgh')].map(b=>b.textContent.replace(/[▾▸]/g,'').trim());
    o.items=document.querySelectorAll('.tree .titem').length;
    o.bar=document.querySelector('.tbar span')&&document.querySelector('.tbar span').textContent;
    const sub=[...document.querySelectorAll('.tree .tname.clickable')].find(n=>n.textContent.includes('方案'));
    sub.click();await wait(500);
    o.subItems=[...document.querySelectorAll('.tsub .tname')].map(n=>n.textContent);
    const pdfHead=[...document.querySelectorAll('.tree > .tgrp > .tgh')].find(b=>b.textContent.includes('PDF'));
    pdfHead.click();await wait(100);
    o.afterCollapse=document.querySelectorAll('.tree .titem').length;
    return o;})()`;
  let fo, ferr;
  try { fo = await win.webContents.executeJavaScript(folder); } catch (e) { ferr = String(e); }
  console.log('SMOKEDIR ' + JSON.stringify({ fo, ferr }));

  // Groups: create, drag an entry in, drag the group to the top, rename, collapse (remembered).
  const groups = `(async()=>{
    const wait=ms=>new Promise(r=>setTimeout(r,ms));const o={};const $=s=>document.querySelector(s);
    const names=()=>[...document.querySelectorAll('.fgt')].map(b=>b.textContent.replace(/[▾▸]/g,'').trim());
    const sec=n=>[...document.querySelectorAll('.fgrp')].find(s=>{const b=s.querySelector('.fgt');return b&&b.textContent.includes(n)});
    o.before=names().slice(0,3);
    $('[data-act="grp-add"]').click();await wait(50);
    $('#grpadd-name').value='Vibe Coding';$('#grpadd-form').requestSubmit();await wait(300);
    o.afterAdd=names().slice(-1);
    o.emptyHint=!!sec('Vibe Coding').querySelector('.fgempty');
    const row=[...document.querySelectorAll('.frow')].find(r=>r.textContent.includes('合同.pdf'));
    const dt=new DataTransfer();row.dispatchEvent(new DragEvent('dragstart',{bubbles:true,dataTransfer:dt}));
    const tg=sec('Vibe Coding');
    tg.dispatchEvent(new DragEvent('dragover',{bubbles:true,cancelable:true,dataTransfer:dt}));
    tg.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:dt}));
    document.dispatchEvent(new DragEvent('dragend',{bubbles:true}));await wait(300);
    o.vibeHas=[...sec('Vibe Coding').querySelectorAll('.fname')].map(n=>n.textContent);
    const vh=sec('Vibe Coding').querySelector('.fgh');
    const dt2=new DataTransfer();vh.dispatchEvent(new DragEvent('dragstart',{bubbles:true,dataTransfer:dt2}));
    const first=$('.fgrp[data-gsec]');const r=first.getBoundingClientRect();
    first.dispatchEvent(new DragEvent('dragover',{bubbles:true,cancelable:true,dataTransfer:dt2,clientX:r.left+5,clientY:r.top+2}));
    first.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:dt2}));
    document.dispatchEvent(new DragEvent('dragend',{bubbles:true}));await wait(300);
    o.afterReorder=names().slice(0,3);
    sec('Vibe Coding').querySelector('[data-act="g-ren"]').click();await wait(50);
    $('#gren-name').value='Vibe Coding 項目';$('#gren-form').requestSubmit();await wait(300);
    o.afterRename=names()[0];
    sec('Vibe Coding 項目').querySelector('.fgt').click();await wait(100);
    o.collapsed=!sec('Vibe Coding 項目').querySelector('.fgb');
    o.remembered=localStorage.getItem('tw-fclosed');
    o.sidebar=[...document.querySelectorAll('#f-cats .cat .nm')].map(n=>n.textContent).slice(0,3);
    return o;})()`;
  let go, gerr;
  try { go = await win.webContents.executeJavaScript(groups); } catch (e) { gerr = String(e); }
  let cfg = null; try { cfg = JSON.parse(fs.readFileSync(path.join(dataDir, 'config.json'), 'utf8')).files.cats.slice(0, 2).map((c) => typeof c.name === 'string' ? c.name : c.name['zh-TW']); } catch (e) { cfg = String(e); }
  console.log('SMOKEGRP ' + JSON.stringify({ go, gerr, cfgFirstTwo: cfg }));

  await require('./smoke-more.js')(win, app, root);
  await require('./smoke-cmp.js')(win, app);
};
