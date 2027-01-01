// Проигрыватель: план → толчок на склейке → пыль, виньетка, зерно → субтитры (у каждого героя свой цвет).
import { H, W, out } from '../../04-zero-gravity/src/kit.js';
import { air, subs } from '../../warm/src/light.js';
import a from './shots1.js';
import b from './shots2.js';
import c from './shots3.js';
import d from './shots4.js';
import cover from './cover.js';
import { useNotes } from '../../41-tuner/src/kit.js';
import timing from '../out/timing.js';
useNotes(timing.notes);
await Promise.all([['900 40px MB', 'Привет'], ['900 40px MB', 'Hi 09…'], ['400 40px MS', 'Лунин'], ['400 40px MS', 'JSBach']].map(q => document.fonts.load(...q)));
const shots = { ...a, ...b, ...c, ...d }, L = timing.lines, g = document.getElementById('c').getContext('2d'), list = timing.shots.map((s, i, q) => ({ ...s, end: q[i + 1]?.start ?? timing.total })), sub = subs(g, L, { n: '#ffffff', t: '#ffe2a0', h: '#ff9c8c', d: '#a8e0ff' });
const mouth = T => who => { const w = L.filter(l => l.who === who).flatMap(l => l.words).find(w => T >= w.t - .02 && T < w.e); return w ? .15 + .55 * Math.abs(Math.sin((T - w.t) * 14 + .5)) : 0; };
window.seek = T => {
  const s = list.findLast(s => T >= s.start - 1e-6) ?? list[0], t = Math.max(0, T - s.start), z = 1 + .035 * (1 - out(t, 0, .22));
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.fillStyle = '#140e18'; g.fillRect(0, 0, W, H); g.save(); g.translate(540, 860); g.scale(z, z); g.translate(-540, -860); shots[s.id](g, { T, t, d: s.end - s.start, m: mouth(T) }); g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (s.id !== 'title') air(g, T, Math.round(T * 30));
  sub(T, 1500);
};
window.cover = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.save(); cover(g); g.restore(); };
seek(0); window.ready = true;
