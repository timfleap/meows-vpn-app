// node sheet.cjs — лист стиля: out/sheet.jpg
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http'), web = path.dirname(__dirname), M = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
(async () => {
  const s = http.createServer((q, r) => { const f = path.join(web, path.normalize(q.url)); fs.existsSync(f) ? r.writeHead(200, { 'content-type': M[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f)) : r.writeHead(404).end(); }).listen(0, '127.0.0.1'); await new Promise(ok => s.once('listening', ok));
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => { console.error(e); process.exit(1); }); await p.goto(`http://127.0.0.1:${s.address().port}/warm/index.html`); await p.waitForFunction('window.ready', null, { timeout: 30000 });
  fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true }); fs.writeFileSync(path.join(__dirname, 'out/sheet.jpg'), Buffer.from((await p.evaluate(() => document.getElementById('c').toDataURL('image/jpeg', .92))).split(',')[1], 'base64')); await b.close(); s.close();
})();
