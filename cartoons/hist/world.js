// Мир «исторического» стиля: небо с лучами и плоскими облаками, фактура бумаги, свет, пыль, виньетка.
import { H, W, at, box, clamp, el, glow, lg, line, path, rg, rng } from '../04-zero-gravity/src/kit.js';
import { INK } from './rig.js';
export const SKY = { day: [['#3a86c8', '#86c4e4', '#f4e4b8'], '#fff4d8', '#a8c4d8'], gold: [['#c8502e', '#f0803c', '#ffd070'], '#ffc488', '#d0645a'], dusk: [['#4a1c58', '#b83a6c', '#ff9a58'], '#e88a8a', '#b04a7a'], night: [['#050820', '#101c4c', '#2c4486'], '#3a4c8a', '#1c2858'], ice: [['#06122c', '#123a64', '#3c7c9c'], '#3c6488', '#163454'] };
const cloud = (g, x, y, s, a, b) => at(g, x, y, () => { const D = 'M-200 30 C-220 0 -190 -26 -150 -24 C-140 -70 -80 -84 -50 -54 C-20 -110 70 -100 84 -46 C120 -62 160 -40 160 -12 C200 -14 220 12 200 30 Z'; path(g, D, a); path(g, 'M-200 30 C-206 18 -204 8 -196 0 H196 C206 10 206 20 200 30 L176 62 H-170 Z', b); }, 0, s);
export function sky(g, T, k, y = 1100, { sun, rays = 1, clouds = 6 } = {}) {
  const [c, a, b] = SKY[k], n = k === 'night' || k === 'ice'; box(g, -400, -500, W + 800, y + 900, lg(g, 0, -100, 0, y, ...c)); if (n) { const q = rng(5); for (let i = 0; i < 150; i++) { const s = .8 + q() * 2.4; g.save(); g.globalAlpha = .4 + .5 * Math.sin(T * 2 + i); el(g, q() * 1500 - 200, q() * y, s, s, '#fff6d8'); g.restore(); } }
  if (sun) { const [x, Y, r = 60] = sun; if (rays) { g.save(); g.globalAlpha = n ? .1 : .34; for (let i = 0; i < 18; i++) { const w = i / 18 * 6.283 + T * .03, d = .06 + (i % 3) * .05; path(g, `M${x} ${Y} L${x + Math.cos(w) * 2200} ${Y + Math.sin(w) * 2200} L${x + Math.cos(w + d) * 2200} ${Y + Math.sin(w + d) * 2200} Z`, rg(g, x, Y, 1700, '#fff0c0', '#fff0c000')); } g.restore(); } glow(g, x, Y, r * 7, n ? '#a8c8ff' : '#ffd070', .9); el(g, x, Y, r, r, n ? '#f2eeda' : '#fff6cc'); }
  for (let i = 0; i < clouds; i++) cloud(g, (i * 307 + T * (7 + i * 2)) % 1800 - 350, 130 + (i * 211) % Math.max(200, y - 450), .8 + (i % 3) * .45, a, b);
}
let tex; export function grain(g, a = .16) { // крупное зерно и пятна бумаги, как на старой книжной картинке
  if (!tex) { tex = Object.assign(document.createElement('canvas'), { width: 540, height: 960 }); const x = tex.getContext('2d'), r = rng(12); x.fillStyle = '#808080'; x.fillRect(0, 0, 540, 960); for (let i = 0; i < 5200; i++) { const v = r() < .5 ? 0 : 255; x.fillStyle = `rgba(${v},${v},${v},${r() * .16})`; const s = 3 + r() * 14; x.fillRect(r() * 540, r() * 960, s, s * (.4 + r())); } }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'overlay'; g.globalAlpha = a; g.drawImage(tex, 0, 0, W, H); g.restore();
}
export function motes(g, T, c = '#ffd890', n = 34, up = 40) { const r = rng(3); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < n; i++) { const x = (r() * 1200 + Math.sin(T * .8 + i) * 40) % 1200 - 60, y = ((r() * 2000 - T * up * (.5 + r())) % 2000 + 2000) % 2000, s = 1.5 + r() * 4.5; g.globalAlpha = .3 + .5 * Math.abs(Math.sin(T * 2 + i * 1.7)); el(g, x, y, s, s, c); } g.restore(); }
export function shade(g, c = '#1a0c28', a = .75, x = 540, y = 850) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; const q = g.createRadialGradient(x, y, 380, x, y, 1250); q.addColorStop(0, '#ffffff'); q.addColorStop(1, c); g.globalAlpha = a; g.fillStyle = q; g.fillRect(0, 0, W, H); g.restore(); }
export const cast = (g, x, y, w) => { g.save(); g.globalAlpha = .45; el(g, x, y, w, w * .13, '#0a0614'); g.restore(); }; // тень под ногами
export { H, INK, W, at, box, clamp, el, glow, lg, line, path, rg, rng };
