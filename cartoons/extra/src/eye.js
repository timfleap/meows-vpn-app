// Глаз и бровь. s: look [x,y] −1..1, open 0..1.3, brow −1..1 (хмурый..удивлённый), sad 0..1, fear 0..1.
import { TAU, el, lerp, lg, path, rg } from '../../04-zero-gravity/src/kit.js';
export function eye(g, c, { f, X, K, dy, L, sy }, q, s) {
  const S = c.skin, u = q * f.eu, cx = X(u), k = K(u), w = f.ew * k, y = dy, fear = s.fear || 0, o = Math.max(0, (s.open ?? 1) * (1 + fear * .28)), look = s.look || [0, 0], U = f.eh * o, D = f.eh * .66 * Math.min(1.1, o * .8 + .25), i = cx - q * w, e = cx + q * w, lid = `${i} ${y + 5} C${i + q * w * .4} ${y - U * 1.28} ${e - q * w * .5} ${y - U * 1.36} ${e} ${y - 1}`;
  if (o > .1) {
    const E = `M${lid} C${e - q * w * .3} ${y + D * 1.25} ${i + q * w * .55} ${y + D * 1.3} ${i} ${y + 5} Z`; path(g, E, lg(g, 0, y - U, 0, y + D, '#b9aeb4', '#f7f1e8', '#e6d9d2')); g.save(); g.clip(new Path2D(E));
    const ix = cx + look[0] * w * .46, iy = y - 1 + look[1] * 8, R = f.ir, C = c.eye; g.save(); g.translate(ix, iy); g.scale(lerp(1, k, .75), 1); el(g, 0, 0, R, R, rg(g, 0, 4, R, C[0], C[0], C[1], C[2])); g.lineWidth = 1.3; g.strokeStyle = '#ffffff3a'; for (let n = 0; n < 14; n++) { const a = n / 14 * TAU + .2; g.beginPath(); g.moveTo(Math.cos(a) * R * .5, Math.sin(a) * R * .5); g.lineTo(Math.cos(a) * R * .82, Math.sin(a) * R * .82); g.stroke(); }
    const p = R * lerp(.5, .3, fear); el(g, 0, 0, p, p, '#07060a'); g.restore(); path(g, `M${lid} L${e} ${y - 60} L${i} ${y - 60} Z`, null, '#1a0f1c59', 13); if (!s.dead) { el(g, ix + L.x * R * .36, iy - R * .4, R * .27, R * .3, '#fff'); el(g, ix - L.x * R * .4, iy + R * .42, R * .15, R * .13, '#ffffff99'); } g.restore();
    path(g, `M${i + q * w * .15} ${y + 5 + D * .5} Q${cx} ${y + D * 1.08} ${e - q * w * .1} ${y + D * .34}`, null, S[3] + '88', 2.4);
    path(g, `M${lid} L${e + q * f.lash} ${y - 5} C${e - q * w * .42} ${y - U * 1.36 - f.lash * 1.15} ${i + q * w * .4} ${y - U * 1.28 - f.lash * .55} ${i} ${y + 5} Z`, c.lash);
    path(g, `M${i + q * w * .12} ${y - U * .72 - 9} C${i + q * w * .5} ${y - U * 1.2 - 11} ${e - q * w * .4} ${y - U * 1.2 - 12} ${e + q * 2} ${y - U * .5 - 8}`, null, S[3] + '70', 3);
  } else { path(g, `M${i} ${y + 5} Q${cx} ${y + D + 9} ${e} ${y + 1} L${e + q * f.lash * .8} ${y + 1} Q${cx} ${y + D + 9 + f.lash * 1.5} ${i} ${y + 5} Z`, c.lash); path(g, `M${i + q * w * .2} ${y - 7} Q${cx} ${y - 13} ${e} ${y - 6}`, null, S[3] + '66', 3); }
  if (c.lashes && o > .1) for (let n = 0; n < 2; n++) path(g, `M${e - q * w * (.04 + n * .2)} ${y - U * (.25 + n * .36)} q${q * 6} ${-2 - n} ${q * (10 - n * 2)} ${-6 - n * 2}`, null, c.lash, 2.6);
  const br = (s.brow || 0) + fear * .7, sad = .32 + (s.sad || 0) + fear * .5, fr = Math.max(0, -br), B = y - f.by - Math.max(0, br) * 13 + fr * 6, bi = cx - q * w * (1.0 + fr * .14), bo = cx + q * w * 1.32, T = f.bt; g.save();
  path(g, `M${bi} ${B + T * .5 - sad * 12 + fr * 8} C${bi + q * w * .5} ${B - T * .9 - sad * 5} ${cx + q * w * .5} ${B - T * 1.35} ${bo} ${B + 5 + sad * 5} C${cx + q * w * .5} ${B - T * .15} ${bi + q * w * .5} ${B + T * .75 - sad * 5} ${bi} ${B + T * 1.35 - sad * 12 + fr * 8} Z`, c.brow); g.restore();
}
