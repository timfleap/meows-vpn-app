// Общее для планов: камера, слой героев с подсветкой, крупная вещь, рука Сергея из-за кадра.
import { W, H, at, cam } from '../../04-zero-gravity/src/kit.js';
import { layer } from '../../06-last-call/src/atmo.js';
import { CLOTH } from './body.js';
import { CAST } from './cast.js';
import { arm, hand } from './hand.js';
import { toon } from './stage.js';
export const TINT = { day: ['#e2ebf7', '#8494b4'], dusk: ['#ecdfdc', '#7d86a8'], night: ['#c3d3f2', '#5f6c9c'], warm: ['#f4dcc6', '#7f8aa8'] };
export const view = (g, C, roll = 0) => cam(g, C[0], C[1], C[2], roll, C[3] ?? 800);
export const actors = (g, C, tint, fn, o = {}) => toon(g, fn, { tint: TINT[tint] ?? tint, rim: '#a9d4f5', dx: C[2] > 1.6 ? 6 : 4, dy: -4, a: .75, soft: C[2] > 1.6 ? .35 : 0, y0: (300 - C[1]) * C[2] + 800, y1: (1500 - C[1]) * C[2] + 800, ...o });
export const place = (g, x, y, s, fn, r = 0) => at(g, x, y, fn, r, s);
export function reach(g, id, a, b, { pose = 'flat', s = 1, rot = 0, bend = .2, side = 1, w = 76, item } = {}) { arm(g, a, b, CLOTH[id], { w: w * s, w1: w * .72 * s, bend, pat: id, cuff: id === 'sergey' ? 'rib' : 'plain' }); at(g, b[0], b[1], () => { item?.(g); hand(g, CAST[id].skin, pose, { side, s: s * 1.18 }); }, rot); }
export function shadow(g, fn, a = .7, col = '#120a1c', k = 7) { // мягкая тень по силуэту: рисуем мелко, красим, растягиваем
  const L = layer('sh', Math.ceil(W / k), Math.ceil(H / k)), q = L.getContext('2d'), T = g.getTransform(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, L.width, L.height); fn(q, () => q.setTransform(T.a / k, T.b / k, T.c / k, T.d / k, T.e / k, T.f / k)); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, L.width, L.height); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.globalCompositeOperation = 'multiply'; g.imageSmoothingQuality = 'high'; g.drawImage(L, 0, 0, W, H); g.restore();
}
