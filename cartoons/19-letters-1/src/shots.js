// Планы по порядку. c.t — время внутри плана, c.d — длина, c.m(who) — рот по словам.
import { W, H, at, box, cam, ease, glow, lerp, text } from '../../04-zero-gravity/src/kit.js';
import { dust, lit } from '../../06-last-call/src/atmo.js';
import { calendar, door, lamp, pane, two, wall } from './house.js';
import { street, walk } from './night.js';
import { envelope, letter, memory, writing } from './paper.js';
import { baba, hand } from './people.js';
const push = (g, c, a, b, fn, x = 540, y = 800) => { const k = ease(c.t, -.4, c.d + .4); g.save(); cam(g, x, y, lerp(a, b, k), 0, y); fn(); g.restore(); };
const nyura = (g, c, o, s = 1.6) => { wall(g); pane(g, c.T, 180, 640, 1.15); lamp(g, 850, 120, Math.sin(c.T * 2) * .02, .7); lit(g, q => at(q, 560, 850 + Math.sin(c.T * 2.2) * 5, () => baba(q, c.T, o), 0, s), { rim: '#ffd08a', dx: 8, dy: -7, a: .85 }); dust(g, c.T, 30, '#ffe6b0', .4); };
const knocks = t => [0, .28, .56].reduce((a, q) => { const u = t - q - .1; return a + (u > 0 ? Math.exp(-u * 13) * Math.sin(u * 60) : 0); }, 0);
export default {
  write: (g, c) => push(g, c, 1.04, 1.14, () => writing(g, c.t), 640, 760),
  baba: (g, c) => push(g, c, 1, 1.08, () => { nyura(g, c, { smile: 1, look: [Math.sin(c.t * 4) * .5, .7], blink: c.t > .9 && c.t < 1 }); at(g, 470, 1290, () => { box(g, -330, -120, 660, 520, '#fff6e0', 6, '#1a1024', 7); for (let i = 0; i < 4; i++) box(g, -280, -70 + i * 62, 540 - i * 60, 12, '#24389a66', 6); }, -.05); hand(g, 700, 1290, .1, 1, '#a8566a'); }),
  son: (g, c) => push(g, c, 1, 1.18, () => memory(g, c.T), 540, 700),
  grisha: (g, c) => push(g, c, 1, 1.13, () => street(g, c.T, { look: [lerp(-.6, 0, ease(c.t, .1, .35)), .05], sad: .5, fear: .2 + .4 * ease(c.t, .3, .7), blink: c.t > .12 && c.t < .2 }), 540, 800),
  letter0: (g, c) => push(g, c, 1, 1.12, () => envelope(g, c.t), 480, 960),
  letter: (g, c) => push(g, c, 1, 1.09, () => letter(g, c.T, c.t / 1.3), 500, 860),
  walk: (g, c) => push(g, c, 1, 1.08, () => walk(g, c.t, c.d), 560, 900),
  cal: (g, c) => push(g, c, 1, 1.12, () => calendar(g, c.t), 540, 800),
  knock: (g, c) => { const n = knocks(c.t), q = ease(c.t, .16, .34); g.save(); g.translate(n * 9, n * 14); push(g, c, 1.03, 1.12, () => two(g, c.T, { a: n * .05, gr: { look: [lerp(.3, -.9, q), 0], fear: q, sad: q * .5, sweat: q > .5 }, ba: { look: [lerp(-.6, -.95, q), 0], fear: q * .4, smile: .9 * (1 - q), mouth: .15 * q } }), 520, 800); g.restore(); const i = [0, .28, .56].findLastIndex(q => c.t > q + .08); if (i < 0) return; g.save(); g.textAlign = 'center'; for (let j = 0; j <= i; j++) at(g, 250 + j * 290, 1400 - (j % 2) * 24, () => { g.lineJoin = 'round'; g.font = '900 100px MB'; g.textBaseline = 'middle'; g.strokeStyle = '#140a1c'; g.lineWidth = 24; g.strokeText('ТУК', 0, 5); text(g, 'ТУК', 0, 0, 100, '#ff5a66'); }, (j - 1) * .07, 1 + .25 * Math.max(0, 1 - (c.t - j * .28 - .08) * 9)); g.restore(); },
  hope: (g, c) => push(g, c, 1.06, 1.24, () => nyura(g, c, { look: [-.35, -.1], fear: .55, sad: .6, mouth: c.m('b') * .55, wet: ease(c.t, .5, 1.3) }, 1.66), 550, 780),
  door: (g, c) => { push(g, c, 1, 1.12, () => door(g, c.T, ease(c.t, .1, 1.25)), 560, 850); const k = ease(c.t, .5, .85); if (!k) return; g.save(); g.globalAlpha = k; g.fillStyle = '#0c0a24cc'; g.fillRect(0, 1090, W, 500); text(g, 'ДО ВОСТРЕБОВАНИЯ', 540, 1200, 84 + 12 * (1 - k), '#ffd24a'); text(g, 'КТО ЗА ДВЕРЬЮ?', 540, 1330, 88, '#ff5a66'); g.globalAlpha = ease(c.t, .85, 1.1); box(g, 130, 1420, 820, 116, '#ffd24a', 58); text(g, 'ЖДИТЕ ПРОДОЛЖЕНИЯ', 540, 1481, 56, '#1a1230'); g.restore(); },
};
