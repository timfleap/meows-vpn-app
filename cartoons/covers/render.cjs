// node render.cjs — все обложки в out/cover-N.png
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const web = path.dirname(__dirname), M = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };
(async () => { fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
  const s = http.createServer((q, r) => { const f = path.join(web, path.normalize(decodeURIComponent(q.url))); if (!f.startsWith(web) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': M[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f)); }).listen(0, '127.0.0.1'); await new Promise(k => s.once('listening', k));
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => { console.error(e); process.exit(1); }); await p.goto(`http://127.0.0.1:${s.address().port}/covers/index.html`); await p.waitForFunction('window.ready', null, { timeout: 60000 });
  for (const n of [1, 2, 3]) fs.writeFileSync(path.join(__dirname, `out/cover-${n}.png`), Buffer.from((await p.evaluate(n => { draw(n); return document.getElementById('c').toDataURL('image/png'); }, n)).split(',')[1], 'base64'));
  await b.close(); s.close(); })();
