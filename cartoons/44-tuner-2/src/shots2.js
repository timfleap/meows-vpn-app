// Стук, старик за дверью, ложь и главная улика: хозяин знает про повязку.
import { H, W, at, blink, box, breath, clamp, dark, ease, el, fore, glow, grip, jolt, lerp, lg, line, one, out, palm, path, push, red, rim, rng, scene, warm } from '../../41-tuner/src/kit.js';
import { CORD, INK, SKIN, WINE, arkady, cosy, host } from '../../41-tuner/src/people.js';
import { blind } from './cast.js';
import { cellar, door, steelbg } from './vault.js';
import { CEL, CR, GLOOM, near, shut } from './shots1.js';
export const KN = [.2, .62, 1.04];
export const waves = (g, t, x, y, K, c = '#ffd890', s = 1) => { for (const q of K) { const p = clamp((t - q) / .5); if (p > 0 && p < 1) for (const o of [0, .18]) { const u = clamp(p - o); g.globalAlpha = (1 - p) * .9; el(g, x, y, (70 + u * 430) * s, (70 + u * 430) * s, null, 0, c, 13 * s); } } g.globalAlpha = 1; };
export const ear = (g, T, t, o, a = {}) => { scene(g, T, t, steelbg(7), q => at(q, 500, 930 + breath(T), () => arkady(q, { dir: 1, ...o }), .09, 1.85), { light: CEL, z: .06, ...a }); rim(g, q => at(q, 900, 1060, () => palm(q, SKIN.warm), .18, 1.15), { a: .5 }); };
export default {
  knock(g, { t, T }) { g.save(); push(g, 1.08 + t * .1, 540, 900); door(g, T, shut); warm(g, T, GLOOM); g.restore(); },
  bang(g, { t, T }) { const j = KN.reduce((s, q) => s + jolt(t - q, 26, .26), 0); g.save(); push(g, 1.3 + t * .05, 540, 900); g.translate(j, j * .4); door(g, T, { ...shut, amp: () => Math.max(0, ...KN.map(q => t > q ? Math.exp(-(t - q) * 7) : 0)) }); warm(g, T, GLOOM); g.restore(); waves(g, t, 540, 900, KN); red(g, .2, 540, 900); },
  whot(g, { t, T, m }) { ear(g, T, t, { look: [.5, .1], fear: .7, sad: .3, sweat: .5, mouth: m('t') * .5 }); },
  old(g, { t, T, m }) { near(g, T, t, host, { dir: -1, look: [-.5, .1], smile: .1, rage: .35, mouth: m('h') * .6 }, { s: 2.3, x: 580, rm: CR, light: GLOOM }); },
  taken(g, { t, T, m }) { near(g, T, t, host, { dir: -1, look: [-.45, .2], sad: .9, rage: .2, mouth: m('h') * .55 }, { s: 3.3, x: 620, z: .1, rm: CR, light: GLOOM }); },
  lie(g, { t, T }) { near(g, T, t, arkady, { dir: 1, look: [lerp(.1, -.7, ease(t, .7, 1)), .1], smile: .5, sad: .5, sweat: 1, fear: .3, blink: t > 1.3 && t < 1.42 }, { s: 2.5 }); fore(g, q => at(q, 1010, 900, () => host(q, { dir: -1 }), 0, 1.5), 11, .45); },
  tie(g, { t, T, m }) { // хозяин снимает шарф и растягивает его в руках
    const k = out(t, .35, .9), w = lerp(120, 330, k); scene(g, T, t, cellar(12), q => at(q, 560, 740 + breath(T), () => host(q, { dir: -1, look: [-.05, .1], smile: .8, mouth: m('h') * .75 }), 0, 1.6), { light: GLOOM, rm: CR, z: .05 }); rim(g, q => { const y = 1230; path(q, `M${540 - w} ${y - 46} Q540 ${y - 30 + (1 - k) * 160} ${540 + w} ${y - 46} L${540 + w} ${y + 52} Q540 ${y + 76 + (1 - k) * 190} ${540 - w} ${y + 52} Z`, lg(q, 0, y - 50, 0, y + 90, '#e85a5a', '#b82c40', '#7a1830'), INK, 8); for (let i = -3; i < 4; i++) { const x = 540 + i * w * .27, Y = y + 8 + (1 - k) * 170 * (1 - Math.abs(i) / 3.4); for (let a = 0; a < 3; a++) line(q, [[x - Math.cos(a * 1.047) * 16, Y - Math.sin(a * 1.047) * 16], [x + Math.cos(a * 1.047) * 16, Y + Math.sin(a * 1.047) * 16]], '#ffe8dc', 6); } for (const s of [-1, 1]) at(q, 540 + s * (w + 20), y, () => grip(q, SKIN.warm), 0, s * 1.15, 1.15); }); red(g, .2, 540, 1200);
  },
  blind1(g, { t, T }) { const k = out(t, .1, .6); scene(g, T, t, cellar(12), q => { at(q, 700, 640 + breath(T), () => host(q, { dir: -1, look: [-.3, .6], smile: .7 }), 0, 1.45); }, { light: GLOOM, rm: CR, z: .07, post: q => rim(q, p => at(p, 470, 1000 + breath(T, 2), () => blind(p, { k, dir: 1, fear: .6, sad: .4, sweat: .5 }), 0, 1.95)) }); },
  stop(g, { t, T }) { const j = jolt(t, 20, .35); g.save(); g.translate(j, 0); near(g, T, t, blind, { dir: 1, fear: 1, sad: .5, mouth: .12 }, { s: 4, y: 1010, x: 560, z: .05, light: GLOOM }); g.restore(); red(g, .42 * Math.exp(-t * 2) + .16, 540, 900); },
  told(g, { t, T }) { // за спиной — улыбка в тени
    scene(g, T, t, cellar(13), q => at(q, 690, 620 + breath(T), () => { host(q, { dir: -1, look: [-.3, .5], smile: 1 }); q.globalCompositeOperation = 'source-atop'; box(q, -500, -500, 1000, 1700, '#0c0a24b4'); q.globalCompositeOperation = 'source-over'; }, 0, 1.8 + t * .05), { light: GLOOM, rm: { rim: '#ff7a5a', a: 1 }, z: .05 }); rim(g, q => at(q, 340, 1180 + breath(T, 2), () => blind(q, { dir: -1, fear: .9, sad: .5, sweat: 1 }), 0, 1.6)); red(g, .28, 1000, 500);
  },
};
