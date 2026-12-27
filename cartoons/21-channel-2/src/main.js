// Проигрыватель: план -> пыль, виньетка, зерно -> субтитры. Общие планы берём из ../20-tv-fight/src, стиль — из ../warm/src.
import { H, W } from '../../04-zero-gravity/src/kit.js';
import { air, subs } from '../../warm/src/light.js';
import base from '../../20-tv-fight/src/shots.js';
import { F } from '../../20-tv-fight/src/fx.js';
import more from './more.js';
import more2 from './more2.js';
import timing from '../out/timing.js';
await Promise.all(['Привет', 'Hi 09…'].map(s => document.fonts.load('900 40px MB', s)));
const shots = { ...base, ...more, ...more2, knob: (g, c) => base.pliers(g, { ...c, bt: 99 }), burst: (g, c) => base.pliers(g, { ...c, bt: .86 }), hold: (g, c) => base.switch(g, { ...c, t: c.t + 1.4 }), palms: (g, c) => base.palms(g, { ...c, smileAt: 1.8 }), doze: (g, c) => base.doze(g, { ...c, ct: c.d - .3 }), stamp: (g, c) => base.stamp(g, { ...c, st: .95 }) };
const g = document.getElementById('c').getContext('2d'), list = timing.shots.map((s, i, a) => ({ ...s, end: a[i + 1]?.start ?? timing.total })), sub = subs(g, timing.lines.map(l => ({ ...l, who: l.who === 'd' ? 'l' : 'n' })));
const mouth = T => who => { const w = timing.lines.filter(l => l.who === who).flatMap(l => l.words).find(w => T >= w.t - .02 && T < w.e); return w ? .15 + .55 * Math.abs(Math.sin((T - w.t) * 14 + .5)) : 0; };
window.seek = T => {
  const s = list.findLast(s => T >= s.start - 1e-6) ?? list[0]; F.n = Math.floor(T * 12);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.fillStyle = '#140e18'; g.fillRect(0, 0, W, H); g.save(); shots[s.id](g, { T, t: Math.max(0, T - s.start), d: s.end - s.start, m: mouth(T) }); g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (s.id !== 'title') air(g, T, Math.round(T * 30));
  sub(T, s.id === 'slipper' || s.id === 'toes' ? 1500 : 1430);
};
seek(0); window.ready = true;
