// Проигрыватель: рисунок меняется 12 раз в секунду -> план -> бумага и зерно -> субтитры.
import { H, W, pen } from '../../ink/src/pen.js';
import { press } from '../../ink/src/paper.js';
import { subtitle } from '../../ink/src/type.js';
import { twos } from '../../ink/src/motion.js';
import timing from '../out/timing.js';
import shots from './shots.js';
await Promise.all(['900 40px SX', '400 40px RD'].flatMap(f => [document.fonts.load(f, 'Привет'), document.fonts.load(f, 'Hi 09…')]));
const g = document.getElementById('c').getContext('2d'), list = timing.shots.map((s, i, a) => ({ ...s, end: a[i + 1]?.start ?? timing.total }));
const mouth = T => who => { const w = timing.lines.filter(l => l.who === who).flatMap(l => l.words).find(w => T >= w.t - .02 && T < w.e); return w ? .2 + .6 * Math.abs(Math.sin((T - w.t) * 14 + .5)) : 0; };
window.seek = T => {
  const s = list.findLast(s => T >= s.start - 1e-6) ?? list[0], t = Math.max(0, twos(T - s.start, 15)); pen.f = Math.floor(T * 12); // движение на двойках (15 в секунду), линия дышит 12 раз в секунду
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#0b0910'; g.fillRect(0, 0, W, H); g.save(); shots[s.id](g, { T, t, d: s.end - s.start, m: mouth(T) }); g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (s.id !== 'black') press(g, .8);
  const l = timing.lines.findLast(l => T >= l.start - .06 && T < l.end + .25); if (l) subtitle(g, { ...l, who: l.who === 'd' ? 'l' : 'n' }, T, null, 1530);
};
seek(0); window.ready = true;
