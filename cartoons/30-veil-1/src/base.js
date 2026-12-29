// Общее для планов: лицо крупно на фоне места, фата погуще, рука в кружеве.
import { H, W, at, clamp, ease, el, glow, lerp } from '../../04-zero-gravity/src/kit.js';
import { rim, warm } from '../../warm/src/light.js';
import { dark, jolt, push } from '../../27-censor-3/src/base.js';
import { hallBack } from '../../29-veil/src/hall.js';
import { emir, leyla } from '../../29-veil/src/people.js';
import { candleLight } from '../../29-veil/src/shots2.js';
import { dining, kitchen, study } from './rooms.js';
export const GOLD = { rim: '#ffd890', dx: -8 }, MOON = { rim: '#b8ccff', dx: 9 };
export const PLACE = { // фон и свет места: [до лица, после лица]
  hall: [(g, T) => { hallBack(g, 14); dark(g, .42, '#1c1640'); }, (g, T) => candleLight(g, T)], night: [(g, T) => { hallBack(g, 14); dark(g, .74, '#0e1036'); }, (g, T) => warm(g, T, { x: 120, y: 1180, amb: '#6a6aa8', c: '#ffb050', a: .45 })],
  dine: [(g, T) => dining(g, T, 9), (g, T) => candleLight(g, T, .5)], kit: [(g, T) => kitchen(g, T), (g, T) => warm(g, T, { x: 900, y: 160, amb: '#a8b0b4', c: '#fff0c8', a: .3 })], fire: [(g, T) => study(g, T), (g, T) => warm(g, T, { x: 80, y: 1300, amb: '#785068', c: '#ff9a40', a: .5 })],
};
export function shot(g, { t, T }, where, fn, { x = 540, y = 830, s = 1.85, z = .045, r = 0, rm = GOLD, dx = 0 } = {}) { const [a, b] = PLACE[where]; g.save(); push(g, 1.01 + t * z, x, y); g.translate(dx, 0); a(g, T); rim(g, q => at(q, x, y, () => fn(q), r, s), rm); g.restore(); b(g, T); }
export const bride = (g, o) => { leyla(g, { ...o }); if (o.veilK > .9) { g.save(); g.globalAlpha *= .55; el(g, 0, 40, 170, 250, '#f4f0fa33'); g.restore(); } };
export { H, W, at, clamp, dark, ease, el, emir, glow, jolt, leyla, lerp, push, rim, warm };
