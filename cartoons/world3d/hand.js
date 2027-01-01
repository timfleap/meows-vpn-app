// Кисть: ладонь, четыре пальца и большой. Пальцы смотрят по +y, ладонь по +z, s = 1 — левая рука героя, -1 — правая.
import { THREE, V } from './util.js';
import { merge } from './geo.js';
import { tube, through } from './tube.js';
const cap = (r, k = .22) => v => r * Math.sqrt(Math.max(.0004, 1 - Math.max(0, 1 - Math.min(v, 1 - v) / k) ** 2));
const WAY = { // путь пальца: смещения (y, z)
  open: [[.03, 0], [.075, .004], [.112, .006], [.142, .002]], relax: [[.03, 0], [.07, .012], [.1, .034], [.116, .06]],
  fist: [[.03, 0], [.075, .004], [.083, .046], [.045, .056]], hold: [[.03, -.004], [.08, .002], [.1, .05], [.062, .082], [.03, .074]] };
const TH = { open: [[.035, .005, .008], [.075, .035, .018], [.1, .07, .024]], relax: [[.035, .005, .012], [.066, .04, .034], [.072, .076, .05]], fist: [[.035, .01, .02], [.06, .045, .05], [.02, .062, .078]], hold: [[.04, .004, .02], [.066, .03, .06], [.05, .06, .092]] };
const cache = {};
export const handGeo = (kind, s, fat = 1) => cache[kind + s + fat] ??= (() => {
  const L = [], palm = new THREE.SphereGeometry(1, 20, 14); palm.scale(.052 * fat, .056, .032 * fat); palm.translate(0, .012, .002); L.push(palm);
  const f = (pts, r) => { const t = tube(9, 10); t.shape(through(pts), cap(r * fat), V(1, 0, 0)); L.push(t); }, W = WAY[kind === 'point' ? 'fist' : kind];
  for (let i = 0; i < 4; i++) { const x = s * (.036 - i * .0245), w = kind === 'point' && i === 0 ? WAY.open : W, sp = kind === 'open' ? 1.25 : 1, k = [.96, 1.04, 1, .86][i]; f(w.map(([y, z], j) => V(x * (1 + (sp - 1) * j * .5), y * k, z)), .0155); }
  f(TH[kind === 'point' ? 'fist' : kind].map(([x, y, z]) => V(s * x, y, z)), .0175); return merge(L);
})();
