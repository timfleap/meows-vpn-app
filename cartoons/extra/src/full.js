// Фигуры в полный рост. Начало — линия глаз, ступни взрослого около y=1500, ребёнка около y=880.
import { at, el, lg, line, path } from '../../04-zero-gravity/src/kit.js';
import { bust } from './figure.js';
import { arm, finger, seg } from './hand.js';
import { CAST } from './cast.js';
import { slipper } from './furniture.js';
const PANTS = { sergey: ['#7d8290', '#565b69', '#2f323e'], anya: ['#ffe08a', '#e0b248', '#9a6e26'], kostya: ['#5a7fb4', '#3a5a8c', '#1f3558'], misha: ['#b9d8ee', '#8ab4d6', '#557a9e'], lena: ['#e8c0a8', '#cf9c86', '#8f6257'] };
export function foot(g, id, s = 1, side = 1) { const S = CAST[id].skin; at(g, 0, 0, () => { path(g, 'M-22 -34 C-30 -8 -34 10 -26 18 C0 26 52 24 66 14 C72 4 48 -8 22 -14 L20 -34 Z', lg(g, 0, -30, 0, 22, S[1], S[0], S[2])); for (let i = 0; i < 4; i++) el(g, 44 + i * 7, 12 - i * 2, 7 - i, 6 - i * .6, S[0], 0, S[2], 1.5); }, 0, s * side, s); }
export function stand(g, id, t, s = {}, o = {}) { // стоит лицом к нам
  const kid = CAST[id].shoulders < 150, P = PANTS[id], hip = kid ? 400 : 690, F = kid ? 860 : 1480, w = kid ? 62 : 104, q = kid ? 34 : 58;
  for (const d of [-1, 1]) { arm(g, [d * q, hip], [d * (q + (kid ? 6 : 16)), F - (kid ? 26 : 40)], P, { w, w1: w * .72, bend: d * .08 }); at(g, d * (q + (kid ? 8 : 18)), F, () => { if (id === 'sergey' && !o.bare) slipper(g, 1.1, 1); else if (id === 'misha' || o.bare) foot(g, id, kid ? .8 : 1.25); else { path(g, 'M-26 -40 C-32 -8 -34 12 -24 18 H44 C56 10 40 -8 20 -14 L18 -40 Z', id === 'lena' ? '#a89a90' : '#e9e4da'); } }, 0, d, 1); }
  bust(g, id, t, s, { h: kid ? 330 : id === 'lena' ? 900 : 540, ...o });
}
export function sit(g, t, s = {}, o = {}) { // Сергей на складной табуретке, повёрнут к столу влево
  const P = PANTS.sergey; arm(g, [60, 690], [-190, 720], P, { w: 128, w1: 104, bend: -.2 }); arm(g, [-190, 720], [-150, 1130], P, { w: 100, w1: 74, bend: .15 }); at(g, -170, 1186, () => slipper(g, 1.15, 1), 0, -1, 1); bust(g, 'sergey', t, s, { h: 520, ...o, tilt: -.03 + (o.tilt || 0) }); arm(g, [90, 720], [-120, 770], P, { w: 134, w1: 112, bend: -.2 }); arm(g, [-120, 770], [-60, 1190], P, { w: 108, w1: 78, bend: .15 }); at(g, -84, 1248, () => slipper(g, 1.2, 1), 0, -1, 1);
}
export function squat(g, t, s = {}, o = {}) { // на корточках: колени подняты к груди, ладони на коленях
  const [, m, d] = PANTS.sergey, K = [[-150, 580], [128, 610]], leg = (p, w) => { line(g, p, d, w); line(g, p.map(([x, y]) => [x - 9, y - 8]), m, w * .72); };
  bust(g, 'sergey', t, s, { h: 480, ...o, arms: [] }); for (const [x, y] of K) { leg([[x * .35, 800], [x, y]], 118); leg([[x, y], [x * 1.08, 930]], 96); at(g, x * 1.08 - 14, 985, () => slipper(g, 1.15, 1), 0, x < 0 ? -1 : 1, 1); }
  bust(g, 'sergey', t, s, { h: 480, ...o, arms: [{ side: -1, to: [-158, 566], rot: .15 }, { side: 1, to: [134, 596], rot: -.15 }], onlyArms: 1 });
}
export function floorKid(g, id, t, s = {}, o = {}) { // ребёнок сидит на полу, ноги вперёд
  const P = PANTS[id]; bust(g, id, t, s, { h: 330, ...o, arms: [] }); for (const d of [-1, 1]) { arm(g, [d * 40, 450], [d * 150, 500], P, { w: 78, w1: 66, bend: -d * .3 }); arm(g, [d * 150, 500], [d * 40, 590], P, { w: 66, w1: 52, bend: -d * .3 }); at(g, d * 20, 612, () => foot(g, id, .9), d * -.3, -d, 1); } bust(g, id, t, s, { h: 330, ...o, onlyArms: 1 }); }
export function perch(g, id, t, s = {}, o = {}) { // ребёнок сидит на краю (подоконник, диван): край около y=430, ноги свисают
  const P = PANTS[id], n = o.swing || 0; bust(g, id, t, s, { h: 330, ...o, arms: [] }); for (const d of [-1, 1]) { const k = Math.sin(t * 2.1 + d) * 14 * n; arm(g, [d * 40, 425], [d * 62, 492], P, { w: 80, w1: 72, bend: 0 }); arm(g, [d * 62, 490], [d * 58 + k, 730], P, { w: 70, w1: 52, bend: d * .1 }); at(g, d * 58 + k, 758, () => id === 'misha' ? foot(g, id, .85) : path(g, 'M-26 -40 C-32 -8 -34 12 -24 18 H44 C56 10 40 -8 20 -14 L18 -40 Z', '#e9e4da'), 0, d, 1); }
  bust(g, id, t, s, { h: 330, ...o, onlyArms: 1 });
}
