// Проигрыватель: план -> пыль, виньетка, зерно -> субтитры. Стиль целиком в ../warm/src.
import { H, W } from '../../04-zero-gravity/src/kit.js';
import { air, subs } from '../../warm/src/light.js';
import timing from '../out/timing.js';
import { F } from './fx.js';
import shots from './shots.js';
await Promise.all(['Привет', 'Hi 09…'].map(s => document.fonts.load('900 40px MB', s)));
const g = document.getElementById('c').getContext('2d'), list = timing.shots.map((s, i, a) => ({ ...s, end: a[i + 1]?.start ?? timing.total })), sub = subs(g, timing.lines.map(l => ({ ...l, who: l.who === 'd' ? 'l' : 'n' })));
const mouth = T => who => { const w = timing.lines.filter(l => l.who === who).flatMap(l => l.words).find(w => T >= w.t - .02 && T < w.e); return w ? .15 + .55 * Math.abs(Math.sin((T - w.t) * 14 + .5)) : 0; };
window.seek = T => {
  const s = list.findLast(s => T >= s.start - 1e-6) ?? list[0]; F.n = Math.floor(T * 12);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.fillStyle = '#140e18'; g.fillRect(0, 0, W, H); g.save(); shots[s.id](g, { T, t: Math.max(0, T - s.start), d: s.end - s.start, m: mouth(T) }); g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (s.id !== 'black') air(g, T, Math.round(T * 30));
  sub(T, s.id === 'slipper' ? 1500 : 1430);
};
seek(0); window.ready = true;
