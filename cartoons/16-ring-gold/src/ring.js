// Кольцо крупно на светлом прилавке и полка с портретом Зои.
import { W, H, at, el, glow, lerp, lg, line, path, rng, box } from '../../04-zero-gravity/src/kit.js';
import { beam, lit } from '../../06-last-call/src/atmo.js';
import { gold } from '../../15-ring-night/src/ring.js';
import { portrait } from './cast.js';
import { INK, SKIN } from './face.js';
import { behind } from './shop.js';
const finger = (g, p, w, S) => { line(g, p, INK, w + 9); line(g, p, S[1], w); line(g, p.map(q => [q[0] - w * .16, q[1] - w * .06]), S[0], w * .5); };
export function slide(g, t, k) { // k 0..1 — путь кольца к нам
  g.fillStyle = lg(g, 0, 0, 0, H, '#c87c44', '#eba963', '#d08a4c'); g.fillRect(-200, -200, W + 400, H + 400); for (let i = -4; i < 6; i++) { line(g, [[540 + i * 150, -200], [540 + i * 330, H + 200]], '#8a4c2a', 8); line(g, [[554 + i * 150, -200], [546 + i * 330, H + 200]], '#ffd09a66', 6); } const r = rng(3); for (let i = 0; i < 40; i++) { const y = r() * H, x = r() * W; line(g, [[x, y], [x + (x - 540) * .06, y + 70 + r() * 120]], '#a8623a77', 2 + r() * 4); }
  beam(g, [-100, 100, 900, 1900, 260, 420], '#fff0c0', .6); const y = lerp(560, 1010, k), X = 540 + Math.sin(t * 60) * 2 * (k < 1), S = SKIN.pale; el(g, X + 30, y + 58, 190, 92, '#6a321a66'); gold(g, X, y, 1.12); glow(g, X, y, 330, '#ffe08a', .35);
  lit(g, c => at(c, X + 6, y - 74, () => { path(c, 'M-170 -620 L250 -640 L300 -1500 L-160 -1500 Z', lg(c, -170, 0, 280, 0, '#8a7262', '#4a3a36'), INK, 6); finger(c, [[-110, -430], [-196, -310], [-176, -200]], 64, S); for (const [x, l] of [[164, 90], [92, 120]]) { finger(c, [[x, -330], [x + 14, -330 + l], [x - 4, -290 + l]], 62, S); el(c, x - 2, -272 + l, 17, 12, '#fff0e0', 0, INK, 2.5); } finger(c, [[6, -320], [-2, -150], [-10, -6]], 70, S); path(c, 'M-128 -610 C-170 -480 -170 -370 -112 -290 C-40 -240 130 -240 186 -300 C226 -400 214 -510 196 -620 Z', lg(c, -160, -500, 220, -300, S[0], S[1], S[2]), INK, 6); path(c, 'M-184 -596 L262 -618 L254 -700 L-176 -674 Z', '#a08672', INK, 6); for (const x of [-50, 34, 112]) path(c, `M${x} -300 q24 -20 48 0`, null, S[2], 4); el(c, -12, 6, 22, 25, '#fff0e0', 0, INK, 3); for (const q of [-168, -156]) line(c, [[-30, q], [22, q + 3]], S[2], 4); }, 0, 1.02), { rim: '#fff0c0', dx: -7, dy: -4, a: .6 });
}
export function memory(g, t) { // портрет на полке: чёрная лента, сухие цветы, солнце
  g.save(); g.translate(0, -330); behind(g, t); g.restore(); box(g, -200, 1330, 1500, 60, '#c98246', 6, INK, 7); g.fillStyle = lg(g, 0, 1392, 0, 1600, '#3a201455', '#3a201400'); g.fillRect(-200, 1392, 1500, 220);
  at(g, 905, 1330, () => { for (let i = 0; i < 7; i++) { const a = -.5 + i * .16, x = Math.sin(a) * 330, y = -Math.cos(a) * 330 - 80; path(g, `M0 -110 Q${x * .3} ${y * .6} ${x} ${y}`, null, '#6a8a4a', 7); for (let k = 0; k < 6; k++) el(g, x + Math.cos(k * 1.05) * 24, y + Math.sin(k * 1.05) * 24, 18, 15, i % 2 ? '#fff6e6' : '#ffe0c0', k, INK, 2.5); el(g, x, y, 14, 14, '#f0b43c', 0, INK, 2.5); } path(g, 'M-34 -170 L34 -170 C26 -120 66 -100 62 -46 C58 0 -58 0 -62 -46 C-66 -100 -26 -120 -34 -170 Z', '#4fa0b0', INK, 6); });
  portrait(g, 470, 960, 1.12, t, -.03); beam(g, [1150, 100, 100, 1800, 160, 420], '#fff0c0', .55);
}
