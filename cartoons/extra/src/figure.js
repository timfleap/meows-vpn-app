// Герой по пояс: волосы сзади, туловище, голова, руки. arms: [{to:[x,y], pose, side, bend, item}]
import { W, H, at, rg } from '../../04-zero-gravity/src/kit.js';
import { layer } from '../../06-last-call/src/atmo.js';
import { CAST } from './cast.js';
import { geo } from './face.js';
import { hairBack, head, lids, breathe } from './head.js';
import { CLOTH, torso } from './body.js';
import { arm, hand } from './hand.js';
export const hang = [{ side: -1, to: [-206, 640] }, { side: 1, to: [206, 640] }]; // руки взрослого опущены
const SEED = { sergey: 1, lena: 2.3, anya: 3.1, kostya: 4.7, misha: 5.9 };
export function bust(g, id, t, s = {}, { arms = [], h = 460, tilt = 0, calm = 3.4, onlyArms = 0 } = {}) {
  const c = CAST[id], sd = SEED[id], br = breathe(t, sd, calm), st = { ...s, open: (s.open ?? 1) * (s.noblink ? 1 : lids(t, sd)) }, G = geo(c, st), kid = c.shoulders < 150, ny = c.f.chy + (kid ? 20 : 30), sway = Math.sin(t * .7 + sd) * .008, a = tilt + sway;
  if (!onlyArms) at(g, 0, ny, () => at(g, 0, -ny, () => hairBack(g, id, st, t)), a); const y0 = onlyArms ? ny + (kid ? 24 : 38) - br * 3 : torso(g, id, G, t, { h, br }), sh = q => [q * c.shoulders * .84, y0 + (kid ? 46 : 62)], C = id === 'kostya' ? ['#e9ecf0', '#c8ccd6', '#7d879a'] : CLOTH[id];
  const limb = A => { const w = kid ? 46 : c.shoulders < 200 ? 58 : 76, w1 = kid ? 36 : c.shoulders < 200 ? 42 : 54, p = sh(A.side), L = layer('limb'), q = L.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); q.setTransform(g.getTransform());
    const r = arm(q, p, A.to, C, { w, w1, bend: A.bend ?? -A.side, len: A.len ?? 0, pat: id, cuff: id === 'sergey' ? (A.side < 0 ? 'thread' : 'rib') : 'plain' }); q.globalCompositeOperation = 'destination-out'; const X = p[0] - A.side * w * .32; q.fillStyle = rg(q, X, p[1] - w * .12, w * .95, '#000', '#000', '#0000'); q.fillRect(X - w, p[1] - w * 1.2, w * 2, w * 2.2); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(L, 0, 0); g.restore(); // рукав растворяется в плече
    at(g, A.to[0], A.to[1], () => { A.item?.(g); hand(g, c.skin, A.pose || 'flat', { side: A.flip ? -A.side : A.side, s: kid ? .82 : id === 'sergey' ? 1.18 : 1 }); A.over?.(g); }, A.rot ?? r); };
  for (const A of arms) if (A.behind) limb(A);
  if (!onlyArms) at(g, 0, ny - br * 2, () => at(g, 0, -ny, () => head(g, id, st, t)), a); for (const A of arms) if (!A.behind) limb(A); return y0;
}
