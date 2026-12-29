// Обложка: Лейла под фатой, за плечом тёмный Эмир, траурная табличка.
import { box, lg, text } from '../../04-zero-gravity/src/kit.js';
import { hallBack } from '../../29-veil/src/hall.js';
import { layer } from '../../29-veil/src/gl.js';
import { logo } from './shots4.js';
import { H, MOON, W, at, bride, dark, emir, glow, rim, warm } from './base.js';
export default g => {
  hallBack(g, 12); dark(g, .6, '#120e38'); glow(g, 540, 700, 800, '#ffb050', .35); const em = layer('emc', x => { rim(x, q => at(q, 800, 560, () => emir(q, { dir: -1, look: [-.3, .1], rage: .5 }), 0, 1.45), MOON); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#0a0a2866'; x.fillRect(0, 0, W, H); }); g.drawImage(em, 0, 0); rim(g, q => at(q, 420, 800, () => bride(q, { T: .4, veilK: 1, look: [0, 0], fear: 1, sad: 1 }), -.02, 1.75), { rim: '#ffd890', dx: -8 }); warm(g, 0, { x: 120, y: 300, amb: '#a894b4', c: '#ffc070', a: .5 });
  g.fillStyle = lg(g, 0, 0, 0, H, '#0a081a00', '#0a081a00', '#0a081acc', '#0a081a'); g.fillRect(0, 0, W, H); at(g, 540, 1330, () => logo(g, 1.12)); at(g, 540, 1530, () => { box(g, -440, -62, 880, 124, '#c8202e', 62); text(g, 'НЕ ПОДНИМАЙ ЕЁ', 0, 4, 78, '#fff'); }, -.02); text(g, '1 СЕРИЯ', 540, 1670, 76, '#ffd23e');
};
