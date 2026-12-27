// Обложка: испуганное лицо, письмо с горящими буквами и вопрос. Разгадку не выдаёт.
import { at, box, glow, text } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { grip } from '../../warm/src/body.js';
import { rim } from '../../warm/src/light.js';
import { kolya } from './people.js';
import { covered, near } from './shots2.js';
import { L1 } from './letters.js';
export default g => {
  near(g, 1, q => kolya(q, { dir: 1, fear: 1, look: [-.2, .35], sweat: 1, mouth: .15 }), { x: 640, y: 860, s: 1.95, amb: '#8a80b4' }); glow(g, 60, 1300, 900, '#ff5a3a', .3);
  rim(g, q => at(q, 400, 1640, () => { covered(q, L1, 1, 8); at(q, 390, -60, () => grip(q, SKIN.warm), -.2, 1.3); }, -.09, .82));
  at(g, 540, 250, () => { box(g, -500, -160, 1000, 330, '#e8303a', 30, INK, 10); text(g, 'В ПИСЬМЕ ЗЕКА', 0, -72, 98, '#fff'); text(g, 'МОЙ АДРЕС', 0, 72, 132, '#ffe14a'); }, -.03);
  at(g, 800, 1690, () => { box(g, -230, -62, 460, 124, '#ffd23e', 62, INK, 8); text(g, 'СЕРИЯ 1', 0, 5, 82, '#3a1420'); }, .03);
};
