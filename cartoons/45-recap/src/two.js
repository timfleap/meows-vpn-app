// Что было в серии 2: повязка, дверь, БАХ, детский стук, мальчик, предупреждение и тот, кого выпустили.
import { box, clamp, ease, lerp, one, push } from '../../41-tuner/src/kit.js';
import { elder, host, liza } from '../../41-tuner/src/people.js';
import { hall } from '../../41-tuner/src/room.js';
import { tiles } from '../../41-tuner/src/notes.js';
import { blind, boy } from '../../44-tuner-2/src/cast.js';
import { cellar, door } from '../../44-tuner-2/src/vault.js';
import a from '../../44-tuner-2/src/shots1.js';
import c from '../../44-tuner-2/src/shots3.js';
import d from '../../44-tuner-2/src/shots4.js';
const DIM = { x: 200, y: 260, amb: '#a8a4c4', c: '#ffd8a0', a: .5 };
const face = (who, o, s = {}, bg = cellar(14)) => (g, { T, t, m }) => one(g, T, t, bg, q => who(q, typeof o === 'function' ? o(t, m) : o), { s: 2.4, y: 780, z: .06, light: DIM, ...s });
const word = (s, from, o = {}) => (g, { T, D }) => { const q = D.notes.filter(n => n[0] >= from - .01).slice(0, s.length), i = q.findLastIndex(n => T >= n[0]); tiles(g, [...s], { y: 1235, z: s.length > 3 ? 180 : 190, show: i < 0 ? 0 : i + clamp((T - q[i][0]) * 9), ...o }); };
const bach = (who, o, s) => ({ draw: face(who, o, s), top: word('BACH', 3.95, { lat: 'BACH', flip: () => 0 }) });
export default {
  band: { draw: (g, o) => a.blind0(g, o) },
  door: { draw: (g, { T, t }) => { g.save(); push(g, lerp(1.5, .98, ease(t, 0, 1.1)), 540, 880); door(g, T, { lamps: [0, 0, 1] }); g.restore(); }, at: [540, 860], r: 1080 },
  n1: bach(blind, { dir: 1, fear: .5, sad: .5 }), n2: bach(elder, { dir: -1, look: [-.1, .1], smile: 1 }), n3: bach(host, { dir: -1, look: [-.1, .1], smile: .8 }), n4: bach(blind, { dir: 1, fear: 1, sad: .7, sweat: 1 }, { s: 3, y: 740 }),
  bah: { draw: face(blind, { dir: 1, fear: 1, sad: .7, sweat: 1, mouth: .2 }, { s: 3, y: 740 }), top: (g, { t }) => tiles(g, ['Б', 'А', 'Х'], { y: 1220, z: 220, sh: t }) },
  wall: { draw: (g, { T, t }) => { g.save(); push(g, 1.1 + ease(t, .2, 1.8) * .5, 540, lerp(900, 1700, ease(t, .2, 1.8))); door(g, T, { lamps: [1, 1, 1] }); g.restore(); }, at: [520, 900], r: 1000 },
  fist: { draw: (g, o) => { g.save(); g.translate(0, 20); c.fist(g, { ...o, t: o.t + .05 }); g.restore(); }, at: [560, 860], r: 820 },
  boy: { draw: (g, o) => d.ten(g, { ...o, t: o.t * .8 }), at: [540, 800] },
  warn: { draw: face(liza, { dir: 1, look: [0, 0], fear: 1, sad: 1 }, { s: 2.9, x: 550, y: 740, z: .1 }, hall(14)), top: word('ДЕД', 11.1, {}) },
  old: { draw: (g, o) => d.arkasha(g, { ...o, t: o.t * .9 }), at: [540, 860], r: 900 },
  out: { still: 1 },
};
