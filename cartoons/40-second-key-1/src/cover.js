// Обложка: Тихон, ключ с двумя засечками и крючок. Лица и текст между y = 240 и 1680.
import { at, box, el, fore, glow, lg, out, push, red, rim, text, warm } from './kit.js';
import { INK, german, tihon } from './people.js';
import { BRASS, key, pinch } from './keys.js';
import { SKIN } from '../../warm/src/head.js';
import { field, glints } from './wall.js';
import { air } from '../../warm/src/light.js';
export default g => {
  field(g, { s: .8, blur: 6, name: 'cov' }); glints(g, 3.2, 40); warm(g, 1, { x: 200, y: 300, amb: '#7a6a94', c: '#ffd070' });
  rim(g, q => { at(q, 810, 985, () => { german(q, { dir: -1, smile: .6 }); q.globalCompositeOperation = 'source-atop'; box(q, -500, -500, 1000, 1600, '#0c0a24b0'); q.globalCompositeOperation = 'source-over'; }, 0, 1.3); }, { rim: '#ff7a5a', a: 1 });
  rim(g, q => at(q, 390, 1075, () => tihon(q, { dir: 1, look: [.15, 0], fear: .8, sad: .4, sweat: .6 }), 0, 1.65)); red(g, .2, 1000, 700);
  rim(g, q => at(q, 760, 1500, () => pinch(q, SKIN.warm, () => at(q, 0, 0, () => key(q, { c: BRASS, n: 2 }), -.12, -1.2, 1.2)), -.1, 1.15)); glow(g, 520, 1450, 260, '#ffd070', .35); air(g, 2, 60);
  const T = (s, y, z, c) => { g.save(); g.font = `900 ${z}px MB`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#120a14'; g.lineWidth = 30; g.strokeText(s, 540, y); g.fillStyle = c; g.fillText(s, 540, y); g.restore(); }; T('ВТОРОЙ', 330, 172, '#ffffff'); T('КЛЮЧ', 500, 230, '#ffd23e'); box(g, 390, 1625, 300, 84, '#c8283a', 42, INK, 6); text(g, 'ЧАСТЬ 1', 540, 1670, 52, '#fff');
};
