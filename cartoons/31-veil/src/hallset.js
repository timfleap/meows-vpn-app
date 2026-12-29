// Большие предметы зала и сада: портрет крупно, похороны сверху, столовая с семьёй, сад с верёвкой.
import { H, W, at, box, clamp, el, glow, lerp, lg, line, path, rng } from '../../04-zero-gravity/src/kit.js';
import { INK } from '../../warm/src/head.js';
import { HX, HY, portrait, ribbon } from '../../29-veil/src/portrait.js';
import { wall } from '../../29-veil/src/shots2.js';
import { flame, hallBack, stick } from '../../29-veil/src/hall.js';
import { alive } from './things.js';
export const wreath = (g, x, y, s) => at(g, x, y, () => { for (let i = 0; i < 26; i++) { const a = i * .2417; at(g, Math.cos(a) * 150, Math.sin(a) * 160, () => { path(g, 'M0 0 C24 -20 64 -16 78 4 C54 22 20 20 0 0 Z', i % 2 ? '#2f6a48' : '#1f4a38', INK, 4); }, a + 1.2); } for (let i = 0; i < 13; i++) { const a = i * .4833 + .1, X = Math.cos(a) * 156, Y = Math.sin(a) * 166; for (let k = 0; k < 5; k++) el(g, X + Math.cos(k * 1.257 + i) * 13, Y + Math.sin(k * 1.257 + i) * 13, 11, 11, i % 3 ? '#fff6ee' : '#d8344a', 0, INK, 3); el(g, X, Y, 7, 7, '#ffd24a'); } }, 0, s);
export function pic(g, x, y, z, { rib = 0, off = 0, paint = 0, cx = 540, cy = 900, r = 0 } = {}) { // портрет Лейлы: rib — лента на месте, off — насколько её сняли, paint — надпись под ней
  at(g, x, y, () => { g.translate(-cx, -cy); portrait(g, { rib: 0 }); if (paint) at(g, 540, 1290, () => alive(g, paint, 176), -.05); if (rib && off < 1) { g.save(); g.translate(off * 500, off * off * 900); g.translate(752, 1322); g.rotate(off * .9); g.translate(-752, -1322); ribbon(g); g.restore(); } }, r, z);
}
export const pics = { wall, HX, HY };
const back1 = (g, x, y, s, i) => at(g, x, y, () => { // гость со спины: пиджак или платок
  const f = i % 3 === 1, c = [['#2a2c3a', '#12131c'], ['#3a2a3e', '#1a121e'], ['#2a3438', '#12181a']][i % 3]; path(g, 'M-170 420 C-170 200 -150 90 -40 60 H40 C150 90 170 200 170 420 Z', lg(g, -170, 60, 170, 420, ...c), INK, 7); if (f) path(g, 'M0 -150 C110 -150 112 -10 104 60 C130 110 140 150 130 190 H-130 C-140 150 -130 110 -104 60 C-112 -10 -110 -150 0 -150 Z', lg(g, -110, -150, 110, 190, '#3a3648', '#1c1a26', '#0e0d14'), INK, 7); else { path(g, 'M-34 40 h68 v44 h-68 Z', '#b8845e', INK, 5); el(g, 0, -40, 80, 98, ['#2a2028', '#8a8490', '#1a161c', '#5a3a28'][i % 4], 0, INK, 7); for (const s2 of [-1, 1]) el(g, s2 * 82, -30, 13, 24, '#b8845e', 0, INK, 5); } }, 0, s);
export function funeral(g, T, { z = 1, y = 0 } = {}) { // зал: портрет с лентой, венки, свечи, ряды гостей со спины
  hallBack(g, 3); g.save(); g.fillStyle = '#0a0c2a77'; g.fillRect(-200, -200, W + 400, H + 400); g.translate(540, 640 + y); g.scale(z, z); g.translate(-540, -640); glow(g, 540, 560, 620, '#ffb860', .4); pic(g, 540, 600, .56, { rib: 1, cy: 900 }); for (const [x, q] of [[170, .9], [910, .9]]) wreath(g, x, 860, q); for (const [x, i] of [[70, 0], [250, 1], [830, 2], [1010, 3]]) stick(g, x, 1180, .9, T, i); box(g, 230, 1080, 620, 130, lg(g, 0, 1080, 0, 1210, '#3a2030', '#170c16'), 8, INK, 7);
  for (let r = 0; r < 3; r++) for (let i = -1; i < 5; i++) back1(g, 90 + i * 230 + (r % 2) * 110, 1290 + r * 210 + Math.sin(T * .8 + i + r) * 3, .8 + r * .2, i + r * 2 + 4); g.restore();
}
export function garden(g, T, { fire = 0 } = {}) { // подножие башни ночью: кусты роз, верёвка из фаты
  g.fillStyle = lg(g, 0, 0, 0, H, '#101a44', '#1c2c4c', '#14282c'); g.fillRect(-200, -200, W + 400, H + 400); box(g, 200, -200, 680, 1700, lg(g, 200, 0, 880, 0, '#4a4670', '#8a80a8', '#5a5480', '#2a2850'), 0, INK, 10); for (let y = 0; y < 14; y++) for (let x = 0; x < 6; x++) box(g, 206 + x * 114 + (y % 2) * 30, y * 104, 106, 96, (x * 3 + y * 7) % 4 ? '#ffffff0c' : '#0000001c', 10, '#1a183455', 4); if (fire) glow(g, 540, -60, 900, '#ff8a3a', .8); const r = rng(9); for (let i = 0; i < 40; i++) { const x = -60 + r() * 1200, y = 1450 + r() * 460, s = 90 + r() * 90; el(g, x, y, s, s * .8, ['#1c4a3a', '#2a6048', '#14382e'][i % 3], 0, '#0c2420', 6); if (i % 2) { for (let k = 0; k < 5; k++) el(g, x + Math.cos(k * 1.257) * 14, y - 20 + Math.sin(k * 1.257) * 14, 14, 14, '#e0566a', 0, '#5a1424', 3); el(g, x, y - 20, 9, 9, '#ff9aa4'); } }
}
export const candles = (g, T, y = 1500) => { for (const [x, k] of [[90, 1.2], [990, 1.3]]) { box(g, x - 24, y, 48, 600, '#fff4dc', 6, INK, 6); flame(g, x, y - 6, k, T + x); } };
export { HX, HY, clamp, lerp, line, wall };
