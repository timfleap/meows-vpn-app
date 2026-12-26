// Планы первой серии по порядку. c.t — время внутри плана, c.d — длина, c.m(who) — рот по словам.
import { W, H, at, box, cam, clamp, ease, el, glow, lerp, lg, line, path, text } from '../../04-zero-gravity/src/kit.js';
import { fog, lit } from '../../06-last-call/src/atmo.js';
import { back, closeP, closeV, mirror, two, wheel } from './cabin.js';
import { guest } from './folk.js';
import * as P from './phones.js';
import { belt, charm, empty, lock, photo, speed } from './props.js';
import { cab, road, rush, snow, town } from './street.js';
const push = (g, c, a, b, fn, x = 540, y = 800) => { const k = ease(c.t, -.4, c.d + .4); g.save(); cam(g, x, y, lerp(a, b, k), 0, y); fn(); g.restore(); };
const bl = (T, p = 2.7) => T % p < .1, wob = (T, a = .25) => Math.sin(T * 1.7) * a;
const plate = (g, t, a, b, y = 1560) => { const k = ease(t, .15, .4); if (!k) return; g.save(); g.globalAlpha = k; at(g, 540, y + (1 - k) * 40, () => { box(g, -330, -66, 660, 142, '#17112cee', 26, '#ffd24a', 5); text(g, a, 0, -18, 54, '#ffd24a'); text(g, b, 0, 40, 34, '#fff', 'center', '800'); }); g.restore(); };
export default {
  hook: (g, c) => push(g, c, 1.02, 1.14, () => mirror(g, c.T, 'v', { look: [lerp(-.1, .75, ease(c.t, 1.2, 1.5)), .05], blink: c.t > 1.05 && c.t < 1.15, fear: .1 }), 540, 720),
  phone1: (g, c) => push(g, c, 1, 1.08, () => closeP(g, c.T, { ear: 1, look: [-.35, .15], mouth: .2 + .2 * Math.sin(c.T * 13) })),
  grip: (g, c) => push(g, c, 1, 1.07, () => two(g, c.T, { v: { look: [.3, 0], fear: .25 }, p: { ear: -1, look: [-.4, .1], mouth: .2 + .2 * Math.sin(c.T * 13) } })),
  fear: (g, c) => push(g, c, 1.1, 1.3, () => closeV(g, c.T, { fear: ease(c.t, 0, .25), look: [.6 * ease(c.t, .1, .3), -.2] }, { panic: .6 }), 540, 780),
  dict: (g, c) => push(g, c, 1, 1.06, () => closeP(g, c.T, { ear: 1, look: [-.5, .3], mouth: c.m('p') })),
  mirp: (g, c) => push(g, c, 1.04, 1.12, () => mirror(g, c.T, 'g', { ear: 1, look: [-.5, .2], mouth: c.m('p') }, { z: .84 }), 540, 720),
  wheel: (g, c) => push(g, c, 1, 1.12, () => wheel(g, c.T, { squeeze: ease(c.t, .4, 1.2) }), 540, 1100),
  cold: (g, c) => push(g, c, 1.18, 1.3, () => closeP(g, c.T, { ear: 1, look: [0, 0], mouth: c.m('p'), blink: false })),
  name: (g, c) => { push(g, c, 1, 1.07, () => closeV(g, c.T, { look: [0, 0], fear: .3, blink: c.t > 1.7 && c.t < 1.8 })); plate(g, c.t, 'ВИКТОР ЛОСЕВ', '40 лет, таксист'); },
  chat: (g, c) => push(g, c, 1, 1.05, () => P.phone(g, c.T, P.chat(c.t), { hand: 'v', r: -.05, glowC: '#ffb45a' })),
  online: (g, c) => push(g, c, 1, 1.07, () => P.phone(g, c.T, P.online(c.t), { hand: 'v', r: .04, glowC: '#ffb45a' }), 540, 600),
  order: (g, c) => push(g, c, 1, 1.05, () => P.phone(g, c.T, P.order(c.t), { hand: '', y: 780, glowC: '#ffb45a' })),
  route: (g, c) => push(g, c, 1, 1.05, () => P.phone(g, c.T, P.route(c.t, c.d), { hand: '', y: 780, r: .03 })),
  meet: (g, c) => push(g, c, 1, 1.09, () => { town(g, c.T, 260); at(g, 720, 1530, () => cab(g, 0, { inside: 0 }), 0, .92); lit(g, k => at(k, 330, 1060, () => { path(k, 'M-150 250 L150 250 L176 780 L-176 780 Z', '#262a45', '#141022', 6); guest(k, c.T, { look: [.4, .1] }); }, 0, .92), { rim: '#ffc27a', dx: 7, dy: -5, a: .9 }); snow(g, c.T, { n: 110, s: 1.3 }); }, 540, 1050),
  seat: (g, c) => two(g, c.T, { slide: 1 - ease(c.t, -.1, .6), v: { look: [.5, -.1] }, p: { look: [.3, .2] } }),
  belt: (g, c) => belt(g, c.t),
  card: (g, c) => push(g, c, 1, 1.08, () => P.phone(g, c.T, P.driver(c.t), { hand: 'g', r: -.03 }), 540, 640),
  selfsame: (g, c) => push(g, c, 1, 1.05, () => closeV(g, c.T, { look: [lerp(.5, 0, ease(c.t, .7, .9)), 0], fear: .3, mouth: c.m('v') }, { panic: .3 })),
  drive: (g, c) => { town(g, c.T, c.T * 520, { gy: 1070 }); at(g, 520 + c.t * 30, 1306 + Math.sin(c.T * 17) * 2, () => cab(g, c.T), 0, .86); snow(g, c.T, { n: 120, v: 300, wind: -420, s: 1.3 }); },
  rad: (g, c) => push(g, c, 1.06, 1.14, () => mirror(g, c.T, 'v', { look: [.3, .1], fear: .15, blink: c.t > 1.1 && c.t < 1.2 }), 540, 720),
  praise: (g, c) => push(g, c, 1, 1.06, () => closeP(g, c.T, { look: [.1, 0], mouth: c.m('p'), blink: bl(c.T) }, { city: .7 })),
  back: (g, c) => push(g, c, 1, 1.08, () => back(g, c.T, { city: .7, eyes: { look: [.3, 0], fear: .2 } }), 600, 700),
  some: (g, c) => push(g, c, 1.22, 1.36, () => closeP(g, c.T, { look: [.15, -.05], mouth: c.m('p') }, { city: .6 })),
  ask: (g, c) => push(g, c, 1, 1.06, () => two(g, c.T, { city: .5, v: { look: [.45, -.15], fear: .3, mouth: c.m('v'), blink: bl(c.T) }, p: { look: [.35, .1] } })),
  debt: (g, c) => push(g, c, 1, 1.05, () => closeP(g, c.T, { look: [-.55, .3], grief: .5, mouth: c.m('p') }, { city: .4, phone: .2 })),
  charm: (g, c) => push(g, c, 1, 1.12, () => charm(g, c.t), 555, 1115),
  speed: (g, c) => push(g, c, 1, 1.06, () => speed(g, c.t, c.d)),
  ice: (g, c) => { road(g, c.T, { city: 0, cx: 540 + Math.sin(c.t * 9) * 60, cy: 700, low: 1960, v: 1.6 }); rush(g, c.T, 540, 700, { n: 120, v: .9 }); },
  dark: (g, c) => push(g, c, 1, 1.08, () => back(g, c.T, { city: 0, v: 1.5, eyes: { look: [0, 0], fear: .5 } }), 600, 760),
  lock: (g, c) => lock(g, c.t),
  slow: (g, c) => push(g, c, 1.05, 1.12, () => mirror(g, c.T, 'g', { look: [.05, 0], mouth: c.m('p') }, { city: 0, z: .86 }), 540, 720),
  pin: (g, c) => push(g, c, 1, 1.07, () => P.phone(g, c.T, P.last(c.t), { hand: '', y: 780, city: 0 })),
  kids: (g, c) => push(g, c, 1, 1.05, () => two(g, c.T, { city: .1, lean: ease(c.t, 0, .6), v: { look: [.2, 0], fear: .3 }, p: { look: [.5, 0], mouth: c.m('p') } })),
  recall: (g, c) => push(g, c, 1.02, 1.16, () => closeV(g, c.T, { look: [-.5 * ease(c.t, .5, .7), .9 * ease(c.t, .5, .7)], fear: ease(c.t, .4, .7) * .7 }, { city: .1, panic: .5 }), 540, 780),
  dash: (g, c) => push(g, c, 1, 1.3, () => photo(g, c.T, { z: .8 }), 540, 780),
  papa: (g, c) => push(g, c, 1.1, 1.34, () => photo(g, c.T, { z: 1.12 }), 530, 1020),
  cover: (g, c) => photo(g, c.T, { z: 1.12, hand: ease(c.t, 0, .26) }),
  no: (g, c) => closeV(g, c.T, { look: [.3, 0], fear: .45, mouth: c.m('v') }, { city: .1, panic: .5 }),
  sad: (g, c) => push(g, c, 1, 1.08, () => closeP(g, c.T, { look: [-.8, .1], grief: 1, mouth: c.m('p'), blink: c.t > 1.4 && c.t < 1.52 }, { city: .12, phone: .1 })),
  charm2: (g, c) => push(g, c, 1.15, 1.28, () => charm(g, c.t + 2, { sad: 1 }), 555, 1115),
  buzz: (g, c) => push(g, c, 1, 1.05, () => P.phone(g, c.T, P.buzz(c.t), { hand: 'g', city: .1, x: 540 + Math.sin(c.t * 70) * 5 })),
  photo0: (g, c) => push(g, c, 1, 1.07, () => closeP(g, c.T, { look: [0, .8], mouth: c.m('p') }, { city: .1, phone: 1 })),
  mine: (g, c) => push(g, c, 1.12, 1.34, () => closeV(g, c.T, { look: [.1, 0], fear: 1 }, { city: .1, panic: 1 }), 540, 780),
  load: (g, c) => push(g, c, 1, 1.09, () => P.phone(g, c.T, P.shot(c.t, c.d), { hand: 'g', city: .1 })),
  rise: (g, c) => push(g, c, 1.1, 1.36, () => closeP(g, c.T, { look: [0, lerp(1, -.25, ease(c.t, .55, 1.25))] }, { city: .1, phone: 1 }), 540, 760),
  stare: (g, c) => push(g, c, 1.04, 1.14, () => mirror(g, c.T, 'g', { look: [0, 0] }, { city: 0, z: 1, phone: .5 }), 540, 720),
  hold: (g, c) => push(g, c, 1, 1.09, () => two(g, c.T, { city: .06, v: { look: [.1, 0], fear: .8 }, p: { look: [.55, 0], mouth: c.m('p') } })),
  brake: (g, c) => wheel(g, c.T, { city: 0, squeeze: 1 }),
  last: (g, c) => push(g, c, 1.2, 1.44, () => closeP(g, c.T, { look: [0, -.05], mouth: c.m('p') }, { city: .06, phone: .8 }), 540, 760),
  stop: (g, c) => push(g, c, 1, 1.08, () => empty(g, c.T, { k: ease(c.t, 0, 1.3) }), 560, 1150),
  title: (g, c) => { empty(g, c.T, { k: 1 }); g.fillStyle = `rgba(14,10,34,${.62 * ease(c.t, 0, .35)})`; g.fillRect(0, 0, W, H); const k = ease(c.t, .1, .4), q = ease(c.t, .9, 1.2); g.save(); g.globalAlpha = k; text(g, 'КОНЕЧНАЯ', 540, 520, 142 + 20 * (1 - k), '#ffd24a'); text(g, 'серия 1 · Пассажир', 540, 640, 50, '#fff', 'center', '800'); g.globalAlpha = q; text(g, 'УЗНАЛ ИЛИ НЕТ?', 540, 820, 72, '#ff5a66'); box(g, 150, 885, 780, 110, '#ffd24a', 55); text(g, 'ПРОДОЛЖЕНИЕ СЛЕДУЕТ', 540, 942, 48, '#1a1230'); g.restore(); },
};
