// node render.cjs                 — все кадры в out/frames (готовые пропускает)
// node render.cjs 1 12.5           — кадры на этих секундах -> out/stills
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), http = require('http');
const FPS = 30, WORKERS = 4, root = __dirname, web = path.dirname(__dirname), args = process.argv.slice(2);
const T = { total: 15 };
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
(async () => {
  const dir = path.join(root, 'out', args.length ? 'stills' : 'frames'); if (args.length) fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const server = http.createServer((q, r) => { const f = path.join(web, path.normalize(decodeURIComponent(q.url))); if (!f.startsWith(web) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f)); }).listen(0, '127.0.0.1');
  await new Promise(ok => server.once('listening', ok));
  const jobs = args.length ? args.map((a, i) => [+a, i]) : Array.from({ length: Math.round(T.total * FPS) }, (_, i) => [i / FPS, i]);
  const name = i => path.join(dir, String(i).padStart(4, '0') + '.jpg'), todo = jobs.filter(j => args.length || !fs.existsSync(name(j[1])));
  const browser = await chromium.launch();
  await Promise.all(Array.from({ length: Math.min(WORKERS, todo.length) }, async () => {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    page.on('pageerror', e => { console.error(e); process.exit(1); }); page.on('console', m => m.type() === 'error' && console.error(m.text().slice(0, 900)));
    await page.goto(`http://127.0.0.1:${server.address().port}/15-ring-night/index.html`); await page.waitForFunction('window.ready', null, { timeout: 90000 });
    for (let j; (j = todo.shift());) { const b = await page.evaluate(t => { seek(t); return document.getElementById('c').toDataURL('image/jpeg', .94); }, j[0]); fs.writeFileSync(name(j[1]) + '.tmp', Buffer.from(b.split(',')[1], 'base64')); fs.renameSync(name(j[1]) + '.tmp', name(j[1])); }
  }));
  await browser.close(); server.close();
})();
