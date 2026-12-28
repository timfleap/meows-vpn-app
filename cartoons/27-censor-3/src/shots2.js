// Чашка, осколки, «кто такой Серёжа», правда, шёпот про первые буквы.
import { box, el, lg, line, out, path, text } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { arm, fist, grip, palm } from '../../warm/src/body.js';
import { CLOTH } from '../../warm/src/wear.js';
import { MU, OL, kolya, vera } from '../../22-censor-1/src/people.js';
import { night, snow } from '../../22-censor-1/src/set.js';
import { cup, shadow, win } from '../../22-censor-1/src/home.js';
import two, { portrait } from '../../23-censor-2/src/shots2.js';
import { FA, H, OLD, W, at, clamp, ease, face, glow, inside, jolt, lerp, push, red, rim, warm } from './base.js';
import { cloth, shards, tamara } from './tamara.js';
import { holdCup } from './shots1.js';
const NO = () => 0;
const splash = (g, x, y, u) => { for (let i = 0; i < 16; i++) { const a = -2.6 + i * .3, d = u * (520 + (i * 137) % 420), r = 26 - i % 5 * 4; el(g, x + Math.cos(a) * d, y + Math.sin(a) * d + u * u * 700, r, r * 1.3, i % 3 ? '#a8562c' : '#e8a060', a, INK, 5); } };
const frame = (g, x, y, s, o) => at(g, x, y, () => { box(g, -300, -370, 600, 740, lg(g, -300, -370, 300, 370, '#a8623c', '#5c3028'), 6, INK, 9); portrait(g, 520, 660, o); path(g, 'M300 170 L100 370 H210 L300 280 Z', '#17121a', INK, 5); }, 0, s); // чёрная лента на рамке
export default {
  takes(g, { t, T }) { const k = ease(t, .1, 1.4); g.save(); push(g, 1.02 + t * .06, 480, 1000); inside(g, T, 12); rim(g, q => { at(q, 640, 800, () => vera(q, { dir: -1, look: [-.1, lerp(.7, .3, k)], smile: .7 }), .03 * k, 1.4); }); cloth(g, 1520); rim(g, q => holdCup(q, lerp(330, 520, k), lerp(1440, 1070, k), T, MU, FA, [1150, 1500], 1.35)); g.restore(); red(g, .3 * k, 400, 1200); },
  knock(g, { t, T }) { // удар: чашка летит, чай веером
    const k = out(t, 0, .16), u = clamp((t - .07) / .9); g.save(); g.translate(jolt(t - .07, 26, .45), 0); push(g, 1.1 - k * .06); inside(g, T, 13); rim(g, q => at(q, 690, 830, () => vera(q, { dir: -1, look: [-.4, .2], fear: k, mouth: .5 * k }), .06 * k, 1.35)); if (u > 0) splash(g, 480, 1000, u); at(g, lerp(500, 60, u), 1010 - Math.sin(u * 2.6) * 420 + u * 300, () => cup(g, T), -u * 5, 1.4); rim(g, q => { const x = lerp(-420, 420, k); arm(q, [x - 700, 1650], [x - 420, 1330], [x - 90, 1080], 200, OL); at(q, x, 1030, () => palm(q, SKIN.warm), .7, 1.25); }); g.restore(); if (t < .13 && t > .05) { g.fillStyle = '#fff8'; g.fillRect(0, 0, W, H); }
  },
  crash(g, { t, T }) { g.save(); g.translate(jolt(t, 20), jolt(t + .1, 12)); push(g, 1.1 + t * .05, 540, 1000); box(g, -200, -200, W + 400, H + 400, lg(g, 0, 0, 0, H, '#7a4a38', '#a8684a', '#5a3230')); for (let i = -1; i < 9; i++) line(g, [[540 + (i - 3.5) * 120, -200], [540 + (i - 3.5) * 330, 2100]], '#3a1c1c', 8); at(g, 540, 900, () => shards(g, t), 0, 1.4); g.restore(); warm(g, T, { x: 800, y: 210, amb: '#8878a0' }); },
  what(g, { t, T, m }) { face(g, T, t, q => vera(q, { dir: -1, look: [-.15, 0], fear: 1, mouth: m('v') }), { s: 1.85, y: 870, x: 530 + jolt(t, 8, .3) }); },
  simple(g, { t, T, m }) { g.save(); push(g, 1 + t * .03); inside(g, T, 11); rim(g, q => at(q, 480, 820, () => tamara(q, { dir: 1, look: [.15, .1], sad: .8, smile: .2, mouth: m('t') * .7 }), 0, 1.45)); cloth(g, 1560); rim(g, q => holdCup(q, 780, 1350, T, CLOTH.coat, OLD, [1080, 1700], 1.2)); g.restore(); },
  mint(g, { t, T }) { // лист мяты в чашке
    g.save(); push(g, 1.05 + t * .1, 540, 850); inside(g, T, 20); cloth(g, 300); at(g, 540, 880, () => { el(g, 0, 60, 480, 330, '#f4ece8', 0, INK, 8); el(g, 0, 0, 390, 290, '#fff', 0, INK, 8); el(g, 0, 14, 350, 250, lg(g, -300, -200, 300, 240, '#d8843c', '#a8562c', '#5e2a1c'), 0, INK, 6); for (let i = 0; i < 3; i++) el(g, 0, 14, 90 + ((t * 110 + i * 90) % 260), 60 + ((t * 80 + i * 64) % 186), null, 0, '#ffd8a055', 6); for (const r of [-.5, .5]) at(g, r * 70, 10 + Math.sin(t * 3) * 8, () => { path(g, 'M0 0 C-70 -50 -60 -150 0 -200 C60 -150 70 -50 0 0 Z', '#5ab06a', INK, 7); line(g, [[0, -14], [0, -170]], '#2a6a3c', 6); for (const y of [-60, -100, -138]) for (const s of [-1, 1]) line(g, [[0, y], [s * 32, y - 20]], '#2a6a3c', 5); }, r + t * .12); }); g.restore();
  },
  loved(g, { t, T }) { g.save(); push(g, 1 + t * .07); inside(g, T, 12); frame(g, 540, 800, 1.2, { smile: 1 }); g.restore(); glow(g, 540, 700, 700, '#ffe0a0', .25); },
  who(g, { t, T, m }) { face(g, T, t, q => vera(q, { dir: 1, look: [.25, lerp(-.2, 0, ease(t, .4, .9))], sad: .6, fear: .3, mouth: m('v') }), { s: 1.6, y: 840, x: 560 }); },
  son(g, { t, T, m }) { face(g, T, t, q => tamara(q, { dir: -1, look: [-.1, .35], sad: 1, mouth: m('t') * .6 }), { s: 1.45, y: 760, x: 620, blur: 12 }); rim(g, q => at(q, 340, 1270, () => { frame(q, 0, 0, .62, { smile: 1 }); at(q, 190, 60, () => grip(q, OLD), 0, 1.05); }, -.07)); },
  wrote(g, { t, T }) { two.boy(g, { t, T, m: NO }); },
  missed(g, { t, T }) { two.seal2(g, { t, T, mine: .45 }); },
  why(g, { t, T, m }) { face(g, T, t, q => vera(q, { dir: 1, look: [.2, 0], sad: 1, fear: .4, mouth: m('v') }), { s: 1.9, y: 880, z: .05 }); },
  ask(g, { t, T, m }) { face(g, T, t, q => tamara(q, { dir: 1, look: [lerp(-.6, .05, ease(t, .7, 1.1)), 0], sad: .4, mouth: m('t') * .7 }), { s: 2.15, y: 900, z: .06, amb: '#6a5a8c' }); red(g, .14); },
  looks(g, { t, T }) { face(g, T, t, q => vera(q, { dir: -1, look: [lerp(-.7, 0, ease(t, .1, .4)), 0], sad: .8, fear: .5, blink: t > .95 && t < 1.06 }), { s: 2.15, y: 890, z: .07, amb: '#7a6a98' }); },
  told(g, { t, T }) { // снаружи: трое за стеклом, слов не слышно
    g.save(); push(g, 1.12 - t * .05, 540, 900); box(g, -200, -200, W + 400, H + 400, lg(g, 0, 0, 0, H, '#46527e', '#2c3460', '#1c2246')); for (let i = -1; i < 17; i++) line(g, [[-200, i * 128], [1300, i * 128]], '#10163688', 9); win(g, 130, 380, 820, 860, 1, (x, y, w) => { const S = shadow(g, .42); S(x - 250, y + 6, w); S(x + 250, y + 6, w); shadow(g, .47)(x + 20, y + 6, w); }); box(g, 80, 1260, 920, 60, '#f0f4ff', 12, INK, 7); g.restore(); snow(g, t, 120, .95); night(g, T, 540, 800, { r: 1000, c: '#a87a4a', k: .35, tint: .2 });
  },
  hands(g, { t, T }) { // она убирает руку
    const k = ease(t, .35, 1.1); g.save(); push(g, 1.05 + t * .03, 540, 1100); inside(g, T, 18); cloth(g, 760); rim(g, q => { arm(q, [-300, 1500], [-60, 1290], [250, 1150], 175, OL); at(q, 360, 1120, () => palm(q, SKIN.warm), 1.35, 1.1); }); rim(g, q => { const x = lerp(560, 960, k); arm(q, [1500, 1400], [x + 420, 1200], [x + 130, 1090], 150, MU); at(q, x + 20, 1060, () => grip(q, FA), .06, 1); }); g.restore();
  },
  first(g, { t, T }) { face(g, T, t, q => kolya(q, { dir: 1, look: [.2, .55], sad: 1, blink: t > .8, mouth: 0 }), { s: 1.95, y: 890 + ease(t, .3, 1.2) * 30, amb: '#6e6296' }); },
  cry(g, { t, T }) { g.save(); push(g, 1 + t * .05); inside(g, T, 14, { amb: '#6a5080' }); rim(g, q => at(q, 540, 700, () => tamara(q, { dir: -1, look: [0, .3], rage: .5, sad: .3 }), 0, 1.6)); cloth(g, 1520); rim(g, q => { arm(q, [1100, 1300], [1010, 1500], [830, 1560], 170, CLOTH.coat); at(q, 760, 1540, () => fist(q, OLD), 0, 1.05); }); g.restore(); red(g, .26, 540, 1500); },
  lean(g, { t, T }) { const k = ease(t, .1, 1.3); g.save(); push(g, 1.02 + t * .04); inside(g, T, 13, { amb: '#6a5a90' }); rim(g, q => at(q, 850, 880, () => kolya(q, { dir: -1, look: [-.2, 0], fear: .7, sad: .6, sweat: .5 }), 0, 1.22)); rim(g, q => at(q, lerp(170, 330, k), lerp(840, 900, k), () => tamara(q, { dir: 1, look: [.4, 0], sad: .3 }), lerp(0, .1, k), 1.3)); g.restore(); },
  letters(g, { t, T, m }) { face(g, T, t, q => tamara(q, { dir: 1, look: [.05, 0], fear: .25, mouth: m('t') * .45 }), { s: 2.15, y: 890, z: .07, amb: '#54487e', rm: { rim: '#ffb060' } }); },
};
