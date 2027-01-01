// Обложка: Аркадий с завязанными глазами, дверь приоткрыта, в проёме улыбается тёмная фигура.
import { W, at, box, glow, push, red, rim, text, warm } from '../../41-tuner/src/kit.js';
import { INK, elder } from '../../41-tuner/src/people.js';
import { air } from '../../warm/src/light.js';
import { blind } from './cast.js';
import { door } from './vault.js';
export default g => {
  g.save(); push(g, 1.12, 620, 900); door(g, 1, { open: .78, lamps: [1, 1, 1], min: 12, red: 1 }); g.restore(); warm(g, 1, { x: 820, y: 640, amb: '#8a80a8', c: '#ffd890' }); glow(g, 800, 980, 900, '#ffc060', .5);
  rim(g, q => at(q, 800, 900, () => { elder(q, { dir: -1, look: [-.25, .3], smile: 1 }); q.globalCompositeOperation = 'source-atop'; box(q, -600, -500, 1200, 1900, '#24101cb0'); q.globalCompositeOperation = 'source-over'; }, 0, 1.35), { rim: '#ffe0a0', a: 1 }); red(g, .2, 1000, 1100);
  rim(g, q => at(q, 345, 1150, () => blind(q, { dir: 1, fear: .8, sad: .6, sweat: .9 }), 0, 1.72)); box(g, 0, 1380, W, 540, '#120a14aa'); air(g, 2, 60);
  const T = (s, y, z, c) => { g.save(); g.font = `900 ${z}px MB`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#120a14'; g.lineWidth = 30; g.strokeText(s, 540, y); g.fillStyle = c; g.fillText(s, 540, y); g.restore(); }; T('ФАЛЬШИВАЯ', 320, 122, '#ffffff'); T('НОТА', 480, 220, '#ffd23e'); T('КТО ЗА ДВЕРЬЮ?', 1500, 104, '#ffffff'); box(g, 390, 1596, 300, 84, '#c8283a', 42, INK, 6); text(g, 'ЧАСТЬ 2', 540, 1641, 52, '#fff');
};
