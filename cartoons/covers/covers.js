// Обложки серий 1080x1920. Всё важное — в средних 1080x1440, чтобы не срезала сетка профиля.
import { W, H, at, box, glow, lg, path, text } from '../04-zero-gravity/src/kit.js';
import { dark, dust, finish, lit, rain } from '../06-last-call/src/atmo.js';
import { face, strands } from '../06-last-call/src/emily.js';
import { silent, twin } from '../08-last-call-3/src/cast.js';
import { hall } from '../06-last-call/src/church.js';
import { headset, human } from '../06-last-call/src/people.js';
import { linda } from '../06-last-call/src/shots-1.js';
import { sleuth } from '../07-last-call-2/src/sleuth.js';
const g = document.getElementById('c').getContext('2d');
// Общая рамка сериала: название, номер серии и крючок в две строки
function title(part, a, b, sb = 150) {
  g.fillStyle = lg(g, 0, 1080, 0, 1500, '#04060a00', '#04060af2'); g.fillRect(0, 1080, W, H); g.save(); g.lineJoin = 'round';
  const big = (s, y, z, c) => { g.font = `900 ${z}px MB`; const k = Math.min(1, 960 / g.measureText(s).width); z *= k; g.font = `900 ${z}px MB`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeStyle = '#04060a'; g.lineWidth = 30; g.strokeText(s, 540, y); g.shadowColor = c === '#fff' ? '#0000' : '#ff1a2e'; g.shadowBlur = 45; g.fillStyle = c; g.fillText(s, 540, y); g.shadowBlur = 0; };
  big(a, 1350, 130, '#fff'); big(b, 1500, sb, '#ff3344'); g.restore();
  box(g, 180, 1600, 720, 78, '#ff3344', 14); text(g, `ПОСЛЕДНИЙ ЗВОНОК · ${part}`, 540, 1641, 38, '#fff', 'center', '800');
}
const covers = {
  1: () => { linda(g, 3.1, {}, { z: .01, y: 3000, bg: .35 }); dark(g, .12); glow(g, 540, 420, 700, '#ff2030', .55);
    lit(g, c => { strands(c, 26, 350, 730, -60, 700, 1, '#0b0c12', 18, 4, 20); at(c, 540, 440, () => face(c, { t: 1.2, up: true, mouth: .3, look: [0, -.2] }), Math.PI + .05, 1.55); }, { rim: '#ff5a66', dx: 0, dy: 8, a: .95 });
    lit(g, c => at(c, 540, 1040, () => { path(c, 'M-250 420 C-230 250 -130 220 -56 200 L56 200 C130 220 230 250 250 420 L260 700 L-260 700 Z', '#2c3c58'); human(c, { fem: true, fear: 1, mouth: .45, look: [0, -.9], tear: .4, sweat: true }); headset(c); }, 0, 1.62), { rim: '#ff7a84', dx: 0, dy: 9, a: .9 }); dust(g, 2, 40, '#ffd0d0', .5); finish(g, 5, .55); title('ЧАСТЬ 1', 'НЕ БЕРИ', 'ТРУБКУ', 200); },
  2: () => { g.save(); g.translate(110, -10); sleuth(g, 2.2, { grin: 1, ghost: .4, fl: .55, z: 2.35, y: 830 }); g.restore(); glow(g, 540, 1150, 800, '#ff2030', .25); finish(g, 9, .5); title('ЧАСТЬ 2', 'ОН УМЕР ЗА ЧАС', 'ДО ЗВОНКА', 190); },
  3: () => { hall(g, 2, { warm: .3, moon: .3, pews: false }); dark(g, .45); glow(g, 800, 500, 800, '#ff2030', .6); silent(g, 2, 330, 860, 1.7, { fear: 1, look: [.95, -.1], tear: .4 }, { a: -.03, rim: '#ffc27a' }); twin(g, 2, 775, 600, 1.75, { mouth: .3, a: -.17 }); dust(g, 2, 40, '#ffd0d0', .5); finish(g, 7, .5); title('ФИНАЛ', 'МОЛЧИ', '12 МИНУТ', 190); },
};
await Promise.all(['900 40px MB', '800 40px MB'].flatMap(f => [document.fonts.load(f, 'Привет'), document.fonts.load(f, 'Hi 09')]));
window.draw = n => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; covers[n](); }; window.ready = true;
