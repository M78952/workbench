// Development-only: fake platform search pages and a fake model API (Anthropic Messages and
// OpenAI-style chat) for the price comparison test. Not included in the packaged app.
const http = require('http');

const page = (body, extra) => `<!doctype html><html><head><meta charset="utf-8"><title>mock</title></head><body>${body}${extra || ''}</body></html>`;
const jd = () => page(`<ul class="gl">
<li><a href="https://item.jd.com/100001.html"><img alt=""></a><div class="p-name"><a href="https://item.jd.com/100001.html">【京东自营】华为 SFP-10G-LR 万兆单模光模块 10km</a></div><div class="p-price">¥<i>399.00</i></div><div>2万+条评价 好评率99%</div><div>店铺：华为京东自营旗舰店</div></li>
<li><a href="https://item.jd.com/100002.html"><img alt=""></a><div class="p-name"><a href="https://item.jd.com/100002.html">SFP-10G-LR 兼容华为 万兆光模块 单模1310nm</a></div><div class="p-price">¥<i>89.00</i></div><div>5000+条评价 好评率97%</div><div>店铺：光迅通信专营店</div></li>
<li><a href="https://item.jd.com/100003.html"><img alt=""></a><div class="p-name"><a href="https://item.jd.com/100003.html">SFP-10G-LR 光模块 万兆 单模</a></div><div class="p-price">¥<i>59.00</i></div><div>销量：3 好评率：80%</div><div>店铺：小王电子</div></li>
<li><a href="https://item.jd.com/100004.html"><img alt=""></a><div class="p-name"><a href="https://item.jd.com/100004.html">光模块 拔插工具 配件</a></div><div class="p-price">¥<i>9.90</i></div><div>店铺：工具小铺</div></li>
</ul>`);
// Each row also links to substitute parts, like the real LCSC list.
const lcsc = () => page(`<table><tbody>
<tr><td><a href="https://item.szlcsc.com/21594348.html">SFP-10G-LR-MSA-AT</a><div>店铺：立创自营</div><div>替代料：<a href="https://item.szlcsc.com/777001.html">A</a> <a href="https://item.szlcsc.com/777002.html">B</a></div></td><td>1+<br>￥649.79<br>10+<br>￥300.00</td></tr>
<tr><td><a href="https://item.szlcsc.com/21594349.html">SFP-10G-LR</a><div>店铺：立创自营</div><div>近期成交100+单</div><div>替代料：<a href="https://item.szlcsc.com/777003.html">C</a> <a href="https://item.szlcsc.com/777004.html">D</a></div></td><td>1+<br>￥120.00<br>10+<br>￥75.50</td></tr>
<tr><td><a href="https://item.szlcsc.com/21594350.html">SFP-10G-ZR</a><div>店铺：立创自营</div><div>替代料：<a href="https://item.szlcsc.com/777005.html">E</a> <a href="https://item.szlcsc.com/777006.html">F</a></div></td><td>1+<br>￥980.00</td></tr>
</tbody></table>`);
const taobao = (signedIn) => signedIn ? page(`<div class="grid">
<a href="https://item.taobao.com/item.htm?id=5551&amp;ns=1"><div>SFP-10G-LR 原装 万兆单模模块</div><div>¥72.00</div><div>月销 500+</div><div>店铺：网络设备专营</div></a>
<a href="https://item.taobao.com/item.htm?id=5552"><div>SFP-10G-LR 万兆光模块</div><div>¥65.00</div><div>月销 2</div><div>店铺：杂货铺</div></a>
<a href="https://detail.tmall.com/item.htm?id=5553"><div>SFP-10G-LR 全新</div><div>¥70.00</div><div>月销 1000+ 好评率 99%</div><div>店铺：通信器材旗舰店</div></a>
</div>`) : page('<div>亲，请登录</div><div>加载中...</div><iframe src="about:blank#login.taobao.com/member/login.jhtml"></iframe>');
// A check page that turns into results by itself a few seconds later (as if the user had passed it).
const a1688 = () => page('<div id="m">请完成验证：拖动滑块</div>', `<script>setTimeout(function(){document.getElementById('m').innerHTML='<div class="list"><div class="o"><a href="https://detail.1688.com/offer/8881.html">SFP-10G-LR 厂家直供 万兆单模</a><div>¥45.00</div><div>起订 10 个 成交 300+</div><div>店铺：深圳某光电厂</div></div><div class="o"><a href="https://detail.1688.com/offer/8882.html">SFP-10G-LR 批发</a><div>¥48.00</div><div>成交 50+</div><div>店铺：华强北模块行</div></div><div class="o"><a href="https://detail.1688.com/offer/8883.html">SFP-10G-SR 多模</a><div>¥30.00</div><div>店铺：多模专卖</div></div></div>'},6000)</script>`);
const pdd = () => page('<div>暂无相关商品</div>');

/* ---- fake model: reads the card text the way the prompt asks ---- */
const norm = (s) => String(s || '').toLowerCase().replace(/[\s\-_]/g, '');
function extract(user) {
  const q = (/要找的型号：(.*)/.exec(user) || [])[1] || '';
  const qty = +((/采购数量：(\d+)/.exec(user) || [])[1] || 1);
  const items = [];
  const re = /<card i="(\d+)">\n([\s\S]*?)\n<\/card>/g;
  let m;
  while ((m = re.exec(user))) {
    const text = m[2], lines = text.split('\n'), title = lines[0];
    let price = null;
    const tiers = [...text.matchAll(/(\d+)\+\s*\n?[￥¥]\s*([\d.]+)/g)].map((x) => [+x[1], +x[2]]);
    if (tiers.length) { const ok = tiers.filter((x) => x[0] <= qty); price = (ok.length ? ok[ok.length - 1] : tiers[0])[1]; } else { const p = /[￥¥]\s*\n?\s*([\d.]+)/.exec(text); price = p ? +p[1] : null; }
    const shop = ((/店铺[：:]\s*(.+)/.exec(text) || [])[1] || '').trim() || null;
    const sm = /(?:月销|成交|销量[：:]?|近期成交)\s*([\d.]+)(万)?/.exec(text);
    const rm = /好评率[：:]?\s*([\d.]+)%/.exec(text);
    const vm = /([\d.]+)(万)?\+?条评价/.exec(text);
    const tokens = title.split(/\s+/).map(norm);
    const match = /配件|工具/.test(title) ? 'no' : /兼容/.test(title) ? 'similar' : tokens.includes(norm(q)) ? 'exact' : 'similar';
    items.push({
      i: +m[1], title, price, shop, shopType: shop && /自营|旗舰|官方/.test(shop) ? 'official' : shop ? 'normal' : null,
      sales: sm ? +sm[1] * (sm[2] ? 10000 : 1) : null, salesText: sm ? sm[0] : null,
      ratingPct: rm ? +rm[1] : null, ratingText: rm ? rm[0] : null, reviews: vm ? +vm[1] * (vm[2] ? 10000 : 1) : null,
      match, stock: null, note: (/起订\s*\d+\s*个/.exec(text) || [''])[0],
    });
  }
  return { items };
}
function pick(user) {
  const list = JSON.parse(user.split('候选商品（JSON）：\n')[1]);
  const good = list.filter((c) => (c.ratingPct == null || c.ratingPct >= 95) && (c.sales == null || c.sales >= 10)).sort((a, b) => a.price - b.price);
  const best = (good[0] || list[0]).id;
  return { best, alternatives: list.filter((c) => c.id !== best).slice(0, 2).map((c) => c.id), reason: '价格最低且商家可靠（测试）' };
}
const answer = (system, user) => /连接测试/.test(system) ? { ok: true } : /<card i=/.test(user) ? extract(user) : pick(user);

function start() {
  const log = [];
  const srv = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://x');
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      if (req.method === 'POST') {
        let j = {};
        try { j = JSON.parse(body); } catch (e) { /* empty */ }
        log.push({ path: u.pathname, headers: req.headers, body: j });
        res.setHeader('Content-Type', 'application/json');
        if (u.pathname === '/v1/messages') {
          if (req.headers['x-api-key'] !== 'test-key' && req.headers.authorization !== 'Bearer test-key') { res.statusCode = 401; res.end(JSON.stringify({ type: 'error', error: { type: 'authentication_error', message: 'invalid x-api-key' } })); return; }
          const user = j.messages[0].content;
          res.end(JSON.stringify({ id: 'msg_mock', type: 'message', role: 'assistant', model: j.model, content: [{ type: 'text', text: JSON.stringify(answer(j.system, user)) }], stop_reason: 'end_turn', stop_sequence: null, usage: { input_tokens: 100, output_tokens: 50 } }));
          return;
        }
        if (u.pathname === '/v1/chat/completions') {
          if (req.headers.authorization !== 'Bearer k2') { res.statusCode = 401; res.end('{"error":{"message":"bad key"}}'); return; }
          const sys = j.messages[0].content, user = j.messages[1].content;
          res.end(JSON.stringify({ choices: [{ index: 0, message: { role: 'assistant', content: '```json\n' + JSON.stringify(answer(sys, user)) + '\n```' }, finish_reason: 'stop' }], usage: { total_tokens: 150 } }));
          return;
        }
        res.statusCode = 404; res.end('{}');
        return;
      }
      log.push({ path: u.pathname, get: true });
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      const pf = u.pathname.split('/')[1];
      if (u.pathname === '/taobao/home') { res.setHeader('Set-Cookie', 'tb=1; Path=/'); res.end(page('<div>已登录</div>')); return; }
      if (u.pathname.endsWith('/home')) { res.end(page('<div>home</div>')); return; }
      const signedIn = /(^|;\s*)tb=1/.test(req.headers.cookie || '');
      res.end({ jd, lcsc, a1688, pdd, taobao: () => taobao(signedIn) }[pf] ? { jd, lcsc, a1688, pdd, taobao: () => taobao(signedIn) }[pf]() : page('?'));
    });
  });
  return new Promise((resolve) => srv.listen(0, '127.0.0.1', () => resolve({ url: 'http://127.0.0.1:' + srv.address().port, log, close: () => srv.close() })));
}
module.exports = { start };
