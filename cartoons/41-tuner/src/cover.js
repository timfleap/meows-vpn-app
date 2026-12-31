// Обложка: девочка за роялем, за спиной улыбающийся хозяин, на плитках «БЕДА».
import { at, box, glow, line, push, red, rim, text, warm } from './kit.js';
import { INK, host, liza } from './people.js';
import { lacquer } from './grand.js';
import { hall } from './room.js';
import { tiles } from './notes.js';
import { air } from '../../warm/src/light.js';
export default g => {
  hall(7)(g); warm(g, 1, { x: 200, y: 260, amb: '#6a689c', c: '#ffd8a0' });
  rim(g, q => at(q, 770, 960, () => { host(q, { dir: -1, look: [-.05, .1], smile: 1 }); q.globalCompositeOperation = 'source-atop'; box(q, -500, -500, 1000, 1700, '#0c0a24a8'); q.globalCompositeOperation = 'source-over'; }, 0, 1.55), { rim: '#ff7a5a', a: 1 }); red(g, .28, 1040, 800);
  rim(g, q => at(q, 380, 1120, () => liza(q, { dir: 1, look: [0, 0], fear: .8, sad: .9 }), 0, 1.6)); lacquer(g, 1560, { frame: 0 }); tiles(g, ['Б', 'Е', 'Д', 'А'], { y: 1500, z: 196, gap: 22 }); air(g, 2, 60);
  const T = (s, y, z, c) => { g.save(); g.font = `900 ${z}px MB`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#120a14'; g.lineWidth = 30; g.strokeText(s, 540, y); g.fillStyle = c; g.fillText(s, 540, y); g.restore(); }; T('ФАЛЬШИВАЯ', 320, 122, '#ffffff'); T('НОТА', 480, 220, '#ffd23e'); box(g, 390, 1640, 300, 84, '#c8283a', 42, INK, 6); text(g, 'ЧАСТЬ 1', 540, 1685, 52, '#fff');
};
