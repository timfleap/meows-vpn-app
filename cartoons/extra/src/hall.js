// Коридор в перспективе: точка схода (540, 800). В конце — дверь детской, слева телефон и вешалка, справа фото.
import { at, box, el, glow, lerp, lg, light, line, path, poly, rg } from '../../04-zero-gravity/src/kit.js';
import { decor } from './stage.js';
import { phone, photo } from './furniture.js';
export const BOX = [-520, -420, 2160, 2920], VP = [540, 800], DOOR = [372, 470, 336, 720];
const P = (x, y, z) => [VP[0] + (x - VP[0]) / z, VP[1] + (y - VP[1]) / z]; // z=1 — у камеры, z=2.6 — дальняя стена
const FAR = 2.35, X0 = -190, X1 = 1270, Y0 = -260, Y1 = 1720;
const wall = (g, x, z0, z1, y0, y1, c) => poly(g, [P(x, y0, z0), P(x, y0, z1), P(x, y1, z1), P(x, y1, z0)], c);
function paint(g) {
  const a = P(X0, Y0, FAR), b = P(X1, Y1, FAR); g.fillStyle = '#1a1418'; g.fillRect(-520, -420, 2160, 2920);
  poly(g, [P(X0, Y0, .7), P(X1, Y0, .7), P(X1, Y0, FAR), P(X0, Y0, FAR)], lg(g, 0, -420, 0, a[1], '#4a4448', '#a89f98')); poly(g, [P(X0, Y1, .5), P(X1, Y1, .5), P(X1, Y1, FAR), P(X0, Y1, FAR)], lg(g, 0, b[1], 0, 2100, '#8a6440', '#5f422c', '#33221c'));
  for (let i = 0; i <= 12; i++) { const x = lerp(X0, X1, i / 12); line(g, [P(x, Y1, FAR), P(x, Y1, .5)], '#2f1f1899', 4); for (let k = 0; k < 4; k++) { const z = 2.2 / (1 + k * .55 + (i % 3) * .2), q = P(x, Y1, z), r = P(lerp(X0, X1, (i + 1) / 12), Y1, z); if (i < 12) line(g, [q, r], '#2f1f1888', 3); } }
  for (const [x, c0, c1] of [[X0, '#7f8f7a', '#a3b096'], [X1, '#8f9c86', '#6f7f6c']]) { wall(g, x, .5, FAR, Y0, Y1, lg(g, P(x, 0, .5)[0], 0, P(x, 0, FAR)[0], 0, c0, c1)); for (let i = 0; i < 26; i++) { const z = .72 * Math.pow(FAR / .72, i / 26); wall(g, x, z, z * 1.012, Y0, 1000, i % 2 ? '#5f6f5a66' : '#c9cfb066'); } wall(g, x, .5, FAR, 1000, Y1, '#4f5f5688'); wall(g, x, .5, FAR, 990, 1012, '#3a463f'); wall(g, x, .5, FAR, 1650, Y1, '#3a2a22'); }
  box(g, a[0], a[1], b[0] - a[0], b[1] - a[1], lg(g, 0, a[1], 0, b[1], '#9aa68e', '#7f8c78')); box(g, a[0], P(0, 1000, FAR)[1], b[0] - a[0], b[1] - P(0, 1000, FAR)[1], '#5f6f64');
  wall(g, X1, 1.62, 2.08, 330, Y1, '#3a2a20'); wall(g, X1, 1.66, 2.04, 372, Y1, '#8a6a48'); // дверь в большую комнату
  // вешалка: женское пальто, детские куртки
  wall(g, X0, 1.5, 2.0, 520, 566, '#5a3a24'); for (const [z, c, d, l] of [[1.56, '#5a3f5c', '#3a2840', 760], [1.72, '#c9a03e', '#8a6a22', 500], [1.84, '#3f6a9a', '#23456a', 460], [1.95, '#7ab0cc', '#47788f', 420]]) { const p = P(X0 + 30, 560, z), q = P(X0 + 30, 560 + l, z), w = 92 / z; path(g, `M${p[0]} ${p[1]} C${p[0] + w * .9} ${p[1] + 20} ${p[0] + w} ${lerp(p[1], q[1], .4)} ${p[0] + w * .95} ${q[1]} L${p[0] - w * .2} ${q[1] + 14} Z`, lg(g, p[0], 0, p[0] + w, 0, d, c)); el(g, p[0] + 6, p[1] - 4, 6, 6, '#c9b48a'); }
  // тумбочка с телефоном
  const t0 = P(X0, 1180, 1.18), t1 = P(X0, 1180, 1.42); poly(g, [t0, t1, [t1[0] + 150, t1[1]], [t0[0] + 176, t0[1]]], '#a5723f'); poly(g, [t0, [t0[0] + 176, t0[1]], [t0[0] + 176, P(0, Y1, 1.18)[1]], P(X0, Y1, 1.18)], lg(g, 0, t0[1], 0, 1580, '#8a5a34', '#4a2c1a')); poly(g, [[t0[0] + 176, t0[1]], [t1[0] + 150, t1[1]], [t1[0] + 150, P(0, Y1, 1.42)[1]], [t0[0] + 176, P(0, Y1, 1.18)[1]]], '#3a2216'); at(g, t0[0] + 96, t0[1] - 14, () => phone(g), 0, .86);
  // фото на правой стене (скошено перспективой)
  const f = P(X1, 640, 1.34); g.save(); g.transform(-.62, .1, 0, 1, f[0], f[1]); g.scale(-1, 1); g.scale(1.06, 1.06); photo(g, 0); g.restore();
  el(g, 540, P(0, Y0, 1.6)[1] + 6, 60, 16, '#cfc8b8'); box(g, DOOR[0] - 26, DOOR[1] - 26, DOOR[2] + 52, DOOR[3] + 26, '#d9d0c0'); box(g, DOOR[0] - 10, DOOR[1] - 10, DOOR[2] + 20, DOOR[3] + 10, '#8f8678'); box(g, ...DOOR, '#0c0a12');
}
export function back(g, t, soft = 0) { decor(g, 'hall', BOX, paint, soft); }
export function leaf(g, k) { // дверное полотно: k 0 закрыто .. 1 открыто внутрь
  const [x, y, w, h] = DOOR, q = lerp(1, .16, k), s = k * 46, D = [[x, y], [x + w * q, y + s], [x + w * q, y + h - s * .8], [x, y + h]]; poly(g, D, lg(g, x, 0, x + w * q, 0, '#cfc6b6', '#a89f92')); for (const [a, b] of [[.08, .44], [.54, .92]]) poly(g, [[x + w * q * .14, y + h * a], [x + w * q * .86, y + h * a + s * .7], [x + w * q * .86, y + h * b - s * .3], [x + w * q * .14, y + h * b]], null, '#8f8678', 5); el(g, x + w * q * .9, y + h * .52, 9 * (1 - k * .5), 9, '#d9b45a');
}
export const inside = (g, t, on = 1) => { const [x, y, w, h] = DOOR; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = lg(g, 0, y, 0, y + h, '#7a4a2a', '#c98a48', '#5a3524'); g.fillRect(x, y, w, h); box(g, x + w * .3, y + 90, w * .4, h * .4, '#1f3252', 0, '#d9c8a8', 10); glow(g, x + w * .74, y + h * .55, 420, '#ffce86', 1 * on); g.restore(); };
