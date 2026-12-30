// node render.cjs [light] — аватарки out/logo-*.png (или светлые out/light-*.png) и лист с примеркой
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const pre = process.argv[2] === 'light' ? 'light' : 'logo', web = path.dirname(__dirname), M = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };
(async () => { fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
  const s = http.createServer((q, r) => { const f = path.join(web, path.normalize(decodeURIComponent(q.url))); if (!f.startsWith(web) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': M[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f)); }).listen(0, '127.0.0.1'); await new Promise(k => s.once('listening', k));
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => { console.error(e); process.exit(1); }); await p.goto(`http://127.0.0.1:${s.address().port}/logos/${process.argv[2] === 'light' ? 'light' : 'index'}.html`); await p.waitForFunction('window.ready', null, { timeout: 60000 });
  const save = async (f, js) => fs.writeFileSync(path.join(__dirname, 'out', f), Buffer.from((await p.evaluate(`(${js}, document.getElementById('c').toDataURL('image/png'))`)).split(',')[1], 'base64'));
  for (const n of await p.evaluate('names')) await save(`${pre}-${n}.png`, `draw('${n}')`); await save(pre === 'light' ? 'preview-light.png' : 'preview.png', 'sheet()');
  await b.close(); s.close(); })();
