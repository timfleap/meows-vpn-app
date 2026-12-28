// Обложка: Вера пьёт чай, Тамара за ней впервые лицом, у руки нож, Коля в ужасе. Важное между y=240 и y=1680.
import { H, W, at, box, glow, lg } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { rim } from '../../warm/src/light.js';
import { kolya, vera } from '../../22-censor-1/src/people.js';
import { cup } from '../../22-censor-1/src/home.js';
import { cloth, knife, parlor, tamara } from './tamara.js';
const big = (g, s, x, y, z, c) => { g.font = `900 ${z}px MB`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#160a18'; g.lineWidth = z * .26; g.strokeText(s, x, y + z * .05); g.fillStyle = c; g.fillText(s, x, y); };
export default g => {
  parlor(g, 14); g.fillStyle = lg(g, 0, 0, 0, H, '#141040cc', '#3a0e24aa'); g.fillRect(0, 0, W, H); glow(g, 780, 760, 700, '#ffb060', .5); glow(g, 120, 1200, 900, '#ff4a2a', .4);
  rim(g, q => at(q, 720, 860, () => tamara(q, { dir: -1, look: [0, 0], sad: 0, rage: .25 }), 0, 1.45), { rim: '#ffcf90', dx: 8 });
  rim(g, q => at(q, 265, 1010, () => kolya(q, { dir: 1, fear: 1, look: [.5, 0], sweat: 1, mouth: .5 }), -.05, 1.15), { rim: '#ffb070', dx: -9 });
  cloth(g, 1390); g.fillStyle = lg(g, 0, 1390, 0, H, '#6a3a5a66', '#1a0c2ae0'); g.fillRect(0, 1394, W, H); glow(g, 640, 1560, 520, '#ffc080', .35); at(g, 790, 1440, () => cup(g, 1), 0, 1.7); at(g, 330, 1560, () => knife(g, .5), -.1, 1.15);
  big(g, 'ТРЕТЬЯ ЧАШКА', 540, 330, 108, '#ffffff'); big(g, 'ДЛЯ МЕНЯ', 540, 474, 140, '#ffe14a'); at(g, 230, 622, () => { box(g, -190, -54, 380, 108, '#e8303a', 54, INK, 8); g.font = '900 66px MB'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('СЕРИЯ 3', 0, 5); });
};
