// Подписи из captions.json -> out/text-N.png
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const T = JSON.parse(fs.readFileSync(path.join(__dirname, 'captions.json')));
const dir = path.join(__dirname, '../04-zero-gravity/node_modules/@fontsource/montserrat/files'), face = (s, r) => `@font-face{font-family:M;font-weight:900;unicode-range:${r};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(dir, `montserrat-${s}-900-normal.woff2`)).toString('base64')})}`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [i, c] of T.entries()) {
    await p.setContent(`<style>${face('cyrillic', 'U+0400-04FF')}${face('latin', 'U+0000-00FF,U+2026')}body{margin:0}div{position:absolute;top:235px;width:1080px;text-align:center;font:900 78px/1.14 M;color:#fff;-webkit-text-stroke:16px #16090c;paint-order:stroke fill;filter:drop-shadow(0 6px 10px #0008)}b{color:#ffd84a}i{font-style:normal;font-size:92px;color:#ff4a4a}s{text-decoration:none;color:#8a8f98}</style><div>${c.t}</div>`);
    await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(__dirname, `out/text-${i}.png`), omitBackground: true });
  }
  await b.close();
})();
