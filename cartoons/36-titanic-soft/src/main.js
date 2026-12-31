// Проигрыватель: план -> быстрый переход -> зерно и свечение -> субтитры со звучащим словом жёлтым.
import { H, W, clamp } from '../../04-zero-gravity/src/kit.js';
import { finish } from '../../06-last-call/src/atmo.js';
import { fx, stamp } from '../../29-veil/src/gl.js';
import a from './a.js';
import b from './b.js';
import subs from '../../33-unsinkable/src/subs.js';
import { grain } from '../../hist/world.js';
import D from '../out/timing.js';
await Promise.all([['900 40px MB', 'Привет'], ['900 40px MB', 'Hi 19'], ['800 40px MB', 'Привет']].map(q => document.fonts.load(...q)));
const shots = { ...a, ...b }, g = document.getElementById('c').getContext('2d', { willReadFrequently: true }), list = D.shots.map((s, i, q) => ({ ...s, end: q[i + 1]?.start ?? D.total })), W0 = D.lines.flatMap(l => l.words), sub = subs(g, D.lines), HARD = ['berg', 'hit', 'eyes', 'yes', 'howmuch'];
const start = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; };
window.seek = T => {
  const i = Math.max(0, list.findLastIndex(s => T >= s.start - 1e-6)), s = list[i], t = Math.max(0, T - s.start); start(); g.save(); shots[s.id](g, { T, t, d: s.end - s.start, w: n => W0[n].t - s.start }); g.restore(); start();
  const e = list[i + 1] && !HARD.includes(list[i + 1].id) ? clamp(1 - (s.end - T) / .1) : 0, q = i && !HARD.includes(s.id) ? clamp(1 - t / .12) : 0, k = Math.max(e, q); // смахивание между планами
  if (k > 0) { const dx = (e > q ? -1 : 1) * k * k * 260, c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(g.canvas, 0, 0); for (let j = 0; j < 7; j++) { g.globalAlpha = 1 / (j + 1); const x = dx * (.55 + j * .15); g.drawImage(c, x, 0); g.drawImage(c, 0, 0, 1, H, 0, 0, Math.max(0, x), H); g.drawImage(c, W - 1, 0, 1, H, W + Math.min(0, x), 0, W, H); } start(); }
  grain(g, .09); finish(g, Math.round(T * 30), .3, .2); stamp(g, fx('POST', g.canvas, { T, p: [.8, 0, 0, 0], q: [.012, .008, .02, 0] })); start(); if (s.id !== 'name' || T < W0[62].t - .05) sub(T, 1490);
};
window.shotIds = list.map(s => s.id); seek(0); window.ready = true;
