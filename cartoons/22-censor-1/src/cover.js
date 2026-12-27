// Обложка: Коля в ужасе, за спиной Граф, на письме обведён его адрес. Всё важное между y=240 и y=1680: так сетка профиля (3:4) ничего не срежет.
import { H, W, at, box, glow, lg } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { grip } from '../../warm/src/body.js';
import { rim } from '../../warm/src/light.js';
import { graf, kolya } from './people.js';
import { hw, sheet } from './paper.js';
import { corridor } from './set.js';
const big = (g, s, x, y, z, c) => { g.font = `900 ${z}px MB`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#160a18'; g.lineWidth = z * .26; g.strokeText(s, x, y + z * .05); g.fillStyle = c; g.fillText(s, x, y); };
export default g => {
  corridor(g, 18); g.fillStyle = lg(g, 0, 0, 0, H, '#1a1440aa', '#3a0e2499'); g.fillRect(0, 0, W, H); glow(g, 830, 800, 720, '#5a8aff', .4); glow(g, 150, 1200, 900, '#ff4a2a', .45);
  rim(g, q => at(q, 800, 930, () => { graf(q, { dir: -1, look: [-.75, .15], smile: .9, rage: .35 }); q.globalCompositeOperation = 'source-atop'; q.fillStyle = '#161a5c88'; q.fillRect(-900, -900, 2600, 2600); q.globalCompositeOperation = 'source-over'; }, .03, 1.42), { rim: '#9ac0ff', dx: 9 });
  rim(g, q => at(q, 360, 960, () => kolya(q, { dir: 1, fear: 1, look: [.55, -.05], sweat: 1, mouth: .45 }), -.05, 1.62), { rim: '#ffb070', dx: -9 });
  rim(g, q => at(q, 570, 1425, () => { sheet(q, 900, 420); hw(q, 'Садовая, 3', 40, -4, 150, '#28346e', 'center'); q.strokeStyle = '#e01c30'; q.lineWidth = 20; q.lineCap = 'round'; q.beginPath(); q.ellipse(40, 0, 376, 116, -.03, -1.2, 5.35); q.stroke(); at(q, -462, 110, () => grip(q, SKIN.warm), 0, 1.1); }, -.05));
  big(g, 'ЗЕК НАПИСАЛ', 540, 330, 112, '#ffffff'); big(g, 'МОЙ АДРЕС', 540, 478, 142, '#ffe14a');
  at(g, 810, 1606, () => { box(g, -220, -58, 440, 116, '#e8303a', 58, INK, 8); g.font = '900 72px MB'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('СЕРИЯ 1', 0, 5); });
};
