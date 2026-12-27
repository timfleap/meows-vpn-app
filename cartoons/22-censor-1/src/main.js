// Проигрыватель: план -> пыль, виньетка, зерно -> субтитры. Стиль и герои — ../warm/src, здесь только порядок планов.
import { H, W } from '../../04-zero-gravity/src/kit.js';
import { air, subs } from '../../warm/src/light.js';
import a from './shots1.js';
import b from './shots2.js';
import c from './shots3.js';
import d from './shots4.js';
import cover from './cover.js';
import timing from '../out/timing.js';
await Promise.all([['900 40px MB', 'Привет'], ['900 40px MB', 'Hi 09…'], ['800 40px MB', 'Привет'], ['400 40px MS', 'Привет'], ['400 40px MS', 'Hi.…']].map(q => document.fonts.load(...q)));
const shots = { ...a, ...b, ...c, ...d }, L = timing.lines, g = document.getElementById('c').getContext('2d'), list = timing.shots.map((s, i, q) => ({ ...s, end: q[i + 1]?.start ?? timing.total })), sub = subs(g, L.map(l => ({ ...l, who: l.who === 'k' ? 'n' : 'l' })));
const mouth = T => who => { const w = L.filter(l => l.who === who).flatMap(l => l.words).find(w => T >= w.t - .02 && T < w.e); return w ? .15 + .55 * Math.abs(Math.sin((T - w.t) * 14 + .5)) : 0; };
const extra = s => ({ lights: { on: L[35].words[6].t - s.start }, typo: { no: L[42].start - s.start }, list: { at: [L[47].start, L[48].start, L[49].start] } })[s.id];
const LOW = new Set(['plain', 'drop', 'mask', 'rows', 'swap', 'two', 'list', 'slide', 'name']); // письмо во весь лист: субтитры ниже последней строки
window.seek = T => {
  const s = list.findLast(s => T >= s.start - 1e-6) ?? list[0];
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.fillStyle = '#140e18'; g.fillRect(0, 0, W, H); g.save(); shots[s.id](g, { T, t: Math.max(0, T - s.start), d: s.end - s.start, m: mouth(T), ...extra(s) }); g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (s.id !== 'title') air(g, T, Math.round(T * 30));
  sub(T, LOW.has(s.id) ? 1590 : 1430);
};
window.cover = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.save(); cover(g); g.restore(); };
seek(0); window.ready = true;
