// Расстановка семьи на кухне: где кто сидит, руки, посуда. Все планы кухни — это одна сцена и разная камера.
import { W, at, cam, lerp } from '../../04-zero-gravity/src/kit.js';
import { dust } from '../../06-last-call/src/atmo.js';
import { bust } from './figure.js';
import { sit } from './full.js';
import { folding, wooden } from './furniture.js';
import * as K from './kitchen.js';
import { glass, jam, mug, plate, spoon, steam } from './props.js';
import { drop, toon } from './stage.js';
export const SEAT = { anya: [330, 925, .62], kostya: [540, 925, .62], misha: [750, 925, .62], lena: [85, 745, .7], sergey: [1015, 830, .68] };
export const upright = g => at(g, 6, -92, () => { g.scale(1, -1); spoon(g, 0, 165); });
export const dip = g => at(g, 4, 100, () => spoon(g, 0, 150));
const TINT = { morning: ['#f4e6da', '#8f9ab8'], evening: ['#f0dccb', '#7f8cac'] }, LX = { anya: 1, kostya: -1, misha: -1, lena: 1, sergey: -1 };
const light = (id, k = .7) => ({ x: LX[id], k });
export const rest = [{ side: -1, to: [-72, 330] }, { side: 1, to: [72, 330] }];
export const put = (g, id, fn) => { const [x, y, s] = SEAT[id]; at(g, x, y, () => fn(), 0, s); };
export function family(g, x, { at: C, soft = 0, st = {}, arms = {}, who = ['anya', 'kostya', 'misha', 'sergey'], food = [], mood = 'morning', tea = .72, over, before, tilt = {}, sway = 1, mugs = 1, roll = 0, red = 0 } = {}) {
  const { t, T } = x; cam(g, C[0], C[1], C[2], roll, C[3] ?? 800); K.back(g, T, soft); const tint = TINT[mood], y0 = (300 - C[1]) * C[2] + 800, y1 = (1300 - C[1]) * C[2] + 800, o = { tint, rim: '#a9d4f5', dx: C[2] > 1.6 ? 6 : 3, dy: -3, a: .75, soft: C[2] > 1.6 ? .35 : 0, y0, y1 };
  const kids = who.filter(q => ['anya', 'kostya', 'misha'].includes(q)), S = id => ({ light: light(id), ...st[id] });
  for (const id of who) { const [X, Y, s] = SEAT[id]; if (id !== 'sergey') drop(g, X + (X - 540) * .12, Y + 60, 150 * s * 1.6, 210 * s * 1.6, .28); }
  before?.(g); toon(g, k => { if (who.includes('lena')) put(k, 'lena', () => bust(k, 'lena', T, S('lena'), { arms: arms.lena || [], h: 900, tilt: tilt.lena || 0 })); for (const id of kids) put(k, id, () => bust(k, id, T, S(id), { h: 330, tilt: tilt[id] || 0 })); }, o);
  if (who.includes('sergey')) { at(g, 1030, 1346, () => folding(g), 0, 1.12); }
  if (who.includes('sergey')) toon(g, k => put(k, 'sergey', () => sit(k, T, S('sergey'), { arms: (arms.sergey || []).filter(a => a.side > 0), tilt: tilt.sergey || 0 })), o);
  K.table(g); if (mugs) for (const X of [250, 460, 668]) { drop(g, X + 6, 1192, 44, 14, .4); at(g, X, 1190, () => mug(g, .62)); } if (mugs) at(g, 170, 1262, () => mug(g, .7)); at(g, 860, 1186, () => jam(g, .72));
  for (const [id, f] of food) { const X = SEAT[id][0]; drop(g, X, 1220, 100, 34, .45); at(g, X, 1210, () => plate(g, { r: 80, food: f, jam: id === 'kostya' })); if (f) at(g, X, 1190, () => steam(g, T, 2, 130, .34)); }
  over?.(g); toon(g, k => { for (const id of kids) if (arms[id]) put(k, id, () => bust(k, id, T, S(id), { arms: arms[id], onlyArms: 1 })); if (who.includes('sergey')) put(k, 'sergey', () => bust(k, 'sergey', T, S('sergey'), { arms: (arms.sergey || []).filter(a => a.side < 0), onlyArms: 1 })); }, { ...o, a: 0 });
  at(g, 220, 1590, () => wooden(g), 0, 1.05); K.hang(g, T, sway); K.lit(g, T, { amb: mood === 'evening' ? '#2c3954' : '#33415e', k: 1, beam: C[2] < 2, red }); g.setTransform(1, 0, 0, 1, 0, 0); dust(g, T, 40, '#ffe2b0', .45);
}
export const tea = (full = .72, tilt = 0) => g => at(g, 52, 108, () => glass(g, 1.15, full, tilt));
