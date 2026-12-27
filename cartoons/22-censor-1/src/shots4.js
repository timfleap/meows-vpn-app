// Граф в дверях, «ПРИВЕТ КОЛЯ», звонок, гостья, титр.
import { H, W, at, box, clamp, ease, el, glow, lerp, lg, line, out, path, rg, shade, text } from '../../04-zero-gravity/src/kit.js';
import { layer } from '../../06-last-call/src/atmo.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { arm, grip } from '../../warm/src/body.js';
import { rim, warm } from '../../warm/src/light.js';
import { BL, MU, OL, PALE, graf, guest, handset, kolya, legs, vera } from './people.js';
import { CLOTH } from '../../warm/src/wear.js';
import { HX, LY, envelope, letter, mark } from './paper.js';
import { desk, night, office, phone, snow } from './set.js';
import { cup, fence, house, kitchen, shadow, street, table } from './home.js';
import { L3 } from './letters.js';
import { covered, near } from './shots2.js';
import { LAMP, push, top } from './shots1.js';
import timing from '../out/timing.js';
const R = timing.reveal, lit = T => R.reduce((s, q) => s + clamp((T - q) / .12), 0);
function doorway(g, k, fn) { // стена, проём со светом из коридора, распахнутая дверь
  box(g, -200, -200, W + 400, H + 400, lg(g, 0, -200, 0, H, '#c8b088', '#8a7468', '#4a4250')); box(g, -200, 930, W + 400, 1300, lg(g, 0, 930, 0, 1700, '#587c64', '#2e4a46')); line(g, [[-200, 930], [1300, 930]], '#8a302e', 14); box(g, 210, 60, 660, 1700, '#4a3028', 0, INK, 9); box(g, 250, 100, 580, 1660, lg(g, 0, 100, 0, 1700, '#fff0c0', '#f0c080', '#a87a5a'), 0, INK, 7); g.save(); g.beginPath(); g.rect(250, 100, 580, 1660); g.clip(); fn?.(g); g.restore(); const w = lerp(580, 90, k); path(g, `M250 100 L${250 + w} ${100 - k * 50} V${1760 + k * 90} L250 1760 Z`, lg(g, 250, 0, 250 + w, 0, '#6a7a90', '#46526a'), INK, 8); el(g, 250 + w * .86, 940, 15, 20, '#e8c060', 0, INK, 5);
}
const phoneTalk = (g, T, t, o, s = 1.5, amb = '#6a70b0') => near(g, T, q => { kolya(q, { dir: -1, ...o }); at(q, 150, 50, () => handset(q), .12, 1.05); arm(q, [420, 900], [470, 520], [250, 190], 150, OL); at(q, 190, 90, () => grip(q, SKIN.warm), -.15, 1); }, { s, x: 500, y: 820, amb });
export default {
  gulp(g, { t, T }) { near(g, T, q => kolya(q, { dir: 1, fear: .9, look: [.1, .6], sweat: 1 }), { s: 2.1, amb: '#7a70a4' }); },
  door(g, { t, T }) { const k = ease(t, .15, .8); g.save(); push(g, 1 + t * .05); doorway(g, k, c => { at(c, 560, 660, () => { legs(c, 0); graf(c, {}); }, 0, .82); c.fillStyle = '#120c1cd8'; c.globalCompositeOperation = 'source-atop'; at(c, 560, 660, () => { path(c, 'M-140 40 C-160 -120 -140 -250 0 -250 C150 -250 170 -120 150 40 C140 140 110 200 80 216 C250 262 300 300 306 420 L326 1700 H-326 L-300 420 C-290 300 -240 262 -66 216 C-110 190 -136 130 -140 40 Z M120 -40 C190 -80 210 40 130 60 Z', '#1a1220'); }, 0, .84); }); g.restore(); warm(g, T, { x: 540, y: 160, amb: '#7a6ea0' }); path(g, `M250 1760 L830 1760 L1060 2000 H20 Z`, '#ffe0a044'); },
  smile(g, { t, T, m }) { g.save(); push(g, 1 + t * .05, 540, 820); doorway(g, 1); g.restore(); warm(g, T, { x: 540, y: 120, amb: '#8a80ac' }); rim(g, q => at(q, 540, 820, () => graf(q, { dir: -1, look: [-.15, .1], mouth: m('g') * .8, smile: .8 }), 0, 1.7), { rim: '#ffe0a0', dx: -8 }); },
  lay(g, { t, T }) { const k = out(t, .1, .6), b = ease(t, 1.1, 1.5); top(g, T, () => at(g, 540, lerp(-700, 800, k), () => letter(g, L3), lerp(.3, .03, k)), { amb: '#9a8cb4' }); rim(g, q => { const y = lerp(-500, 330, k) - b * 900; arm(q, [1100, y - 900], [980, y - 420], [820, y], 160, BL); at(q, 780, y + 70, () => grip(q, PALE), 1.2, 1.25); }); },
  list(g, { t, T, at: A }) { g.save(); push(g, 1.04 + t * .02); top(g, T, () => at(g, 540, 800, () => { letter(g, L3); [[0, 660], [3, 520], [7, 480]].forEach(([i, w], n) => { if (T >= A[n]) { g.save(); g.globalCompositeOperation = 'multiply'; box(g, HX - 14, LY(i) - 44, w, 88, '#ffe070', 14); g.restore(); } }); }, .03), { amb: '#9a8cb4' }); g.restore(); },
  slide(g, { t, T }) { const k = ease(t, .15, .8), n = lit(T); g.save(); push(g, 1.02 + k * .16, 260, lerp(760, 900, n / 10)); top(g, T, () => at(g, 540, 800, () => covered(g, L3, k, n, { tone: n > 9.5 ? '#ff5a4a' : '#ffd23e' }), .03 * (1 - k)), { amb: '#8278a8' }); g.restore(); },
  name(g, { t, T }) { g.save(); const s = t < .3 ? Math.sin(t * 80) * 10 * (1 - t / .3) : 0; g.translate(s, 0); push(g, 2.0 + t * .12, 120, 1380); top(g, T, () => at(g, 540, 800, () => { covered(g, L3, 1, 10, { tone: '#ff5a4a' }); }), { amb: '#7a6ea4' }); g.restore(); glow(g, 200, 900, 900, '#ff3a3a', .25); },
  also(g, { t, T, m }) { // уже уходит и оборачивается
    const k = ease(t, .25, .55); g.save(); push(g, 1.05 + t * .03); doorway(g, 1); g.restore(); warm(g, T, { x: 540, y: 120, amb: '#6a68a4' }); rim(g, q => at(q, 560, 760, () => graf(q, { dir: k > .5 ? -1 : 1, look: [k > .5 ? -.1 : .9, 0], mouth: m('g') * .7, smile: k }), 0, 1.45), { rim: '#ffe0a0', dx: -8 });
  },
  ring(g, { t, T }) { const on = (t % 1) < .62, r = on ? Math.sin(t * 95) * .035 : 0; g.save(); push(g, 1 + t * .1, 540, 1050); office(g, { blur: 12 }); warm(g, T, { ...LAMP, amb: '#7a70a8' }); rim(g, q => at(q, 620, 560, () => kolya(q, { dir: -1, fear: 1, look: [-.3, 1], sweat: 1 }), 0, 1.02)); desk(g, 1130); at(g, 480, 1160, () => phone(g, r), 0, 1.7); g.restore(); if (on) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) path(g, `M${480 + s * (380 + i * 46)} ${860 - i * 20} q${s * 40} 70 0 ${150 + i * 30}`, null, '#ffd23e', 13); },
  call(g, { t, T }) { phoneTalk(g, T, t, { look: [-.4, 0], fear: .5, sad: .6, sweat: .5 }, 1.45); },
  guest(g, { t, T, m }) { // Вера у телефона, гостья на переднем плане спиной к нам
    const k = ease(t, .15, .9); g.save(); push(g, 1.06); kitchen(g, { open: 1, lit: 0 }); g.restore(); warm(g, T, { x: 800, y: 130, amb: '#b498b0' }); rim(g, q => { at(q, 660, 720, () => { vera(q, { dir: -1, look: [-.5 + .1 * k, .1], smile: 1, mouth: m('v') }); at(q, 156, 60, () => handset(q), .12, .95); arm(q, [430, 860], [440, 500], [230, 180], 130, MU); at(q, 190, 90, () => grip(q, { ...SKIN.warm, base: '#f8cba4' }), -.15, .85); }, 0, 1.02); }); table(g, 1420); at(g, 640, 1420, () => cup(g, t)); const A = layer('gst'), a = A.getContext('2d'); a.reset(); at(a, lerp(-260, 230, k), 1010, () => guest(a), 0, 1.25); g.save(); g.filter = 'blur(5px) brightness(.62)'; g.drawImage(A, 0, 0); g.restore();
  },
  horror(g, { t, T }) { const z = 1.5 + ease(t, 0, 1.6) * .75; phoneTalk(g, T, t, { look: [Math.sin(t * 40) * .05, 0], fear: 1, sweat: 1, mouth: .12 + .1 * ease(t, .8, 1.2) }, z, '#4a50a0'); glow(g, 60, 1000, 900, '#ff4a3a', .16 + .1 * Math.sin(t * 6)); },
  turn(g, { t, T }) { // камера опускается: за спиной гостья прячет тот самый конверт
    const k = ease(t, .12, .7); g.save(); g.translate(0, -k * 790); push(g, 1.02 + t * .03, 540, 1500); kitchen(g, { open: 1, blur: 14 }); box(g, -100, 1500, 1300, 1400, lg(g, 0, 1500, 0, 2600, '#8a5a50', '#4a3040')); warm(g, T, { x: 800, y: 130, amb: '#8a7cac' }); rim(g, q => at(q, 540, 690, () => { guest(q); arm(q, [300, 470], [400, 860], [110, 900], 150, CLOTH.coat); at(q, -20, 880, () => envelope(q, { to: 'маме', from: 'Серёжи', w: 520, h: 330, stamp: 0 }), -.1); at(q, -50, 985, () => mark(q, 'НЕ ПРОПУЩЕНО', '#e01c30', 1), -.14, .62); at(q, 215, 800, () => grip(q, PALE), .15, .92); }, 0, 1.4), { rim: '#ffd9a0' }); g.restore();
  },
  out(g, { t, T }) { // его дом с улицы: две тени в окне, свет гаснет
    const l = t < .62 ? 1 : t < .68 ? .2 : t < .74 ? .7 : 0; g.save(); push(g, 1.15 + t * .06, 380, 960); street(g); house(g, 540, 1240, 1.25, { n: 3, lit: l, both: 0, c: ['#a86a5a', '#74424a', '#442c40'], fig: l ? (x, y, w) => { shadow(g, .62)(x - 48, y + 10, w); shadow(g, .9)(x + 44, y + 10, w); } : null }); fence(g, 1250); g.restore(); snow(g, t); night(g, T, 330, 1000, { r: 900, c: l ? '#a87a4a' : '#2a3060', k: .3 * l });
  },
  title(g, { t }) { g.fillStyle = '#0a0812'; g.fillRect(0, 0, W, H); snow(g, t + 5, 40, .35); const k = out(t, .1, .4), n = out(t, .6, .85), q = out(t, 1.0, 1.25); glow(g, 540, 700, 800, '#ff5a3a', .1 * k); g.save(); g.globalAlpha = clamp(k); text(g, 'КТО ПЬЁТ ЧАЙ', 540, 590, 116, '#fff4e0'); text(g, 'С ЕГО ДОЧЕРЬЮ?', 540, 736, 94, '#ffd23e'); g.restore(); at(g, 540, 1010, () => { box(g, -430, -76, 860, 152, '#e8303a', 76); text(g, 'СЕРИЯ 2 — СКОРО', 0, 6, 74, '#fff'); }, 0, n); g.save(); g.globalAlpha = clamp(q); text(g, 'Подпишись, чтобы не пропустить', 540, 1190, 46, '#c8c0d8', 'center', '800'); g.restore(); },
};
