// node render.cjs           — все кадры в out/frames
// node render.cjs 1 4.5 8   — только указанные секунды в out/stills
// PAGE=02-fish-ai node …    — другой ролик
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), http = require('http');
const FPS = 30, N = 450, WORKERS = 4, root = path.dirname(__dirname), film = process.env.PAGE || path.basename(__dirname);
const times = process.argv.slice(2).map(Number);
const dir = path.join(root, film, 'out', times.length ? 'stills' : 'frames');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };

(async () => {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const server = http.createServer((q, r) => {
    const f = path.join(root, path.normalize(decodeURIComponent(q.url)));
    if (!f.startsWith(root) || !fs.existsSync(f)) return r.writeHead(404).end();
    r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f));
  }).listen(0, '127.0.0.1');
  await new Promise(ok => server.once('listening', ok));
  const browser = await chromium.launch();
  const jobs = times.length ? times.map((t, i) => [t, i]) : Array.from({ length: N }, (_, i) => [i / FPS, i]);
  await Promise.all(Array.from({ length: WORKERS }, async () => {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    page.on('pageerror', e => { console.error(e); process.exit(1); });
    await page.goto(`http://127.0.0.1:${server.address().port}/${film}/index.html`);
    await page.waitForFunction('window.ready');
    for (let j; (j = jobs.shift());) {
      await page.evaluate(t => window.seek(t), j[0]);
      await page.screenshot({ path: path.join(dir, String(j[1]).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 95 });
    }
  }));
  await browser.close(); server.close();
})();
