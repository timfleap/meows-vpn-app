// Планы 8–12: двор в телефоне, прошлое, дыра в небе, башня.
import { W, H, at, box, cam, clamp, ease, el, glow, lerp, lg, light, line, out, rng, text } from '../../04-zero-gravity/src/kit.js';
import { bracket, stamp, tag } from '../../04-zero-gravity/src/hud.js';
import { GY, droste, side, soft, top } from './yard.js';
import { shaft, tower, worm } from './deep.js';
import { VAL, phone, tablet, val } from './cast.js';
import { face } from './shots-1.js';
export const peep = (g, t, p = {}) => val(g, { x: 250, y: -246, s: .95, wide: 1, look: [0, -1], mouth: 'o', head: [0, -6, .06], hl: [-96, -4], hr: [96, -4], ...p });
export default {
  screen: { flash: ({ t }) => Math.exp(-t * 5), shake: ({ at: A }) => A(2), draw(g, { t, at: A, d }) {
    if (t > A(2) - .05) { const u = t - A(2); g.save(); cam(g, 540, 700, 1.05 + u * .12, 0, 760); face(g, t, { wide: 1, brow: 1, mouth: u > .45 ? 'yell' : 'o', look: [0, .6], hl: [-110, 0], hr: [110, 0] }, { k: .3, amb: '#8b86b8', l: [{ x: 540, y: 1250, r: 800, c: '#70a070' }] }); g.restore(); return; }
    const k = ease(t, A(1) - .1, A(1) + .9); g.fillStyle = '#5a9a50'; g.fillRect(0, 0, W, H); g.save(); cam(g, 0, 300, 1.6, .1, 800); soft(g, c => top(c, t, { man: 0 })); g.restore(); g.fillStyle = '#0b10208c'; g.fillRect(0, 0, W, H); at(g, 540, 820 + Math.sin(t * 2) * 6, () => tablet(g, () => { g.save(); at(g, 0, lerp(0, -330, k), () => top(g, t, { tab: 1, rope: 1 }), lerp(.25, 0, ease(t, 0, A(1))), lerp(.42, 1.9, k)); g.restore(); }, t), Math.sin(t * 1.3) * .015, lerp(.95, 1.14, k));
  }, over(g, { t, at: A, word }) { if (t < A(2) - .05) { tag(g, 'ВИД СВЕРХУ', 540, 262, t - word(0, 4), 'y', 52); bracket(g, 540, 948, 330, 330, t - word(1, 4), 'r'); } } },
  wave: { whip: 'h', draw(g, { t, at: A, word }) {
    const w = t > word(1, 3); g.save(); g.beginPath(); g.rect(0, 0, W, 780); g.clip(); g.save(); cam(g, 560, 860, 1.12, 0, 520); side(g, t, { k: .3 }); val(g, { x: 540, y: Y(), wide: .5, look: [-.2, .9], mouth: 'smile', hl: [-70, -40], hr: [150 + Math.sin(t * 11) * 34, -290], br: 1 }); g.restore(); g.restore(); g.save(); g.beginPath(); g.rect(0, 792, W, 1200); g.clip(); g.save(); cam(g, 0, 190, 2, 0, 1080); top(g, t, { rope: 1, tab: !w, wave: w }); g.restore(); g.fillStyle = '#0a1a3a33'; g.fillRect(0, 0, W, H); g.restore(); box(g, 0, 778, W, 16, '#fff');
  }, over(g, { t, at: A, word }) { tag(g, 'Я', 130, 700, 9, 'g', 54); tag(g, 'ОН', 130, 880, 9, 'b', 54); const k = clamp((t - A(1)) / (word(1, 3) - A(1))); if (t > A(1) - .05) at(g, 900, 640, () => { el(g, 0, 0, 92, 92, '#0a0f22e6', 0, '#ffd23f', 9); line(g, [[0, 0], [Math.sin(k * 6.283) * 66, -Math.cos(k * 6.283) * 66]], '#ff4f5e', 10); line(g, [[0, 0], [28, 20]], '#fff', 11); }); tag(g, 'НА МИНУТУ ПОЗЖЕ', 730, 880, t - word(1, 3) - .2, 'r', 50); } },
  past: { whip: 'v', draw(g, { t, at: A }) {
    if (t < A(1) - .05) { droste(g, t, .1 + ease(t, 0, A(1) + .3) * 2.3); return; } const u = t - A(1), k = ease(u, .2, 1.5); g.save(); cam(g, 540, 700, 1.06 + u * .06, 0, 760); face(g, t, { wide: .4 + .6 * k, brow: .7, mouth: 'flat', look: [0, lerp(.6, -.9, k)], head: [0, 0, 0] }, { k: .3 + .4 * k, amb: k > .5 ? '#8a7fb0' : '#b5a8c8' }); g.restore(); g.fillStyle = lg(g, 0, 0, 0, 1500, `rgba(8,4,24,${.75 * k})`, 'rgba(8,4,24,0)'); g.fillRect(0, 0, W, H);
  }, over(g, { t, at: A }) { if (t < A(1) - .05) { const z = .1 + ease(t, 0, A(1) + .3) * 2.3, n = Math.floor(z + .45) + 1; tag(g, '−' + n + ' МИН', 540, 290, 9, 'b', 72); } } },
  sky: { shake: ({ word }) => word(1, 3), draw(g, { t, at: A, word, d }) {
    if (t < A(1) - .3) { const k = ease(t, .1, A(1) - .5); g.save(); cam(g, 540, lerp(1060, 640, k), 1.35, 0, 760); face(g, t, { wide: 1, brow: 1, mouth: 'flat', look: [0, lerp(.7, -1, k)], head: [0, lerp(14, -10, k), 0] }, { k: .7, amb: '#8478b0' }); g.restore(); return; }
    const h = ease(t, A(1) - .1, word(1, 3) + .25), p = ease(t, A(2) - .1, A(2) + .7); g.save(); cam(g, 540, 780, lerp(1, 1.5, p) + t * .015, Math.sin(t * .6) * .03, 780); worm(g, t, { hole: h, k: .75 }); g.restore(); if (p > 0) at(g, 540 + Math.sin(t * 2) * 30, lerp(-500, 880, p), () => phone(g, t, { beam: .8 }), Math.sin(t * 2) * .1, lerp(.5, 1.35, p));
  }, over(g, { t, at: A, word }) { tag(g, 'ЭТО ЖЕ МОЙ', 540, 1240, t - word(2, 3), 'y', 58); } },
  stack: { whip: 'v', draw(g, { t, at: A, word, d }) {
    const a = ease(t, 0, A(1) - .1), b = ease(t, A(1) - .05, word(1, 4) + .1), z = Math.exp(lerp(lerp(0, -2.25, a), .45, b)), y = lerp(lerp(.25, 3.2, a), 9.28, b); tower(g, t, y, z, { r: lerp(0, .09, a) * (1 - b), x: 250 * b, fn: i => peep(g, t + i * .3, i % 3 === 1 ? { hr: [150 + Math.sin(t * 9 + i) * 26, -280], br: 1 } : i === 9 ? { brow: 1, look: [0, 0], mouth: t > word(1, 5) ? 'teeth' : 'o', blink: t > word(1, 5) + .5 && t < word(1, 5) + .62 } : {}) });
  }, over(g, { t, word }) { tag(g, 'БЕЗ КОНЦА', 540, 290, t < word(1, 0) ? t - word(0, 3) : 0, 'y', 68); stamp(g, 'ОХ@ЕВШИЙ', 540, 330, t - word(1, 5), 'r', 104, -.06); } },
};
function Y() { return GY - 246; }
