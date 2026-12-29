// Проигрыватель: план -> пыль и виньетка -> свечение, капли на объективе -> субтитры поверх обработки. Кадр зависит только от T.
import { H, W } from '../../04-zero-gravity/src/kit.js';
import { air, subs } from '../../warm/src/light.js';
import { fx, stamp } from './gl.js';
import a from './shots1.js';
import b from './shots2.js';
import timing from '../out/timing.js';
await Promise.all([['900 40px MB', 'Привет'], ['900 40px MB', 'Hi İ?'], ['800 40px MB', 'Привет'], ['800 40px MB', 'Hi 09–']].map(q => document.fonts.load(...q)));
const shots = { ...a, ...b }, g = document.getElementById('c').getContext('2d', { willReadFrequently: true }), list = timing.shots.map((s, i, q) => ({ ...s, end: q[i + 1]?.start ?? timing.total })), sub = subs(g, timing.lines.map(l => ({ ...l, who: 'n' })));
const LENS = { ride: 1, house: 1 }, BLOOM = { ride: 1.25, hall: 1.3, house: 1.2 }, HIT = { behind: .5, title: .55, her: .12, ride: .2 }; // капли на стекле объектива, сила свечения, вспышка на стыке
window.seek = T => {
  const s = list.findLast(s => T >= s.start - 1e-6) ?? list[0], t = Math.max(0, T - s.start); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.fillStyle = '#0c0a18'; g.fillRect(0, 0, W, H); g.save(); shots[s.id](g, { T, t, d: s.end - s.start }); g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  if (s.id !== 'title' && s.id !== 'behind') air(g, T, Math.round(T * 30)); stamp(g, fx('POST', g.canvas, { T, p: [BLOOM[s.id] ?? 1, LENS[s.id] ?? 0, (HIT[s.id] ?? 0) * Math.max(0, 1 - t / .16) ** 2, 0], q: [.012, .008, .03, 0] })); sub(T, { ribbon: 1760, drop: 1700 }[s.id] ?? 1500);
};
seek(0); window.ready = true;
