// Большая комната: ковёр на стене, раскладной диван, ёлка справа, часы, окно слева.
import { TAU, at, box, el, lg, light, line, path, poly, rg, rng } from '../../04-zero-gravity/src/kit.js';
import { decor, snow } from './stage.js';
import { curtain, window_ } from './kitchen.js';
import { clock, tree } from './furniture.js';
export const BOX = [-520, -420, 2160, 2920], WIN = [-190, 300, 380, 520];
export function rug(g, x, y, w, h) { box(g, x, y, w, h, '#5a1f2e'); box(g, x + 14, y + 14, w - 28, h - 28, null, 0, '#c9a56a', 6); box(g, x + 34, y + 34, w - 68, h - 68, '#742c3a', 0, '#2f4a52', 10); const cx = x + w / 2, cy = y + h / 2; for (const s of [1, .72, .46, .22]) poly(g, [[cx, cy - h * .36 * s], [cx + w * .3 * s, cy], [cx, cy + h * .36 * s], [cx - w * .3 * s, cy]], ['#2f4a52', '#c9a56a', '#742c3a', '#e6d2a0'][[1, .72, .46, .22].indexOf(s)]); for (const a of [-1, 1]) for (const b of [-1, 1]) { poly(g, [[cx + a * w * .4, cy + b * h * .4], [cx + a * w * .22, cy + b * h * .4], [cx + a * w * .4, cy + b * h * .16]], '#2f4a52', '#c9a56a', 5); el(g, cx + a * w * .34, cy + b * h * .31, 12, 12, '#e6d2a0'); } for (let i = 0; i < w / 14; i++) line(g, [[x + 6 + i * 14, y + h], [x + 6 + i * 14, y + h + 22]], '#c9b48a', 4); }
function paint(g) {
  g.fillStyle = lg(g, 0, 60, 0, 1560, '#a8957a', '#b9a688', '#8f7a62'); g.fillRect(-520, 40, 2160, 1540); g.fillStyle = lg(g, 0, -420, 0, 50, '#5a544e', '#a89f90'); g.fillRect(-520, -420, 2160, 470); box(g, -520, 40, 2160, 22, '#74624a'); for (let i = 0; i < 40; i++) { box(g, -520 + i * 54, 62, 14, 1480, i % 2 ? '#9c876866' : '#c9b89866'); }
  g.fillStyle = lg(g, 0, 1560, 0, 2500, '#7a5636', '#573b28', '#261a18'); g.fillRect(-520, 1560, 2160, 940); for (let j = 0; j < 8; j++) for (let i = -6; i < 22; i++) { const y = 1566 + j * 60 + j * j * 9, z = 60 + j * 14, x = 540 + (i - 8) * z * 1.5; poly(g, [[x, y], [x + z * .7, y + z * .5], [x + z * .9, y + z * .4], [x + z * .2, y - z * .1]], i % 2 ? '#8f684266' : '#3f2a1f55'); } box(g, -520, 1536, 2160, 28, '#5a4030');
  window_(g, WIN); curtain(g, -230, 240, 1240, 1, ['#8f6f5c', '#6a4c40', '#3a2826']); curtain(g, 232, 240, 1240, -1, ['#8f6f5c', '#6a4c40', '#3a2826']); line(g, [[-280, 230], [280, 230]], '#3a2418', 12);
  rug(g, 330, 420, 560, 560); box(g, 290, 960, 700, 330, lg(g, 0, 960, 0, 1290, '#7f8a5c', '#5a6440', '#333a26'), 40); for (let i = 1; i < 3; i++) line(g, [[290 + i * 233, 980], [290 + i * 233, 1270]], '#2a301f', 5); box(g, 262, 1210, 756, 170, lg(g, 0, 1210, 0, 1380, '#8f9a68', '#5f6a44', '#333a26'), 34); box(g, 240, 1080, 90, 340, lg(g, 240, 0, 330, 0, '#7f8a5c', '#4a5434'), 30); box(g, 950, 1080, 90, 340, lg(g, 950, 0, 1040, 0, '#7f8a5c', '#4a5434'), 30); for (const x of [270, 980]) box(g, x, 1410, 30, 150, '#3a2418'); at(g, 390, 1190, () => { path(g, 'M-80 60 L-60 -70 Q0 -90 74 -60 L90 60 Q0 84 -80 60 Z', '#c9a56a', '#8a6a3a', 4); }, -.1);
}
paint.warm = g => { g.save(); g.globalAlpha = .55; rug(g, 330, 420, 560, 560); g.restore(); };
export function back(g, t, soft = 0) { decor(g, 'room', BOX, paint, soft); snow(g, t, WIN, 30); }
export const TREE = [1040, 1660];
export const fir = (g, t, on = 1, s = 1.02) => at(g, ...TREE, () => tree(g, t, on), 0, s);
export const wallclock = (g, h, m, sec) => at(g, 620, 270, () => clock(g, h, m, sec), 0, .86);
export const dusk = g => light(g, '#4c566c', [{ x: 120, y: 640, r: 820, c: '#7f93b0' }, { x: 1040, y: 1160, r: 820, c: '#b8743f' }, { x: 560, y: 1400, r: 560, c: '#4a4450' }]);
export const night = (g, t) => light(g, '#1f2b46', [{ x: 0, y: 560, r: 680, c: '#3a5684' }, { x: 1040, y: 1160, r: 720, c: `rgba(150,96,54,${.75 + .25 * Math.sin(t * 1.6)})`.replace(/rgba\((\d+),(\d+),(\d+),([\d.]+)\)/, (_, a, b, c, k) => '#' + [a, b, c].map(v => Math.round(v * k).toString(16).padStart(2, '0')).join('')) }]);
