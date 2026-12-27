// Граф — отец. Зачем он сел. Разговор через решётку. Пять лет у окна.
import { at, box, clamp, ease, el, glow, lerp, lg, line, out, path, text } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN, TONE } from '../../warm/src/head.js';
import { arm, fist, grip, suit } from '../../warm/src/body.js';
import { rim, warm } from '../../warm/src/light.js';
import { CLOTH, sweater } from '../../warm/src/wear.js';
import { BL, PALE, boss, graf, guard, guest, kolya } from '../../22-censor-1/src/people.js';
import { photo } from '../../22-censor-1/src/paper.js';
import { corridor, desk, night, office, snow } from '../../22-censor-1/src/set.js';
import { kitchen, street } from '../../22-censor-1/src/home.js';
import { H, W, near, push, serezha, top } from './base.js';
import { bars, cell, waitWin } from './place.js';
import { portrait } from './shots2.js';
import { runner } from './shots1.js';
const G = { rim: '#cfe0ff' };
const framed = (g, x, y, r, s, draw, cap, c) => at(g, x, y, () => { photo(g, 470, 620, () => { box(g, -240, -310, 480, 620, lg(g, 0, -310, 0, 310, '#c8d0dc', '#8a94a8')); at(g, 0, -10, draw, 0, .94); }); box(g, -150, 330, 300, 104, c, 12, INK, 7); text(g, cap, 0, 384, 68, '#fff'); }, r, s);
export default {
  known(g, { t, T }) { const k = out(t, 0, .25); g.save(); push(g, 1.14 - .1 * k + t * .04); near(g, T, q => kolya(q, { dir: 1, fear: lerp(.4, 1, k), look: [.1, -.05], sweat: 1, mouth: .12 }), { s: 2.1, amb: '#565ca8' }); g.restore(); glow(g, 100, 1200, 900, '#5a8aff', .35); },
  badge(g, { t, T }) { // нашивка, потом глаза
    const k = ease(t, .75, 1.15); g.save(); g.translate(0, lerp(-760, 0, k)); push(g, 1.02 + t * .03, 540, 1500); corridor(g, 18); rim(g, q => at(q, 400, 760, () => graf(q, { look: [0, 0], rage: .3 }), 0, 1.95), G); g.restore(); warm(g, T, { x: 160, y: 200, amb: '#8a84b4', c: '#cfe0ff', a: .6 }); if (k < .3) glow(g, 690, 920, 420, '#ffd23e', .3);
  },
  pair(g, { t, T }) { const a = out(t, 0, .3), b = out(t, .15, .5); top(g, T, () => { framed(g, lerp(-300, 285, a), 800, -.05, 1.02, () => serezha(g, { dir: 1, look: [.1, 0] }), 'СЫН', '#2a56a8'); framed(g, lerp(1400, 795, b), 850, .05, 1.02, () => graf(g, { dir: -1, look: [-.1, 0] }), 'ОТЕЦ', '#c8303a'); }, { amb: '#a098c4' }); },
  cuffs(g, { t, T }) { // сам протягивает руки дежурному
    const k = ease(t, .1, .7); g.save(); push(g, 1 + t * .04); office(g, { day: 1, blur: 13 }); warm(g, T, { x: 300, y: 140, amb: '#b0a4c0' }); rim(g, q => at(q, 540, 740, () => { graf(q, { look: [0, .05], smile: .25 }); }, 0, 1.3), G); rim(g, q => { const y = lerp(1700, 1330, k); for (const s of [-1, 1]) { arm(q, [540 + s * 560, 2150], [540 + s * 400, y + 480], [540 + s * 150, y + 90], 150, BL); at(q, 540 + s * 130, y, () => fist(q, PALE), s * -.1, 1.15); el(q, 540 + s * 140, y + 128, 92, 34, null, 0, INK, 30); el(q, 540 + s * 140, y + 128, 92, 34, null, 0, '#c8d0dc', 15); } for (let i = -2; i < 3; i++) el(q, 540 + i * 26, y + 136 + (2 - Math.abs(i)) * 9, 17, 11, null, 0, INK, 15); for (let i = -2; i < 3; i++) el(q, 540 + i * 26, y + 136 + (2 - Math.abs(i)) * 9, 17, 11, null, 0, '#c8d0dc', 7); }); g.restore();
  },
  seek(g, { t, d, T }) { // ищет среди своих сторожей: луч доходит до Коли
    corridor(g, 14); warm(g, T, { x: 540, y: 60, amb: '#5a5a98' }); const F = [[200, q => guard(q, { dir: 1, look: [.2, 0] })], [540, q => boss(q, { dir: -1, look: [-.2, 0], smile: .3 })], [880, q => kolya(q, { dir: -1, look: [-.1, 0], fear: ease(t, 1.5, 1.8) })]], x = t < .8 ? lerp(120, 540, ease(t, 0, .7)) : lerp(540, 880, ease(t, 1.1, 1.55)); g.save(); push(g, 1 + ease(t, 1.5, d) * .5, 880, 760); for (const [X, f] of F) rim(g, q => at(q, X, 830, () => f(q), 0, X === 540 ? .84 : .9)); dark2(g, x, 800, 300); g.fillStyle = lg(g, 0, 1300, 0, 1690, '#0a0a2200', '#0c0c20'); g.fillRect(-100, 1300, 1300, 800); g.restore();
  },
  found(g, { t, T }) { g.save(); push(g, 1 + t * .1, 540, 860); cell(g, 16); warm(g, T, { x: 800, y: 260, amb: '#6a70a8', c: '#cfe0ff' }); rim(g, q => at(q, 520, 900, () => graf(q, { dir: 1, look: [0, 0], smile: ease(t, .1, .5), rage: .35 }), 0, 2.4), G); g.restore(); },
  bars(g, { t, T, m }) { // Коля у решётки
    g.save(); push(g, 1 + t * .035); corridor(g, 13); warm(g, T, { x: 540, y: 120, amb: '#7a78b0' }); rim(g, q => at(q, 540, 860, () => kolya(q, { dir: -1, look: [0, 0], fear: .5, sad: .6, sweat: .5, mouth: m('k') * .8 }), 0, 1.6)); g.restore(); bars(g); rim(g, q => { at(q, 316, 1340, () => grip(q, SKIN.warm), 0, 1.15); at(q, 764, 1400, () => grip(q, SKIN.warm), 0, -1.15, 1.15); });
  },
  gtalk(g, { t, T, m }) { g.save(); push(g, 1.02 + t * .04); cell(g); warm(g, T, { x: 800, y: 260, amb: '#7a80b4', c: '#cfe0ff', a: .7 }); rim(g, q => at(q, 480, 860, () => graf(q, { dir: 1, look: [.15, 0], mouth: m('g') * .85, smile: .2 }), 0, 1.62), G); g.restore(); },
  wife(g, { t, T, m, mom }) { // старое фото: лицо матери закрыто пальцем
    const k = 1 + .06 * Math.sin(t * 2.2); g.save(); push(g, 1.02 + t * .05 + .12 * ease(t, mom, mom + .4), 300, 760); top(g, T, () => at(g, 540, 820, () => photo(g, 900, 1020, () => { box(g, -460, -520, 920, 1040, lg(g, 0, -520, 0, 520, '#e8d4a8', '#b8986c')); path(g, 'M-460 200 Q0 120 460 210 V520 H-460 Z', '#a8a070'); at(g, 220, -60, () => { suit(g); graf(g, { dir: -1, tone: TONE.brown, brow: '#4a3128', mid: null, age: 0, tired: 0, smile: .8, body: false }); }, 0, .82); at(g, -220, -10, () => { path(g, 'M-90 190 C-190 250 -300 280 -330 400 L-340 1100 H340 L330 400 C300 280 190 250 90 190 Z', '#a85a6a', INK, 7); path(g, 'M-138 60 C-180 -110 -160 -280 0 -290 C160 -280 190 -110 150 60 C120 200 -100 200 -138 60 Z', '#8a5a3a', INK, 7); path(g, 'M-96 60 C-110 -90 -80 -190 0 -196 C90 -190 116 -80 104 60 C80 170 -70 170 -96 60 Z', '#f0c49c', INK, 6); }, 0, .8); at(g, 20, 300, () => { sweater(g, CLOTH.wine); serezha(g, { dir: 1, smile: 1, look: [0, 0], body: false }); }, 0, .62); }), -.03), { amb: '#8a84b4' }); g.restore();
    rim(g, q => { const x = 330 * k; arm(q, [-400, 1600], [-160, 1260], [x - 110, 850], 190, BL); at(q, x - 30, 790, () => grip(q, PALE), -.5, -1.9, 1.9); });
  },
  window(g, { t, d, T }) { // одна и та же спина, а за окном идут годы
    const n = Math.min(4, Math.floor(t / d * 5.2)); g.save(); push(g, 1.04 + t * .02); waitWin(g, n, t); g.restore(); warm(g, T, { x: 540, y: 420, amb: '#a8a0c4', c: '#e8f0ff', a: .3 }); rim(g, q => at(q, 540, 1060 + n * 9, () => guest(q), 0, 1.12 - n * .012), { rim: '#e8f0ff', dx: 6 }); at(g, 540, 235, () => { box(g, -190, -76, 380, 152, '#14101ccc', 18, '#ffd23e', 7); text(g, String(1990 + n), 0, 6, 122, '#ffd23e'); }, 0, 1 + .18 * (1 - out(t % (d / 5.2), 0, .2)));
  },
  realize(g, { t, T }) { g.save(); push(g, 1 + ease(t, 0, 1.1) * .35, 540, 820); corridor(g, 16); warm(g, T, { x: 540, y: 120, amb: '#4a50a0' }); rim(g, q => at(q, 540, 860, () => kolya(q, { dir: 1, look: [Math.sin(t * 40) * .04, 0], fear: 1, sweat: 1, mouth: .2 }), 0, 1.75)); g.restore(); glow(g, 60, 1000, 900, '#ff4a3a', .24); },
  rush(g, { t, d, T }) { const k = t / d; g.save(); push(g, 1.1 + k * .3, 540, 900); g.translate(Math.sin(t * 19) * 12, 0); street(g); g.restore(); night(g, T, 540, 500, { r: 900, amb: '#4c5498', k: .05, tint: .3 }); runner(g, t, T, { s: lerp(1, 1.5, k), y: 760, v: 10 }); snow(g, t * 2, 150, .95, 330); glow(g, 540, 200, 900, '#ff4a3a', .14); },
};
function dark2(g, x, y, r) { g.save(); const q = g.createRadialGradient(x, y, r * .5, x, y, r * 1.5); q.addColorStop(0, '#0a0a2200'); q.addColorStop(1, '#0a0a22a8'); g.fillStyle = q; g.fillRect(-300, -300, W + 600, H + 600); g.restore(); glow(g, x, y - 60, r * 1.3, '#ffe8b0', .35); }
