// Мужик в полный рост. Начало — между ступнями, рост ~900. pose: step — фаза шага, hands — кисти [[x,y],[x,y]], bare — без правого тапка.
import { at, el, lg, line, path } from '../../04-zero-gravity/src/kit.js';
import { INK } from '../../warm/src/head.js';
import { arm, cap } from '../../warm/src/body.js';
import { S, man } from '../../20-tv-fight/src/people.js';
import { slipper } from '../../20-tv-fight/src/props.js';
const PANT = ['#c4c2ba', '#8f8e8a', '#64646a', '#3c3d46'];
export const foot = g => { path(g, 'M52 -34 C10 -44 -60 -22 -100 6 C-112 28 -90 38 -50 34 L44 40 C72 34 76 -16 52 -34 Z', lg(g, 0, -40, 0, 40, S[0], S[1], S[2]), INK, 5.5); for (let i = 0; i < 4; i++) line(g, [[-94 + i * 15, 8 - i * 4], [-88 + i * 15, 22 - i * 3]], INK, 3.5); };
const hand = (g, x, y, up) => { for (let i = -2; i < 3; i++) cap(g, [x, y], [x + i * 17, y + up * (44 - Math.abs(i) * 7)], 15, S, { ink: 4 }); el(g, x, y, 27, 27, S[1], 0, INK, 5); };
export function full(g, { step = 0, hands = [[-250, -640], [250, -640]], up = -1, bare = true, legs = 1, ...o } = {}) {
  const k = Math.sin(step), leg = (x, q, b) => { const X = x + q * 62 * legs, Y = -Math.max(0, q) * 34 * legs; cap(g, [x, -400], [x + q * 34 - 12, -212 + Y * .5], 104, PANT); cap(g, [x + q * 34 - 12, -212 + Y * .5], [X, -64 + Y], 90, PANT); at(g, X - 10, -20 + Y, () => b ? foot(g) : slipper(g), 0, b ? .82 : .7); };
  leg(48, k, false); leg(-48, -k, bare); path(g, 'M-128 -520 L128 -520 L116 -390 C60 -340 -60 -340 -116 -390 Z', lg(g, -120, 0, 120, 0, PANT[0], PANT[1], PANT[2]), INK, 6);
  const [L, R] = hands; arm(g, [128, -720], [(128 + R[0]) / 2 + 40, (-720 + R[1]) / 2 + 40], R, 58, S); hand(g, R[0], R[1], up);
  g.save(); g.beginPath(); g.rect(-400, -1500, 800, 1010); g.clip(); at(g, 0, -900, () => man(g, { fear: 1, sweat: 1, ...o }), 0, .47); g.restore(); line(g, [[-118, -492], [118, -492]], INK, 7);
  arm(g, [-128, -720], [(-128 + L[0]) / 2 - 40, (-720 + L[1]) / 2 + 40], L, 58, S); hand(g, L[0], L[1], up);
}
