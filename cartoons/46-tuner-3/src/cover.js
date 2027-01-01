// Обложка: дед и хозяин смотрят друг на друга через натянутую струну, оба уверяют, что говорят правду.
import { box, glow, lg, red, text } from '../../41-tuner/src/kit.js';
import { INK } from '../../41-tuner/src/people.js';
import { air } from '../../warm/src/light.js';
import { split } from './shots1.js';
export default g => {
  split(g, 1, 1, { s: 1.72, y: 960, d: { smile: 1, look: [.25, 0] }, h: { smile: 0, rage: .5, look: [-.3, 0] }, z: .02 }); red(g, .2, 1000, 1100); glow(g, 540, 960, 620, '#ffc860', .35); box(g, 0, 1240, 1080, 680, lg(g, 0, 1240, 0, 1440, '#120a1400', '#120a14c8')); box(g, 0, 0, 1080, 700, lg(g, 0, 300, 0, 700, '#120a1490', '#120a1400')); air(g, 2, 60);
  const T = (s, y, z, c) => { g.save(); g.font = `900 ${z}px MB`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#120a14'; g.lineWidth = 30; g.strokeText(s, 540, y); g.fillStyle = c; g.fillText(s, 540, y); g.restore(); }; T('ФАЛЬШИВАЯ', 320, 122, '#ffffff'); T('НОТА', 480, 220, '#ffd23e'); T('КТО ИЗ НИХ ВРЁТ?', 1480, 92, '#ffffff'); box(g, 390, 1576, 300, 84, '#c8283a', 42, INK, 6); text(g, 'ЧАСТЬ 3', 540, 1621, 52, '#fff');
};
