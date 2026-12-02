// Development-only checks for the 比價 view, run after smoke-more.js, against local fake platform
// pages and a fake model API (test/mock-shop.js). Not included in the packaged app.
const fs = require('fs');
const path = require('path');

module.exports = async function run(win, app) {
  const mock = await require('./mock-shop.js').start();
  process.env.WB_SHOP_MOCK = mock.url;
  const exec = async (name, body) => {
    let out, err;
    try { out = await win.webContents.executeJavaScript(body); } catch (e) { err = String(e); }
    console.log(name + ' ' + JSON.stringify({ out, err }));
    return out;
  };
  const pre = `const wait=ms=>new Promise(r=>setTimeout(r,ms));const o={};const $=s=>document.querySelector(s);const $$=s=>[...document.querySelectorAll(s)];
    const idle=async(max)=>{for(let i=0;i<(max||120);i++){await wait(250);if(!$('#c-status .spin')&&!$('#c-best .spin'))return true}return false};
    const status=()=>Object.fromEntries($$('#c-status .cstr').map(r=>[r.dataset.cpf,r.querySelector('.sx').className.replace('sx','').trim()+':'+r.querySelector('.sx').textContent]));
    const best=()=>{const b=$('#c-best .cbest');return b?{none:b.classList.contains('none')||undefined,lab:(b.querySelector('.lab')||{}).textContent,price:(b.querySelector('.pr')||{}).textContent,title:(b.querySelector('.ti')||{}).textContent,why:(b.querySelector('.why')||{}).textContent}:null};
    const setv=(sel,v)=>{const el=$(sel);el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))};
    const check=(k,v)=>{const el=$('[data-cf="'+k+'"]');el.checked=v;el.dispatchEvent(new Event('input',{bubbles:true}))};
    const act=(a,pf)=>$('[data-act="'+a+'"]'+(pf?'[data-pf="'+pf+'"]':'')).click();`;

  // Settings: asked for before the first check; the key is stored encrypted; the connection test talks to the API.
  await exec('SMOKECMPSET', `(async()=>{${pre}
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'3',ctrlKey:true,bubbles:true}));await wait(200);
    o.view=location.hash;o.empty=!!$('#c-list .empty');o.tabs=$$('.tabs a').map(a=>a.textContent);
    o.pfs=$$('#c-pfs .cat .nm').map(n=>n.textContent);
    $('#c-q').value='SFP-10G-LR';$('#c-go').click();await wait(200);
    o.askedForSettings=!!$('#cs-pre');o.toast=$$('.toast').map(x=>x.textContent).pop();
    o.claudeModel=$('#cs-model').value;
    $('#cs-base').value=${JSON.stringify(mock.url)};$('#cs-key').value='test-key';
    act('cs-test');await wait(1500);
    o.test=($('.smsg')||{}).textContent;
    act('cs-save');await wait(300);o.closed=!$('#cs-pre');
    return o})()`);
  let aiFile = null;
  try { const c = JSON.parse(fs.readFileSync(path.join(app.getPath('userData'), 'ai.json'), 'utf8')); aiFile = { kind: c.kind, model: c.model, enc: c.enc, plainKeyOnDisk: JSON.stringify(c).includes('test-key') }; } catch (e) { aiFile = String(e); }
  const claudeReq = mock.log.find((x) => x.path === '/v1/messages');
  console.log('SMOKECMPDISK ' + JSON.stringify({ aiFile, claudeReq: claudeReq && { key: claudeReq.headers['x-api-key'] || claudeReq.headers.authorization, model: claudeReq.body.model, format: claudeReq.body.output_config && claudeReq.body.output_config.format.type, effort: claudeReq.body.output_config && claudeReq.body.output_config.effort, beta: claudeReq.headers['anthropic-beta'] || null } }));

  // A full check over all five platforms: two read fine, two need the user, one has nothing.
  await exec('SMOKECMPRUN', `(async()=>{${pre}
    $$('#c-pfs .cat[aria-pressed="false"]').forEach(b=>b.click());
    $('#c-q').value='SFP-10G-LR';$('#c-qty').value='10';$('#c-go').click();
    o.idle=await idle(160);
    o.status=status();o.best=best();
    o.rows=$$('#c-list tbody tr').length;o.count=$('#c-count').textContent;
    o.titles=$$('#c-list tbody tr .ctitle .link').map(x=>x.textContent);
    return o})()`);

  // Filters work on the listings already read; the AI's pick gives way when it no longer passes.
  await exec('SMOKECMPFILT', `(async()=>{${pre}
    check('official',true);await wait(100);o.officialBest=best();o.officialRows=$$('#c-list tbody tr').length;
    check('official',false);setv('[data-cf="minRate"]','98');check('strict',true);await wait(100);o.strictBest=best();o.strictRows=$$('#c-list tbody tr').length;
    setv('[data-cf="minRate"]','');check('strict',false);await wait(100);
    act('c-out');await wait(100);o.withOut=$$('#c-list tbody tr').length;o.outPills=$$('#c-list tr.out .pill').map(x=>x.textContent);act('c-out');
    setv('[data-cf="sort"]','sales');await wait(100);o.sortedBySales=$$('#c-list tbody tr td:nth-child(5)').map(x=>x.textContent).slice(0,3);setv('[data-cf="sort"]','price');
    return o})()`);

  // Taobao after signing in; 1688 after its check page clears by itself ("Continue" reads the page as it is).
  await exec('SMOKECMPMORE', `(async()=>{${pre}
    act('c-login','taobao');await wait(1200);
    act('c-cont','taobao');await wait(300);await idle(120);
    act('c-cont','a1688');await wait(300);await idle(120);
    o.status=status();o.best=best();o.rows=$$('#c-list tbody tr').length;
    o.hist=$$('#c-hist .cat .nm').map(n=>n.textContent);
    act('c-exp');await wait(800);o.exportToast=$$('.toast').map(x=>x.textContent).pop();
    return o})()`);
  let saved = null;
  try {
    const c = JSON.parse(fs.readFileSync(path.join(app.getPath('userData'), 'data', 'compare.json'), 'utf8'));
    const runs = Object.values(c);
    saved = { runs: runs.length, q: runs[0].q, qty: runs[0].qty, best: runs[0].best, pick: runs[0].pick && runs[0].pick.best, items: Object.values(runs[0].pf).reduce((n, p) => n + p.items.length, 0) };
  } catch (e) { saved = String(e); }
  const exported = fs.readdirSync(app.getPath('userData')).filter((n) => /\.xlsx$/.test(n) && n.includes('SFP'));
  console.log('SMOKECMPSAVED ' + JSON.stringify({ saved, exported }));

  // An OpenAI-style provider; then BOM → compare, and a saved check opened again.
  await exec('SMOKECMPOAI', `(async()=>{${pre}
    $('#c-set').click();await wait(100);
    const s=$('#cs-pre');s.value='other';s.dispatchEvent(new Event('change',{bubbles:true}));
    $('#cs-base').value=${JSON.stringify(mock.url + '/v1')};$('#cs-model').value='mock-model';$('#cs-key').value='k2';
    act('cs-save');await wait(300);
    for(const pf of ['taobao','jd','a1688','pdd']){const b=$('#c-pfs .cat[data-pf="'+pf+'"]');if(b.getAttribute('aria-pressed')==='true')b.click()}
    $('#c-q').value='SFP-10G-LR';$('#c-qty').value='1';$('#c-go').click();await wait(300);await idle(120);
    o.status=status();o.best=best();
    location.hash='#bom';await wait(150);
    const row=$('#b-list tr.r');if(row){row.click();await wait(150);if(!$('[data-act="bom-cmp"]')){$('#b-list tr.r').click();await wait(150)}const b=$('[data-act="bom-cmp"]');o.bomBtn=b&&b.textContent;if(b){b.click();await wait(200)}}
    o.afterBom={view:location.hash,q:$('#c-q').value};
    $$('#c-hist .cat')[1].click();await wait(200);o.reopened={q:$('#c-q').value,qty:$('#c-qty').value,best:best(),rows:$$('#c-list tbody tr').length};
    return o})()`);
  const oai = mock.log.filter((x) => x.path === '/v1/chat/completions');
  console.log('SMOKECMPOAIREQ ' + JSON.stringify({ n: oai.length, auth: oai[0] && oai[0].headers.authorization, model: oai[0] && oai[0].body.model, format: oai[0] && oai[0].body.response_format }));

  if (process.env.WB_SHOT) {
    const shot = async (name) => { await new Promise((r) => setTimeout(r, 300)); fs.writeFileSync(path.join(process.env.WB_SHOT, name + '.png'), (await win.webContents.capturePage()).toPNG()); };
    await win.webContents.executeJavaScript(`location.hash='#compare';window.scrollTo(0,0)`);
    await shot('5-compare');
    await win.webContents.executeJavaScript(`document.querySelector('#c-set').click()`);
    await shot('6-settings');
    await win.webContents.executeJavaScript(`document.querySelector('[data-act="cs-close"]').click();window.scrollTo(0,400)`);
    await shot('7-compare-list');
  }
  mock.close();
};
