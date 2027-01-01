// node render.cjs 1           — все кадры вставки 1 в out/f1 (готовые пропускает)
// node render.cjs 1 2.5 keys — кадры по секунде или середина плана -> out/stills
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), http = require('http');
const FPS = 30, WORKERS = 4, root = __dirname, web = path.dirname(__dirname), n = process.argv[2] || '1', args = process.argv.slice(3);
const T = JSON.parse(fs.readFileSync(path.join(root, 'out/timing.json')))[n];
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const mid = id => { const i = T.shots.findIndex(s => s.id === id), a = T.shots[i].start, b = T.shots[i + 1]?.start ?? T.total; return a + (b - a) * .62; };
(async () => {
  const dir = path.join(root, 'out', args.length ? 'stills' : 'f' + n); if (args.length) fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const server = http.createServer((q, r) => { const f = path.join(web, path.normalize(decodeURIComponent(q.url.split('?')[0]))); if (!f.startsWith(web) || !fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }).end(fs.readFileSync(f)); }).listen(0, '127.0.0.1');
  await new Promise(ok => server.once('listening', ok));
  const jobs = args.length ? args.map((a, i) => [a === 'cover' ? -1 : isNaN(a) ? mid(a) : +a, i]) : Array.from({ length: Math.round(T.total * FPS) }, (_, i) => [i / FPS, i]);
  const name = i => path.join(dir, String(i).padStart(4, '0') + '.jpg'), todo = jobs.filter(j => args.length || !fs.existsSync(name(j[1])));
  const browser = await chromium.launch();
  await Promise.all(Array.from({ length: Math.min(WORKERS, todo.length) }, async () => {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
    page.on('pageerror', e => { console.error(e); process.exit(1); }); page.on('console', m => m.type() === 'error' && console.error(m.text().slice(0, 900)));
    await page.goto(`http://127.0.0.1:${server.address().port}/45-recap/index.html?n=${n}`); await page.waitForFunction('window.ready', null, { timeout: 90000 });
    for (let j; (j = todo.shift());) { const b = await page.evaluate(t => { t < 0 ? cover() : seek(t); return document.getElementById('c').toDataURL('image/jpeg', .94); }, j[0]); fs.writeFileSync(name(j[1]) + '.tmp', Buffer.from(b.split(',')[1], 'base64')); fs.renameSync(name(j[1]) + '.tmp', name(j[1])); }
  }));
  await browser.close(); server.close();
})();
