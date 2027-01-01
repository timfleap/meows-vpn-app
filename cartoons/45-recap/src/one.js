// Что было в серии 1: мелодия с ошибкой, БЕДА, ГДЕ, ДЕД, стук, подпись 1979 года, «мне нужны были вы».
import { at, box, clamp, down, ease, el, lerp, one, push, rim, ring } from '../../41-tuner/src/kit.js';
import { arkady, host, liza } from '../../41-tuner/src/people.js';
import { hall } from '../../41-tuner/src/room.js';
import { tiles } from '../../41-tuner/src/notes.js';
import { BAD, VIEW, playing } from '../../41-tuner/src/shots1.js';
import c from '../../41-tuner/src/shots3.js';
import d from '../../41-tuner/src/shots4.js';
const DIM = { x: 200, y: 260, amb: '#a8a4c4', c: '#ffd8a0', a: .5 }, LOW = { from: 60, n: 8, w: 160, x0: -80, label: 0, hot: '#ffb03a' }, V = { ...VIEW, x0: -190, n: 10, label: 0 };
const face = (who, o, a = {}) => (g, { T, t, m }) => one(g, T, t, hall(16), q => who(q, typeof o === 'function' ? o(t, m) : o), { s: 2.9, y: 960, z: .06, light: DIM, ...a });
const word = (s, from, c, y = 1235) => (g, { T, t, D }) => { const q = D.notes.filter(n => n[0] >= from - .01).slice(0, s.length), i = q.findLastIndex(n => T >= n[0]); tiles(g, [...s], { y, z: s.length > 3 ? 180 : 190, c, show: i < 0 ? 0 : i + clamp((T - q[i][0]) * 9) }); };
const up = (g, T, t, o) => { g.translate(0, -130); playing(g, T, t, o); };
const bad = (who, o, a) => ({ draw: face(who, o, a), top: word('БЕДА', 2.95) });
export default {
  keys: { draw: (g, { T, t }) => up(g, T, t, { z: .05, view: { ...V, hot: '#ffb03a' }, bad: m => down(T, m) }), at: [560, 860], r: 940 },
  look: { draw: face(liza, t => ({ dir: 1, look: [lerp(.2, -.02, ease(t, .2, .5)), lerp(.8, -.02, ease(t, .2, .5))], sad: .4 }), { s: 2.5, y: 860 }) },
  b: bad(liza, { dir: 1, look: [0, 0], fear: .6, sad: .9 }, { s: 2.7, y: 760 }), e: bad(host, { dir: -1, look: [-.1, .2], smile: 1 }, { s: 2.5, y: 780 }), d: bad(arkady, { dir: 1, look: [.1, 0], fear: 1, sad: .6, sweat: .8 }, { s: 2.4, y: 780 }),
  a: bad(liza, { dir: 1, look: [0, 0], fear: 1, sad: 1 }, { s: 3.1, y: 720, x: 550, z: .09 }),
  gde: { draw: (g, { T, t }) => up(g, T, t, { who: 't', view: LOW, z: .06, z0: 1.1, bad: m => down(T, m) }), top: word('ГДЕ', 5.55, '#c8782a', 380), at: [480, 880], r: 900 },
  ark: { draw: face(arkady, { dir: -1, look: [-.5, .3], fear: .6, sad: .5, sweat: .5 }, { s: 2.4, y: 790 }), top: word('ГДЕ', 5.55, '#c8782a') },
  ded: { draw: face(liza, t => ({ dir: 1, look: [0, lerp(0, 1, ease(t, .9, 1.25))], fear: .8, sad: .9 }), { s: 2.5, y: 760 }), top: word('ДЕД', 7.2) },
  eye: { draw: (g, o) => c.eye(g, { ...o, t: .15 + o.t * 1.1 }), at: [540, 930], r: 800 },
  sign: { draw: (g, o) => d.sign(g, { ...o, t: o.t + .15 }), at: [500, 1060], r: 900 },
  need: { draw: face(host, (t, m) => ({ dir: -1, look: [0, 0], smile: .5 + .5 * ease(t, 1.2, 1.6), mouth: m('h') * .7 }), { s: 3, x: 580, y: 860, z: .12 }) },
  out: { still: 1 },
};
