// Обложка: Коля в ужасе, за спиной его дочь, на её плече чужая рука. Всё важное между y=240 и y=1680 (сетка профиля 3:4).
import { H, W, at, box, glow, lg } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { arm, grip } from '../../warm/src/body.js';
import { rim } from '../../warm/src/light.js';
import { CLOTH } from '../../warm/src/wear.js';
import { PALE, guest, kolya, vera } from '../../22-censor-1/src/people.js';
import { envelope, mark } from '../../22-censor-1/src/paper.js';
import { kitchen } from '../../22-censor-1/src/home.js';
const big = (g, s, x, y, z, c) => { g.font = `900 ${z}px MB`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#160a18'; g.lineWidth = z * .26; g.strokeText(s, x, y + z * .05); g.fillStyle = c; g.fillText(s, x, y); };
export default g => {
  kitchen(g, { open: 1, blur: 16, lit: 1 }); g.fillStyle = lg(g, 0, 0, 0, H, '#141040cc', '#3a0e24aa'); g.fillRect(0, 0, W, H); glow(g, 850, 800, 700, '#5a8aff', .4); glow(g, 150, 1200, 900, '#ff4a2a', .4);
  rim(g, q => at(q, 930, 850, () => { guest(q); q.globalCompositeOperation = 'source-atop'; q.fillStyle = '#0c0e3ab0'; q.fillRect(-900, -900, 2600, 2600); q.globalCompositeOperation = 'source-over'; }, 0, 1.25), { rim: '#9ac0ff', dx: 9 });
  rim(g, q => { at(q, 745, 1010, () => vera(q, { dir: -1, look: [-.1, 0], smile: 1 }), .02, 1.02); arm(q, [1180, 1500], [1130, 1340], [985, 1290], 120, CLOTH.coat); at(q, 945, 1290, () => grip(q, PALE), -.3, .95); }, { rim: '#ffd9a0' });
  rim(g, q => at(q, 300, 990, () => kolya(q, { dir: 1, fear: 1, look: [.5, 0], sweat: 1, mouth: .5 }), -.05, 1.5), { rim: '#ffb070', dx: -9 });
  rim(g, q => at(q, 570, 1500, () => { envelope(q, { to: 'маме', from: 'Серёжи', w: 860, h: 540, tone: ['#f4e6c4', '#dcc698', '#b09468'] }); at(q, 30, 180, () => mark(q, 'НЕ ПРОПУЩЕНО', '#e01c30', 1), -.08, 1.02); at(q, -440, 150, () => grip(q, SKIN.warm), 0, 1.05); }, -.05));
  big(g, 'ОНА ПРИШЛА', 540, 330, 120, '#ffffff'); big(g, 'ЗА ДОЧЕРЬЮ', 540, 478, 128, '#ffe14a');
  at(g, 840, 622, () => { box(g, -220, -58, 440, 116, '#e8303a', 58, INK, 8); g.font = '900 72px MB'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('СЕРИЯ 2', 0, 5); });
};
