// node sheet.cjs — лист стиля (sheet.js) в out/sheet.png
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), M = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.css': 'text/css' };
(async () => {
  const s = http.createServer((q, r) => { const f = path.join(__dirname, path.normalize(decodeURIComponent(q.url))); if (!f.startsWith(__dirname) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': M[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f)); }).listen(0, '127.0.0.1'); await new Promise(k => s.once('listening', k));
  const b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => { console.error(e); process.exit(1); }); await p.goto(`http://127.0.0.1:${s.address().port}/index.html`); await p.waitForFunction('window.ready');
  fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true }); fs.writeFileSync(path.join(__dirname, 'out/sheet.png'), Buffer.from((await p.evaluate("document.getElementById('c').toDataURL()")).split(',')[1], 'base64')); await b.close(); s.close();
})();
