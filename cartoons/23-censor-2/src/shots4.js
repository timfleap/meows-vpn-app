// Записка, линейка, «ЖДИ КАК Я», чья рука на плече, окно напротив, титр.
import { at, box, clamp, ease, el, glow, lerp, lg, line, out, path, text } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { arm, grip } from '../../warm/src/body.js';
import { rim, warm } from '../../warm/src/light.js';
import { CLOTH } from '../../warm/src/wear.js';
import { MU, OL, PALE, guest, kolya, legs, vera } from '../../22-censor-1/src/people.js';
import { hw, letter, pen, ruler, sheet } from '../../22-censor-1/src/paper.js';
import { night, snow } from '../../22-censor-1/src/set.js';
import { cup, fence, house, kitchen, shadow, street, table } from '../../22-censor-1/src/home.js';
import { TONE } from '../../warm/src/head.js';
import { H, W, byCandle, candle, covered, dark, push, top } from './base.js';
import { L5 } from './letters.js';
import timing from '../out/timing.js';
const R = timing.reveal, lit = T => R.reduce((s, q) => s + clamp((T - q) / .12), 0), LOW = { amb: '#7a78b4' };
const home = (g, T, blur, o = {}) => { kitchen(g, { open: 1, blur, lit: 1, ...o }); night(g, T, 330, 520, { r: 800, c: '#6a7ac0', amb: '#343c74', k: .05, tint: .5 }); glow(g, 238, 618, 230, '#ffc860', .75); };
const facing = (g, t, T, l, z, fig, x = 330) => { g.save(); push(g, z, x, 1000); street(g); house(g, 540, 1240, 1.25, { n: 2, lit: l, fig }); fence(g, 1250); g.restore(); snow(g, t); night(g, T, x, 1000, { r: 900, c: l ? '#a87a4a' : '#2a3060', k: .3 * l, tint: .28 }); };
const two = (x, y, w) => { shadow(facing.g, .66)(x - 50, y + 10, w); shadow(facing.g, .96)(x + 40, y + 10, w); };
export default {
  dark(g, { t, T }) { g.save(); push(g, 1.02 + t * .07); home(g, T, 5, { swing: Math.sin(t * 2) * .05 }); g.restore(); rim(g, q => at(q, 890, 900, () => kolya(q, { dir: -1, look: [-.6, .1], fear: .8, sweat: 1 }), 0, 1.25), { rim: '#9ab8ff' }); },
  table(g, { t, T }) { g.save(); push(g, 1.05 + t * .16, 560, 1220); home(g, T, 11); table(g, 940); at(g, 170, 1080, () => cup(g, T), 0, 1.4); at(g, 580, 1290, () => { sheet(g, 620, 520); for (let i = 0; i < 6; i++) hw(g, L5[i], -260, -190 + i * 70, 46, '#7a2a5a'); }, -.06, 1, .8); g.restore(); glow(g, 560, 1250, 620, '#bcd0ff', .3); },
  hand(g, { t, T }) { g.save(); push(g, 1 + t * .04); home(g, T, 16); rim(g, q => at(q, 540, 640, () => kolya(q, { dir: 1, look: [.05, .95], fear: .6, sweat: 1 }), 0, 1.35), { rim: '#9ab8ff' }); rim(g, q => at(q, 540, 1400, () => { sheet(q, 720, 480); q.fillStyle = '#c8bca0'; for (let i = 0; i < 6; i++) q.fillRect(-300, -190 + i * 64, 420 + (i * 97) % 150, 12); for (const k of [-1, 1]) at(q, k * 362, 60, () => grip(q, SKIN.warm), 0, -k * .95, .95); }, Math.sin(t * 9) * .012), { rim: '#9ab8ff' }); g.restore(); },
  note1(g, { t, T, upto }) { g.save(); push(g, 1.12 + t * .015, 480, 700); top(g, T, () => at(g, 550, 860, () => letter(g, L5, { upto: upto(T), ink: '#7a2a5a' }), .02), LOW); g.restore(); },
  cross(g, { t, T, d }) { // Вера сама идёт за гостьей к светлому окну
    const k = t / d, z = lerp(.62, .42, k), y = lerp(1000, 900, k); g.save(); push(g, 1.06 + k * .12, 540, 980); street(g); house(g, 540, 1010, .95, { n: 2, lit: 1 }); g.restore(); path(g, 'M-60 1120 Q300 1080 620 1110 T1200 1100 V2100 H-60 Z', lg(g, 0, 1100, 0, 1900, '#dfe6ff', '#8a96cc'), INK, 5); path(g, 'M470 1110 H600 L820 1960 H240 Z', '#ffe0a033'); const b = Math.abs(Math.sin(t * 5)) * 12; rim(g, q => { at(q, 660, y - b, () => { legs(q, t * 5, CLOTH.coat); guest(q); }, .015 * Math.sin(t * 5), z); at(q, 370, y + 30 - 12 + b, () => { legs(q, t * 5 + 1, MU); backVera(q); }, -.015 * Math.sin(t * 5), z * .92); }, { rim: '#ffd9a0', dx: 4 }); snow(g, t); night(g, T, 480, 900, { r: 900, c: '#a8804a', amb: '#5a62a4', k: .3, tint: .2 });
  },
  note2(g, { t, T, upto }) { g.save(); push(g, 1.12 + t * .015, 480, 900); top(g, T, () => at(g, 550, 860, () => letter(g, L5, { upto: upto(T), ink: '#7a2a5a' }), .02), LOW); g.restore(); },
  relief(g, { t, T }) { const k = ease(t, 1.3, 1.7); g.save(); push(g, 1.05 - k * .04); home(g, T, 15); rim(g, q => at(q, 540, 860 + k * 26, () => kolya(q, { dir: 1, look: [.1, .8], blink: k > .6, smile: k * .7, sad: .5 * (1 - k), sweat: .5, mouth: k * .15 }), 0, 1.8), { rim: '#9ab8ff' }); g.restore(); },
  take(g, { t, T }) { // замер, поднял линейку
    const k = out(t, .5, .95); g.save(); push(g, 1 + t * .06); home(g, T, 15); rim(g, q => at(q, 500, 860, () => kolya(q, { dir: 1, look: [lerp(.1, .5, k), lerp(.8, .3, k)], fear: k * .7, sweat: 1 }), 0, 1.75), { rim: '#9ab8ff' }); rim(g, q => at(q, 850, lerp(2500, 1130, k), () => { at(q, -95, 0, () => ruler(q, 1200, 170)); at(q, 0, 330, () => grip(q, SKIN.warm), 0, 1.5); }, .08), { rim: '#9ab8ff' }); g.restore();
  },
  rows(g, { t, T }) { const k = ease(t, 0, .5), n = lit(T); g.save(); push(g, 1.12 + k * .08, 260, lerp(700, 800, n / 7)); top(g, T, () => at(g, 550, 860, () => covered(g, L5, k, n, { tone: n > 6.5 ? '#ff5a4a' : '#ffd23e', ink: '#7a2a5a' }), .02 * (1 - k)), { amb: '#7068a4' }); g.restore(); },
  wait(g, { t, T, as }) { const s = t < .3 ? Math.sin(t * 80) * 10 * (1 - t / .3) : 0, k = ease(t, as - .1, as + .3); g.save(); g.translate(s, 0); push(g, 1.75 + t * .06, 150, lerp(480, 980, k)); top(g, T, () => at(g, 550, 860, () => covered(g, L5, 1, 7, { tone: '#ff5a4a', ink: '#7a2a5a' })), { amb: '#6a5e9c' }); g.restore(); glow(g, 200, 900, 900, '#ff3a3a', .28); },
  write(g, { t, T }) { writing(g, t, T, 0); },
  dict(g, { t, T }) { writing(g, t + 1.3, T, ease(t, .1, .75)); },
  lit(g, { t, T }) { facing.g = g; facing(g, t, T, 1, 1.15 + t * .3, two); },
  last(g, { t, T }) { g.save(); push(g, 1 + t * .1); home(g, T, 16); rim(g, q => at(q, 540, 880, () => kolya(q, { dir: -1, look: [-.2, 0], fear: 1, sweat: 1, mouth: .75 }), 0, 1.95), { rim: '#ffd070', dx: -9 }); g.restore(); glow(g, 60, 800, 800, '#ffc060', .3); },
  shut(g, { t, T }) { // штора закрывается, свет гаснет
    const k = ease(t, .1, .75), l = t < 1 ? 1 : t < 1.05 ? .3 : t < 1.1 ? .8 : 0; facing.g = g; facing(g, t + 3, T, l, 1.75 + t * .12, (x, y, w) => { if (l) two(x, y, w); for (const s of [-1, 1]) { const X = s < 0 ? x - w / 2 : x + w / 2 - w / 2 * k; box(g, X, y - 240, w / 2 * k, 240, l ? '#c8483e' : '#2a1a34', 0, INK, 4); } });
  },
  title(g, { t }) { g.fillStyle = '#0a0812'; g.fillRect(0, 0, W, H); snow(g, t + 5, 40, .35); const k = out(t, .1, .4), n = out(t, .5, .75), q = out(t, .9, 1.15); glow(g, 540, 700, 800, '#ff5a3a', .1 * k); g.save(); g.globalAlpha = clamp(k); text(g, 'ОНА ВЕРНЁТ', 540, 560, 122, '#fff4e0'); text(g, 'ЕМУ ДОЧЬ?', 540, 706, 130, '#ffd23e'); g.restore(); at(g, 540, 950, () => { box(g, -430, -76, 860, 152, '#e8303a', 76); text(g, 'СЕРИЯ 3 — СКОРО', 0, 6, 74, '#fff'); }, 0, n); g.save(); g.globalAlpha = clamp(q); text(g, 'В письме Серёжи тоже шифр.', 540, 1160, 56, '#fff', 'center', '800'); text(g, 'Кто прочитает?', 540, 1240, 64, '#ffd23e'); g.restore(); },
};
function backVera(g) { // Вера со спины
  path(g, 'M-66 214 C-150 246 -258 262 -300 350 C-326 450 -322 700 -326 1000 L326 1000 C322 700 326 450 300 350 C258 262 150 246 74 214 Z', lg(g, -300, 220, 300, 760, ...MU), INK, 7); path(g, 'M-160 60 C-190 -130 -150 -290 0 -294 C150 -290 190 -130 160 60 C176 160 170 230 150 270 C60 310 -60 310 -150 270 C-170 230 -176 160 -160 60 Z', lg(g, -160, -280, 170, 280, ...TONE.red.slice(0, 3)), INK, 7); for (let i = -4; i < 5; i++) path(g, `M${i * 14} -280 C${i * 34} -120 ${i * 38} 60 ${i * 32} 280`, null, TONE.red[i % 2 ? 3 : 4] + '88', 5);
}
function writing(g, t, T, k) { // Вера пишет, а на плечо ложится чужая рука
  g.save(); push(g, 1.12 - k * .1, 540, 900); kitchen(g, { open: 1 }); warm(g, T, { x: 800, y: 130, amb: k ? '#9a88b4' : '#c0a0b0' }); rim(g, q => at(q, 480, 800, () => vera(q, { dir: -1, look: [-.2, .9], smile: .8 }), 0, 1.25)); table(g, 1420); at(g, 370, 1590, () => { sheet(g, 560, 420); for (let i = 0; i < 4; i++) hw(g, L5[i], -230, -140 + i * 74, 44, '#7a2a5a'); }, -.05); g.restore(); rim(g, q => at(q, 420 + Math.sin(t * 12) * 26, 1660, () => { pen(q); at(q, 120, -60, () => grip(q, SKIN.warm), .5, .82); }));
  if (k > 0) { glow(g, 1000, 900, 700, '#ff3a3a', .22 * k); rim(g, q => { const x = lerp(1400, 770, k), y = lerp(960, 1130, k); at(q, lerp(1750, 1130, k), 900, () => guest(q), 0, 1.45); arm(q, [1150, 1500], [1060, 1330], [x + 70, y + 20], 165, CLOTH.coat); at(q, x, y, () => grip(q, PALE), -.35, 1.25); }, { rim: '#ff9a80' }); }
}
