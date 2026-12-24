// Лицо с поворотом: черты лежат на цилиндре, поэтому при yaw они сдвигаются и сжимаются. Начало координат — линия глаз.
import { TAU, at, clamp, el, lerp, lg, path, rg, rng } from '../../04-zero-gravity/src/kit.js';
import { mouth, REST } from './mouth.js';
import { eye } from './eye.js';
export function geo(c, s = {}) { // общие размеры головы для лица, волос и очков
  const f = c.f, yaw = (s.yaw || 0) * .74, sy = Math.sin(s.yaw || 0) * .9, ay = Math.abs(sy), m = s.m || REST, jaw = m.h * f.mh * .5, dy = (s.pitch || 0) * 26;
  const X = (u, d = 1) => f.cw * .97 * d * Math.sin(Math.asin(clamp(u, -1, 1)) + yaw), K = u => Math.max(.1, Math.cos(Math.asin(u) + yaw) / Math.cos(Math.asin(u)));
  return { f, yaw, sy, ay, jaw, dy, X, K, m, L: s.light || { x: -1, k: .7 } };
}
export function outline(G) { // контур: подбородок уходит в сторону взгляда сильнее, чем скулы
  const { f, sy, ay, jaw, dy } = G, far = s => (s * sy > 0 ? 1 : 0) * ay, T = s => s * f.tw * (1 - far(s) * .1) + sy * 3, C = s => s * f.cw * (1 - far(s) * .16) + sy * f.cw * .1, J = s => s * f.jw * (1 - far(s) * .1 + (1 - far(s)) * ay * .12) + sy * f.cw * .16, q = sy * f.cw * .32, cy = f.cy + dy * .3, jy = f.jy + jaw * .55 + dy * .5, y = f.chy + jaw + dy * .7;
  return `M${T(-1)} ${f.ty} C${T(-1)} ${f.top + 34} ${-f.tw * .6 - sy * 14} ${f.top} ${-sy * 12} ${f.top} C${f.tw * .6 - sy * 14} ${f.top} ${T(1)} ${f.top + 34} ${T(1)} ${f.ty} C${T(1) + 1} ${f.ty + 40} ${C(1)} ${cy - 34} ${C(1)} ${cy} C${C(1)} ${cy + 26} ${J(1) + (C(1) - J(1)) * .42} ${jy - 20} ${J(1)} ${jy} C${J(1) - (C(1) - J(1)) * .55 - 6} ${lerp(jy, y, .62)} ${q + f.chw + 10} ${y} ${q} ${y} C${q - f.chw - 10} ${y} ${J(-1) + (J(-1) - C(-1)) * .55 + 6} ${lerp(jy, y, .62)} ${J(-1)} ${jy} C${J(-1) + (C(-1) - J(-1)) * .42} ${jy - 20} ${C(-1)} ${cy + 26} ${C(-1)} ${cy} C${C(-1)} ${cy - 34} ${T(-1) - 1} ${f.ty + 40} ${T(-1)} ${f.ty} Z`;
}
const soft = (g, x, y, rx, ry, col, a) => at(g, x, y, () => { g.globalAlpha *= a; g.scale(rx / 100, ry / 100); g.fillStyle = rg(g, 0, 0, 100, col, col + '99', col + '00'); g.fillRect(-100, -100, 200, 200); });
function ear(g, c, G, s) {
  const { f, ay, sy, dy } = G, far = s * sy > 0, x = s * f.cw * (1 - ay * (far ? .3 : .24)) + (far ? 0 : -sy * 4), S = c.skin;
  at(g, x, 14 + dy * -.2, () => { el(g, 0, 0, 19, 33, lg(g, -s * 14, 0, s * 18, 0, S[1], S[s === G.L.x ? 0 : 2]), s * .12); path(g, `M${s * 9} -18 C${s * -6} -22 ${s * -8} 4 ${s * 2} 16`, null, S[3], 3.5); });
}
export function face(g, c, s = {}) {
  const G = geo(c, s), { f, ay, sy, X, K, L, dy, jaw, m } = G, S = c.skin, d = outline(G), nearEar = -Math.sign(sy); g.save();
  for (const q of [-1, 1]) if (!(q === nearEar && ay > .22)) ear(g, c, G, q);
  path(g, d, rg(g, L.x * 46 + X(0) * .3, -36, 268, S[0], S[0], S[1], S[2]));
  g.save(); g.clip(new Path2D(d));
  g.fillStyle = lg(g, L.x * 40, -20, -L.x * f.cw * 1.12, 40, c.dark + '00', c.dark + '00', c.dark + '88', c.dark + 'cc'); g.globalAlpha = L.k; g.fillRect(-200, -300, 400, 600); g.globalAlpha = 1;
  soft(g, L.x * 54 + X(0) * .5, -96, 74, 46, '#fff1dc', .3 * L.k + .06);
  for (const q of [-1, 1]) { soft(g, X(q * .6), 50 + dy, 46 * K(q * .6) + 8, 34, c.blush, c.blushA ?? .4); soft(g, X(q * .46), -6 + dy, 50 * K(q * .46) + 6, 34, S[3], .42); if (c.tired) soft(g, X(q * .45), 25 + dy, 36 * K(q * .45), 15, '#4a3350', c.tired); }
  if (c.stubble) stubble(g, G, c);
  soft(g, X(0, 1.08), f.my + 27 + jaw * .8 + dy, 30, 12, S[3], .45); soft(g, X(0, 1.05) + L.x * 6, f.chy - 14 + jaw + dy, 30, 18, S[0], .55);
  if (s.fear) soft(g, 0, 60, 160, 160, '#6f86a8', .22 * s.fear); g.restore();
  if (nearEar && ay > .22) ear(g, c, G, nearEar);
  nose(g, c, G); mouth(g, c, G, m, s.smile || 0); for (const q of sy > 0 ? [1, -1] : [-1, 1]) eye(g, c, G, q, s); g.restore();
  return G;
}
function nose(g, c, { f, X, sy, ay, L, dy, K }) {
  const S = c.skin, ny = f.ny + dy * 1.15, x = X(0, 1.2 * f.nd), b = X(0), side = ay > .15 ? Math.sign(sy) : -L.x, w = f.nw, k = K(0);
  g.save(); path(g, `M${b + side * 6} ${-20 + dy} C${b + side * 9} ${ny * .4} ${x + side * w * .7} ${ny - 16} ${x + side * w * 1.02 * k} ${ny - 1} C${x + side * w * .6} ${ny + 9} ${x} ${ny + 8} ${x} ${ny + 5} C${x} ${ny - 14} ${b - side * 1} ${ny * .4} ${b + side * 6} ${-20 + dy} Z`, lg(g, 0, -20, 0, ny + 8, S[2] + '22', S[2] + 'bb', S[3] + 'aa'));
  for (const q of [-1, 1]) { const far = q * sy > 0 && ay > .3; if (!far) path(g, `M${x + q * w * .5 * k} ${ny + 5} Q${x + q * w * .82 * k} ${ny - 1} ${x + q * w * .25 * k} ${ny + 3} Q${x + q * w * .3 * k} ${ny + 8} ${x + q * w * .5 * k} ${ny + 5} Z`, '#3a1a22cc'); path(g, `M${x + q * w * .95 * k} ${ny - 9} Q${x + q * w * 1.25 * k} ${ny + 3} ${x + q * w * .72 * k} ${ny + 6}`, null, S[3] + '99', 3); }
  soft(g, x + L.x * 4, ny - 9, 13, 11, '#fff6e6', .6); soft(g, b + L.x * 4, ny * .35, 7, 24, '#fff1dc', .28); soft(g, x - L.x * 5, ny + 14, 24, 11, S[3], .35); g.restore();
}
function stubble(g, G, c) { const r = rng(3), { f, X, dy, jaw } = G; g.save(); soft(g, X(0), f.my + 24 + dy, 100, 66, '#4a3c40', .4); g.fillStyle = '#2a222c30'; for (let i = 0; i < 620; i++) { const u = (r() - .5) * 1.86, y = 44 + r() * 112 + Math.abs(u) * -34; if (Math.abs(u) < .34 && y > f.my - 11 && y < f.my + 13) continue; if (y < 58 && Math.abs(u) < .6) continue; g.fillRect(X(u), y + dy + (y > f.my ? jaw : 0), 1.5, 2.6); } g.restore(); }
export { soft };
