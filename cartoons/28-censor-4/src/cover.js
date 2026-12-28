// Обложка финала: Коля за решёткой с одним листом, за спиной начальник. Важное между y=240 и y=1680.
import { H, W, at, box, glow, lg } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { rim } from '../../warm/src/light.js';
import { grip } from '../../warm/src/body.js';
import { boss } from '../../22-censor-1/src/people.js';
import { hw, sheet } from '../../22-censor-1/src/paper.js';
import { cell } from '../../23-censor-2/src/place.js';
import { bars, con } from './props.js';
const big = (g, s, x, y, z, c) => { g.font = `900 ${z}px MB`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#160a18'; g.lineWidth = z * .26; g.strokeText(s, x, y + z * .05); g.fillStyle = c; g.fillText(s, x, y); };
export default g => {
  cell(g, 14); g.fillStyle = lg(g, 0, 0, 0, H, '#0e1040dd', '#3a0e24aa'); g.fillRect(0, 0, W, H); glow(g, 860, 700, 700, '#ff4a2a', .45); glow(g, 200, 1100, 800, '#6a90ff', .3);
  g.save(); g.globalAlpha = .9; bars(g); g.restore();
  rim(g, q => at(q, 790, 900, () => boss(q, { dir: -1, look: [-.3, .1], smile: 1 }), 0, 1.08), { rim: '#ff8a5a', dx: 8 });
  rim(g, q => at(q, 350, 1005, () => con(q, { dir: 1, fear: 1, look: [.05, 0], sweat: 1, mouth: .3 }), -.03, 1.35), { rim: '#cfe0ff', dx: -9 });
  rim(g, q => at(q, 480, 1470, () => { sheet(q, 700, 330); hw(q, 'Вера, помоги!', -262, -10, 96, '#a01830'); at(q, 350, 40, () => grip(q, SKIN.warm), 0, 1.15); at(q, -350, 40, () => grip(q, SKIN.warm), 0, -1.15, 1.15); }, -.05), { rim: '#fff' });
  big(g, 'ОДНО ПИСЬМО', 540, 330, 108, '#ffffff'); big(g, 'ЧТОБЫ ВЫЖИТЬ', 540, 470, 98, '#ffe14a'); at(g, 230, 610, () => { box(g, -180, -54, 360, 108, '#e8303a', 54, INK, 8); g.font = '900 66px MB'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ФИНАЛ', 0, 5); });
};
