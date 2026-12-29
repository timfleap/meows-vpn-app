// Проигрыватель: план -> пыль и виньетка -> свечение, капли на объективе -> субтитры. Первые 13 секунд — планы из ../../29-veil.
import { H, W } from '../../04-zero-gravity/src/kit.js';
import { air, subs } from '../../warm/src/light.js';
import { fx, stamp } from '../../29-veil/src/gl.js';
import a from '../../29-veil/src/shots1.js';
import b from '../../29-veil/src/shots2.js';
import c from './shots1.js';
import d from './shots2.js';
import e from './shots3.js';
import f from './shots4.js';
import drawCover from './covers.js';
import timing from '../out/timing.js';
await Promise.all([['900 40px MB', 'Привет'], ['900 40px MB', 'Hi İ?'], ['800 40px MB', 'Привет'], ['800 40px MB', 'Hi 09–'], ['400 40px MS', 'Лейла'], ['400 40px MS', 'Hi 09,']].map(q => document.fonts.load(...q)));
const shots = { ...a, ...b, ...c, ...d, ...e, ...f }, L = timing.lines, g = document.getElementById('c').getContext('2d', { willReadFrequently: true }), list = timing.shots.map((s, i, q) => ({ ...s, end: q[i + 1]?.start ?? timing.total })), sub = subs(g, L.map(l => ({ ...l, who: l.who === 'k' ? 'n' : 'l' })));
const mouth = T => who => { const w = L.filter(l => l.who === who).flatMap(l => l.words).find(w => T >= w.t - .02 && T < w.e); return w ? .15 + .55 * Math.abs(Math.sin((T - w.t) * 14 + .5)) : 0; };
const LENS = { ride: 1, house: 1 }, BLOOM = { ride: 1.25, hall: 1.3, house: 1.2, blaze: 1.1, dying: 1.2 }, HIT = { behind: .5, title: .5, her: .12, ride: .2, today: .15, strike: .35, blaze: .35, locked: .2 }, CLEAN = new Set(['title', 'behind']); // CLEAN: без пыли
const SUB = { ribbon: 1760, drop: 1700, sign: 1720, page: 1690, will: 1735, brother: 1790, offer: 1705 }; // высота субтитра, где под ним важная деталь
const start = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; };
window.seek = T => {
  const s = list.findLast(s => T >= s.start - 1e-6) ?? list[0], t = Math.max(0, T - s.start); start(); g.fillStyle = '#0c0a18'; g.fillRect(0, 0, W, H); g.save(); shots[s.id](g, { T, t, d: s.end - s.start, m: mouth(T) }); g.restore(); start();
  if (!CLEAN.has(s.id)) air(g, T, Math.round(T * 30)); stamp(g, fx('POST', g.canvas, { T, p: [BLOOM[s.id] ?? 1, LENS[s.id] ?? 0, (HIT[s.id] ?? 0) * Math.max(0, 1 - t / .16) ** 2, 0], q: [.012, .008, .03, 0] })); sub(T, SUB[s.id] ?? 1500);
};
window.cover = n => { start(); g.save(); drawCover(g, n); g.restore(); start(); stamp(g, fx('POST', g.canvas, { T: 0, p: [1, 0, 0, 0], q: [.012, .008, .03, 0] })); };
seek(0); window.ready = true;
