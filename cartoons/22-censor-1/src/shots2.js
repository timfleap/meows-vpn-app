// Граф, линейка, адрес, подделка.
import { H, W, at, box, clamp, ease, el, glow, lerp, lg, line, out, path, rng, shade, text } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { arm, cap, grip, fist } from '../../warm/src/body.js';
import { rim, warm } from '../../warm/src/light.js';
import { BL, OL, PALE, boss, graf, guard, kolya, legs, vera } from './people.js';
import { HX, LY, envelope, hw, letter, pen, photo, ruler, sheet } from './paper.js';
import { corridor, desk, lamp, night, office, snow } from './set.js';
import { cup, fence, house, kitchen, street, table } from './home.js';
import { L1, L2 } from './letters.js';
import { LAMP, push, top } from './shots1.js';
const RX = HX + 82; // линейка встаёт сразу за первыми буквами
export const covered = (g, L, k, hi, o) => { letter(g, L, { dim: k, hi, ...o }); const x = lerp(760, RX, k); at(g, x, 0, () => ruler(g), lerp(.5, 0, k)); };
export const near = (g, T, fn, { x = 540, y = 900, s = 2.05, amb, day = 0, blur = 14, r = 0 } = {}) => { office(g, { day, blur }); warm(g, T, { ...LAMP, ...(amb ? { amb } : {}) }); rim(g, q => at(q, x, y, () => fn(q), r, s)); };
export default {
  graf(g, { t, T }) { // пишет при свете окна с решёткой
    g.save(); push(g, 1 + t * .05); corridor(g, 16); g.restore(); warm(g, T, { x: 200, y: 260, amb: '#8a86b8', c: '#cfe0ff' }); rim(g, q => at(q, 560, 730, () => graf(q, { look: [-.3, .95] }), .02, 1.25), { rim: '#cfe0ff' }); desk(g, 1470); at(g, 420, 1500, () => { sheet(g, 700, 360); L1.slice(0, 1 + (t * 2 | 0)).forEach((s, i) => hw(g, s, -300, -110 + i * 70, 50)); }, -.05); rim(g, q => { const x = 420 + Math.sin(t * 14) * 18 + (t * 60) % 160; arm(q, [1100, 1700], [900, 1640], [x + 110, 1470], 130, BL); at(q, x, 1470, () => { pen(q); at(q, 120, -60, () => grip(q, PALE), .5, .8); }); });
  },
  hall(g, { t, d, T }) { // идёт по коридору, охрана отводит глаза
    const k = t / d, s = lerp(.42, .98, k * k * .6 + k * .4), y = lerp(560, 560, k), b = Math.abs(Math.sin(t * 5.2)) * 16 * s, hush = ease(t, 1.1, 1.4); g.save(); push(g, 1 + k * .08, 540, 700); corridor(g, 5); g.restore(); warm(g, T, { x: 540, y: 60, amb: '#9a90b4' }); shade(g, 540, y + 1650 * s, 330 * s, 60 * s, .5); rim(g, q => at(q, 540, y - b, () => { legs(q, t * 5.2); graf(q, { look: [0, 0] }); }, Math.sin(t * 5.2) * .012, s));
    for (const q of [-1, 1]) rim(g, c => at(c, 540 + q * 440, 760, () => { legs(c, 0, OL); guard(c, { dir: hush > .5 ? q : -q, look: [hush > .5 ? q * .9 : -q * .9, hush * .4], mouth: hush < .3 ? .3 + .3 * Math.sin(t * 16) : 0, fear: hush * .5, sweat: hush * .5 }); }, 0, 1.02));
  },
  plain(g, { t, T }) { const n = t > 1.95 ? 3 : t > 1.35 ? 2 : t > .95 ? 1 : 0; top(g, T, () => at(g, 560, 800, () => { letter(g, L1); for (const [i, a, w, q] of [[1, 0, 700, 1], [7, 0, 480, 2], [8, 0, 560, 3]]) if (n >= q) { g.save(); g.globalCompositeOperation = 'multiply'; box(g, HX - 14, LY(i) - 44, w, 88, '#ffe070', 14); g.restore(); } }, -.03, 1.02 + t * .02)); },
  pile(g, { t, T }) { top(g, T, () => { const n = Math.min(24, t * 17 | 0); for (let i = 0; i < n; i++) at(g, 540 + ((i * 37) % 90 - 45), 1500 - i * 42, () => envelope(g, { to: 'сестре', from: 'Графа', w: 760, h: 440 }), ((i * 29) % 13 - 6) * .012); }); },
  drop(g, { t, T }) { // линейка падает на письмо
    const k = clamp((t - .75) / .5), z = lerp(1.9, 1, k * k), sh = t > 1.25 && t < 1.5 ? Math.sin(t * 80) * 9 : 0; g.save(); g.translate(sh, 0); push(g, .98 + t * .02); top(g, T, () => at(g, 560, 800, () => { letter(g, L1); at(g, lerp(700, RX + 60, k), lerp(-1100, 0, k * k), () => ruler(g), lerp(-1.1, .1, k), z); }, -.03)); g.restore(); if (t < 1) rim(g, q => at(q, lerp(1080, 1250, ease(t, .6, 1)), 420, () => grip(q, SKIN.warm), -.4, 1.5));
  },
  mask(g, { t, T }) { const k = ease(t, 0, .9); g.save(); push(g, 1 + ease(t, .5, 2) * .22, 260, 760); top(g, T, () => at(g, 560, 800, () => { letter(g, L1, { dim: k }); at(g, lerp(RX + 60, RX, k), 0, () => ruler(g), lerp(.1, 0, k)); }, -.03)); g.restore(); },
  rows(g, { t, d, T }) { const n = clamp(t / (d - .35)) * 10; g.save(); push(g, 1.22, 260, lerp(700, 900, n / 10)); top(g, T, () => at(g, 560, 800, () => covered(g, L1, 1, n), -.03)); g.restore(); },
  chill(g, { t, T }) { const k = out(t, 0, .2); g.save(); push(g, 1.18 - .1 * k); near(g, T, q => kolya(q, { dir: -1, fear: 1, look: [-.2, .5], mouth: .2, sweat: 1 }), { amb: '#5c62a8', s: 2.2, r: -.04 }); g.restore(); glow(g, 100, 1200, 900, '#5a8aff', .35); },
  three(g, { t, T }) { // его дом
    g.save(); push(g, 1 + t * .1, 540, 900); street(g); house(g, 540, 1240, 1.25, { lit: 1, both: 1, n: 3, c: ['#d8885a', '#a8583e', '#6e3636'] }); fence(g, 1250); g.restore(); snow(g, t); night(g, T, 540, 1000, { r: 1300, c: '#a8845a', amb: '#7a7ab0', tint: .12 }); const k = out(t, .02, .22); at(g, 540, 330, () => { box(g, -390, -86, 780, 172, '#2a56a8', 22, '#fff', 12); text(g, 'САДОВАЯ, 3', 0, 6, 100, '#fff'); }, -.02, k);
  },
  vera(g, { t, T, d }) { // дочь за кроссвордом
    const k = ease(t, 1.05, 1.35); g.save(); push(g, 1.02 + t * .02); kitchen(g, { open: 1, swing: Math.sin(t) * .03 }); g.restore(); warm(g, T, { x: 800, y: 130, amb: '#c0a0b0' }); rim(g, q => at(q, 640, 730, () => vera(q, { dir: -1, look: [lerp(-.3, -.1, k), lerp(.95, 0, k)], smile: .3 + k * .7 }), 0, 1.18)); table(g, 1400); at(g, 400, 1500, () => { box(g, -240, -130, 480, 280, '#fffaf0', 6, INK, 6); for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) box(g, -214 + i * 48, -112 + j * 48, 46, 46, (i * 7 + j * 3) % 5 ? '#fff' : '#3a2a34', 0, INK, 3); }, -.08); at(g, 170, 1370, () => cup(g, t)); rim(g, q => { const a = k ? Math.sin(t * 12) * .18 : 0; arm(q, [930, 1150], [960, 1440], [600, 1500], 120, ['#f6c65a', '#dc9a34', '#a8682c', '#6c4028']); at(q, 560, 1480, () => { pen(q); at(q, 120, -60, () => grip(q, SKIN.warm), .5, .74); }, a * .1); });
  },
  sack(g, { t, T }) { office(g, { day: 0, blur: 11 }); warm(g, T, { x: 860, y: 340, amb: '#8a80b0' }); desk(g, 1500); at(g, 860, 480, () => { el(g, 0, 0, 150, 150, '#fffaf0', 0, INK, 12); for (let i = 0; i < 12; i++) line(g, [[Math.cos(i * .5236) * 120, Math.sin(i * .5236) * 120], [Math.cos(i * .5236) * 134, Math.sin(i * .5236) * 134]], INK, 7); line(g, [[0, 0], [Math.cos(.9) * 70, Math.sin(.9) * 70]], INK, 13); line(g, [[0, 0], [Math.cos(-1.57 + t * .2) * 108, Math.sin(-1.57 + t * .2) * 108]], INK, 9); line(g, [[0, 0], [Math.cos(t * 6.28 | 0) * 112, Math.sin(t * 6.28 | 0) * 112]], '#d8283a', 5); });
    rim(g, q => at(q, 430, 1130, () => { path(q, 'M-280 -190 C-360 100 -370 420 -240 470 H240 C370 420 360 100 280 -190 Z', lg(q, -320, 0, 320, 0, '#c8a06a', '#94704a', '#5a4238'), INK, 9); for (let i = 0; i < 7; i++) at(q, -210 + i * 70, -210 - (i % 3) * 34, () => envelope(q, { w: 260, h: 170, stamp: 0 }), (i - 3) * .16, .9); path(q, 'M-290 -200 C-150 -120 150 -120 290 -200 C300 -150 296 -110 280 -90 C140 -30 -140 -30 -280 -90 C-296 -110 -300 -150 -290 -200 Z', '#a88050', INK, 8); text(q, 'ПОЧТА', 0, 200, 130, '#5a3228'); })); },
  eyes(g, { t, T }) { g.save(); push(g, 1 + t * .05, 540, 820); corridor(g, 20); warm(g, T, { x: 100, y: 200, amb: '#7a7ab0', c: '#cfe0ff' }); rim(g, q => at(q, 590, 880, () => graf(q, { dir: -1, look: [ease(t, 1, 1.3) * .75 - .5, 0], rage: .55, body: true }), 0, 2.6), { rim: '#cfe0ff' }); g.restore(); },
  tea(g, { t, T, m }) { // начальник и Граф пьют чай
    office(g, { day: 1, blur: 10 }); warm(g, T, { x: 540, y: 120, amb: '#c0a4b4' }); const k = ease(t, 1.1, 1.5); rim(g, q => { at(q, 275, 760, () => boss(q, { dir: 1, smile: 1, look: [.8, 0], mouth: .35 + .3 * Math.sin(t * 13) }), 0, .98); at(q, 830, 780, () => graf(q, { dir: -1, smile: k, look: [-.8 + k * .6, 0] }), 0, .98); }); desk(g, 1400); at(g, 540, 1330, () => cup(g, t), 0, 1.1); at(g, 250, 1380, () => cup(g, t + 1)); at(g, 850, 1380, () => cup(g, t + 2)); at(g, 540, 1510, () => { el(g, 0, 0, 170, 40, '#fff', 0, INK, 6); for (let i = 0; i < 6; i++) el(g, -100 + i * 40, -14 - (i % 2) * 14, 34, 22, '#d89a50', 0, INK, 4); });
  },
  forge(g, { t, T }) { // ночь, скомканные листы, учится чужому почерку
    top(g, T, () => { for (let i = 0; i < 7; i++) at(g, [80, 990, 130, 960, 60, 1010, 900][i], [260, 420, 1180, 1050, 700, 740, 200][i], () => { path(g, 'M-80 -10 L-50 -66 L6 -58 L52 -76 L84 -14 L62 44 L10 70 L-54 52 Z', '#f4e6c8', INK, 6); path(g, 'M-50 -66 L-10 0 L52 -76 M-10 0 L62 44 M-10 0 L-54 52', null, '#a8906a', 5); }, i, 1.2); at(g, 540, 800, () => { sheet(g, 800, 1100); for (let i = 0; i < 7; i++) if (t * 4.2 > i) hw(g, 'Сестрёнка,', -320 + (i % 2) * 20, -430 + i * 130, 84 - (6 - i) * 2, i < 3 ? '#8a5a6a' : '#28346e'); }, -.04); }, { amb: '#7a70a4' });
    const n = Math.min(6, t * 4.2 | 0), u = (t * 4.2) % 1; rim(g, q => at(q, 260 + u * 330, 800 - 430 + n * 130, () => { pen(q); at(q, 128, -80, () => grip(q, SKIN.warm), .5, 1.05); }, Math.sin(t * 40) * .02));
  },
  swap(g, { t, d, T }) { const n = clamp(t / (d - .1)) * 3; g.save(); push(g, 1.12, 500, 1000); top(g, T, () => at(g, 560, 800, () => letter(g, L2, { upto: 7 + n }), -.03), { amb: '#7a70a4' }); g.restore(); const i = Math.min(2, n | 0), u = n - i; rim(g, q => at(q, 170 + u * 480, 770 + (LY(7 + i) - 60) * 1.05, () => { pen(q); at(q, 128, -80, () => grip(q, SKIN.warm), .5, 1.05); }, Math.sin(t * 40) * .02)); },
  two(g, { t, d, T }) { const n = clamp(t / (d - .5)) * 10; g.save(); push(g, 1.18, 260, lerp(700, 1000, n / 10)); top(g, T, () => at(g, 560, 800, () => { covered(g, L2, 1, n); if (n > 9.9) box(g, HX - 40, LY(7) - 66, 134, 366, null, 24, '#e0283a', 13); }, -.03), { amb: '#7a70a4' }); g.restore(); },
};
