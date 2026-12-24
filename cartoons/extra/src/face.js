// Лицо по рецепту «Последнего звонка»: матовая кожа, один бок в тени, тяжёлая линия век. Начало координат — линия глаз.
import { TAU, at, el, lerp, lg, path, rg, rng } from '../../04-zero-gravity/src/kit.js';
import { REST } from './mouth.js';
export function geo(c, s = {}) { // sy — поворот: черты съезжают в сторону взгляда, дальние сжимаются
  const f = c.f, sy = Math.sin(s.yaw || 0) * .9, m = s.m || REST; return { f, sy, ay: Math.abs(sy), m, j: m.h * f.mh * .62, dy: (s.pitch || 0) * 20, L: s.light || { x: -1, k: .7 }, X: x => x * (1 - (x * sy > 0 ? .22 : .04) * Math.abs(sy)) + sy * 27 };
}
export function outline({ f, sy, j, dy }) {
  const q = sy * 13, w = f.w, y = f.chin + j + dy * .5, cy = f.cy + j; return `M${-w} -30 C${-w - 4} -110 ${-w * .58} ${f.top} 0 ${f.top} C${w * .58} ${f.top} ${w + 4} -110 ${w} -30 C${w} 40 ${f.cw + q} ${cy} ${f.jw + q} ${y} C${f.jw * .4 + q} ${y + 28} ${-f.jw * .4 + q} ${y + 28} ${-f.jw + q} ${y} C${-f.cw + q} ${cy} ${-w} 40 ${-w} -30 Z`;
}
const spot = (g, x, y, r, sx, sy, c, a) => at(g, x, y, () => { g.scale(sx, sy); g.globalAlpha *= a; g.fillStyle = rg(g, 0, 0, r, c, c + '55', c + '00'); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); });
export function face(g, c, s = {}) {
  const G = geo(c, s), { f, sy, ay, X, L, dy } = G, S = c.skin, side = -L.x, F = outline(G), kid = f.chin < 140; g.save();
  for (const e of [-1, 1]) if (!(e * sy > .28)) el(g, e * (f.w + 4 - (e * sy < 0 ? ay * 26 : 0)), 24, 17, kid ? 28 : 34, S[e === side ? 2 : 1]);
  path(g, F, rg(g, -side * 34 + sy * 16, 0, kid ? 215 : 230, ...S)); g.save(); g.clip(new Path2D(F));
  g.fillStyle = lg(g, -side * 20, 0, side * 120, 0, '#0a081400', '#0a0814aa'); g.globalAlpha = .45 + L.k * .4; g.fillRect(-160, -200, 320, 460); g.globalAlpha = 1;
  for (const e of [-1, 1]) spot(g, X(e * 76), f.cy - 20, 60, .6, 1.2, '#1a101c', kid ? .2 : .42); if (kid) for (const e of [-1, 1]) spot(g, X(e * 56), 48 + dy, 34, 1.1, .8, '#b8504a', .26);
  if (c.stubble) { const r = rng(3); g.fillStyle = '#1d161c77'; for (let i = 0; i < 640; i++) { const x = (r() - .5) * 200, y = 82 + r() * 96; if (Math.abs(x) > 34 || y > 134 || y < 96) g.fillRect(x + sy * 14, y, 1.7, 3.6); } }
  if (c.freckles) { const r = rng(4); g.fillStyle = '#7a453a77'; for (let i = 0; i < 24; i++) { const x = (r() - .5) * 140, y = 28 + r() * 26; if (Math.abs(x) > 14) g.fillRect(X(x), y + dy, 3, 3); } } g.restore();
  for (const e of sy > 0 ? [1, -1] : [-1, 1]) eye(g, c, G, e, s); nose(g, S, G, ay > .16 ? Math.sign(sy) : side); lips(g, c, G, s.smile || 0, s.fear || 0); g.restore(); return G;
}
function eye(g, c, { f, X, sy, ay, dy }, e, s) {
  const S = c.skin, fear = s.fear || 0, op = s.open ?? 1, x = X(e * f.ex), y = dy, w = f.ew * (e * sy > 0 ? 1 - ay * .24 : 1) + fear * 3, h = Math.max(1.5, lerp(...f.eh, fear) * op), look = s.look || [0, 0];
  spot(g, x, y + 2, 50, 1, 1, '#1a0f1a', f.chin < 140 ? .55 : .8); const E = `M${x - w} ${y + 3} C${x - w * .5} ${y - h * 1.35} ${x + w * .5} ${y - h * 1.35} ${x + w} ${y + 1} C${x + w * .5} ${y + h * 1.1} ${x - w * .5} ${y + h * 1.1} ${x - w} ${y + 3} Z`; path(g, E, rg(g, x, y, 34, '#fbf7ef', '#e6dbd2', '#a78f8c'));
  g.save(); g.clip(new Path2D(E)); const ix = x + look[0] * 13, iy = y + look[1] * 9 - 1, p = lerp(7.5, 4.6, fear); el(g, ix, iy, f.ir, f.ir, rg(g, ix, iy, f.ir, ...c.eye)); el(g, ix, iy, p, p, '#040407'); el(g, ix - 5, iy - 6, 3.6, 3.6, '#fff'); if (fear > .5) { g.strokeStyle = '#b8404866'; g.lineWidth = 1.4; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * 32, y + Math.sin(a) * 22); g.lineTo(x + Math.cos(a + .25) * 20, y + Math.sin(a + .25) * 14); g.stroke(); } } path(g, `M${x - w} ${y - 30} L${x + w} ${y - 30} L${x + w} ${y - h * .55} Q${x} ${y - h * 1.25} ${x - w} ${y - h * .3} Z`, '#1a0f1a55'); g.restore();
  path(g, `M${x - w} ${y + 3} C${x - w * .5} ${y - h * 1.35} ${x + w * .5} ${y - h * 1.35} ${x + w} ${y + 1}`, null, '#1c1018', f.lash); const lo = f.eh[0] + 6; if (f.chin > 140) path(g, `M${x - w * .8} ${y + lo} Q${x} ${y + lo + 7} ${x + w * .8} ${y + lo - 1}`, null, S[2], 3);
  const b = -(fear * 13 + (s.brow || 0) * 13), sad = (s.sad || 0) * 9, k = w / f.ew, B = `M${x - e * 36 * k} ${y - 40 + b * 1.4 - sad} Q${x - e * 4} ${y - 56 + b} ${x + e * 40 * k} ${y - 36 + b * .3 + sad * .5} Q${x} ${y - 44 + b} ${x - e * 36 * k} ${y - 40 + b * 1.4 - sad} Z`; path(g, B, c.id === 'misha' ? '#8a774e' : c.hair[0], c.id === 'misha' ? '#8a774e' : c.hair[0], f.brow);
}
function nose(g, S, { f, sy, dy }, d) { const n = f.ny / 66, x = sy * 32, w = f.chin < 140 ? .72 : f.cw < 90 ? .84 : 1, y = f.ny + dy; path(g, `M${x + d * 9 * w} ${y - 62 * n} C${x + d * 16 * w} ${y - 30 * n} ${x + d * 28 * w} ${y - 12} ${x + d * 20 * w} ${y - 2} C${x + d * 10 * w} ${y + 8} ${x - d * 6 * w} ${y + 6} ${x - d * 14 * w} ${y}`, null, S[2], 5 * w); path(g, `M${x + d * 4 * w} ${y - 66 * n} C${x + d * 12 * w} ${y - 30 * n} ${x + d * 30 * w} ${y - 10} ${x + d * 21 * w} ${y} L${x + d * 2} ${y + 2} Z`, '#1a0f1a44'); for (const e of [-1, 1]) el(g, x + e * 11 * w, y, 5.5 * w, 3.5 * w, '#2c161c'); el(g, x - d * 5, y - 14, 7 * w, 12 * w, '#ffffff2a'); }
function lips(g, c, { f, X, m, dy }, smile, fear) {
  const x = X(0) * 1.08, y = f.my + dy, w = (f.mw + fear * 3) * m.w * (1 + smile * .22), h = 3 + m.h * f.mh, u = smile * 9, a = y - u, D = `M${x - w} ${a} Q${x} ${y - 11 + u * .5} ${x + w} ${a} Q${x} ${y + h * 1.6 + u * .5} ${x - w} ${a} Z`; path(g, D, '#260d14');
  if (h > 7) { g.save(); g.clip(new Path2D(D)); g.fillStyle = '#e8ddd0'; const t = m.teeth > .3 ? 13 : 8; g.fillRect(x - w * .8, y - 10, w * 1.6, t); if (c.gap) { g.fillStyle = '#260d14'; g.fillRect(x + 1, y - 10, 9, t + 1); } el(g, x, y + h * .95, 20, 9, '#8a3a44'); g.restore(); }
  path(g, `M${x - w - 2} ${a} Q${x - 14} ${y - 13 + u * .4} ${x} ${y - 8 + u * .4} Q${x + 14} ${y - 13 + u * .4} ${x + w + 2} ${a} Q${x} ${y - 4 + u * .5} ${x - w - 2} ${a}`, c.lip); path(g, `M${x - w} ${a + 1} Q${x} ${y + h * 1.6 + 12 + u * .5} ${x + w} ${a + 1} Q${x} ${y + h * 1.6 + u * .5} ${x - w} ${a + 1}`, c.lip);
}
