// Завязка: цензор, чужие письма, шифры.
import { H, W, at, box, clamp, ease, el, glow, lerp, lg, line, out, path, rg, shade, text } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { back } from '../../warm/src/extras.js';
import { arm, fist, grip, suit } from '../../warm/src/body.js';
import { rim, warm } from '../../warm/src/light.js';
import { OL, S, kolya, lad, vera } from './people.js';
import { envelope, hw, letter, mark, pen, photo, sheet, stamper } from './paper.js';
import { desk, felt, lamp, office, snow, yard } from './set.js';
import { L1 } from './letters.js';
const BLOND = ['#f0d080', '#d8a850', '#a87a3a', '#8a6030', '#fff0b0'];
export const push = (g, e, x = 540, y = 860) => { g.translate(x, y); g.scale(e, e); g.translate(-x, -y); };
export const LAMP = { x: 900, y: 700, amb: '#a288ae' };
export function top(g, T, fn, o = {}) { felt(g); warm(g, T, { x: 860, y: 260, amb: '#a894b0', a: .75, ...o }); fn(); } // стол сверху: бумага лежит на сукне
const bust = (g, T, fn, { day = 0, blur = 9, x = 540, y = 800, s = 1.3, r = 0, amb } = {}) => { office(g, { day, blur }); warm(g, T, { ...LAMP, ...(amb ? { amb } : {}) }); rim(g, q => at(q, x, y, () => fn(q), r, s)); };
const holding = (q, x, y, r, pic, s = 1) => at(q, x, y, () => { pic(q); for (const k of [-1, 1]) at(q, k * 330, 120, () => at(q, 0, 0, () => grip(q, SKIN.warm), 0, -k, 1), 0, .8); }, r, s);
export default {
  read(g, { t, T, m }) { // читает у лампы, за спиной сотни писем
    g.save(); push(g, 1.0 + t * .05, 480, 760); office(g, {}); g.restore(); warm(g, T, LAMP); g.save(); push(g, 1 + t * .05, 480, 760);
    rim(g, q => at(q, 470, 760, () => kolya(q, { dir: 1, look: [.25, .9 - .2 * Math.sin(t * 5)], mouth: 0 }), .03, 1.16)); g.restore(); desk(g, 1500); lamp(g, 930, 1530, 1.35);
    rim(g, q => at(q, 440, 1340 + Math.sin(t * 2) * 6, () => { at(q, 0, 0, () => { sheet(q, 620, 430); L1.slice(0, 5).forEach((s, i) => hw(q, s, -250, -140 + i * 74, 46)); }, 0, 1); for (const k of [-1, 1]) at(q, k * 318, 60, () => grip(q, SKIN.warm), 0, -k * .85, .85); }, -.05));
  },
  addr(g, { t, T }) { // поднял глаза: взгляд в зрителя
    const k = ease(t, .55, .8); g.save(); push(g, 1 + t * .08); bust(g, T, q => kolya(q, { dir: 1, look: [lerp(.25, 0, k), lerp(.8, 0, k)], fear: k * .9, mouth: 0, sweat: k * .5 }), { s: 2.05, y: 900, blur: 14 }); g.restore(); if (k > 0) glow(g, 100, 900, 800, '#ff4a3a', .22 * k);
  },
  yard(g, { t, T }) { g.save(); push(g, 1.1 - t * .03, 540, 1000); yard(g, t); g.restore(); snow(g, t); const k = out(t, .1, .4); at(g, 540, 420, () => { box(g, -230, -92, 460, 184, '#c8303a', 20, INK, 9); text(g, '1994', 0, 8, 150, '#fff'); }, -.03, k); },
  me(g, { t, T, m }) { g.save(); push(g, 1.04 + t * .02); bust(g, T, q => { kolya(q, { dir: -1, look: [-.1, 0], mouth: m('k') * .7, smile: .3 }); box(q, -226, 430, 196, 78, '#fff8e4', 8, INK, 5); text(q, 'ЦЕНЗОР', -128, 471, 40, '#a8303a'); }, { s: 1.3, y: 720 }); g.restore(); desk(g, 1640); },
  stamp(g, { t, T }) { // штамп «Проверено» снова и снова
    const n = Math.floor(t / .52), u = (t % .52) / .52, h = Math.abs(Math.cos(u * Math.PI)) * 420, x = lerp(1300, 540, out(u, 0, .3)); top(g, T, () => { at(g, 540, 830, () => { envelope(g, { to: ['маме', 'Свете', 'Коле'][n % 3], from: ['сына', 'мужа', 'брата'][n % 3], w: 860, h: 560 }); if (u > .5 || 0) at(g, 110, 150, () => mark(g, 'ПРОВЕРЕНО'), -.1); }, -.04 + (n % 2) * .07); });
    rim(g, q => { const y = 1000 - h; arm(q, [1250, 1500], [1100, 1180], [760, y - 160], 150, OL); at(q, 650, y, () => { stamper(q); at(q, 0, -110, () => fist(q), 0, .95); }, 0, 1.15); });
  },
  nope(g, { t, T }) { // «Не пропущено»: деталь на будущее
    const k = clamp(t / .16), sh = t > .16 && t < .36 ? Math.sin(t * 90) * 10 : 0; g.save(); g.translate(sh, 0); push(g, 1.08 + t * .04); top(g, T, () => at(g, 520, 850, () => { envelope(g, { to: 'маме', from: 'Серёжи', w: 880, h: 580 }); if (t > .16) at(g, -20, 190, () => mark(g, 'НЕ ПРОПУЩЕНО', '#d8283a', 1), -.08, 1.05); }, .05)); g.restore(); const y = lerp(300, 1010, t < .16 ? k * k : 1 - ease(t, .4, .7)); rim(g, q => at(q, 640, y - 60, () => { stamper(q); at(q, 0, -110, () => fist(q), 0, .95); }, -.1, 1.2));
  },
  kiss(g, { t, T }) { top(g, T, () => at(g, 540, 800, () => { sheet(g, 820, 1000); ['Родной мой,', 'жду тебя.', 'Дни считаю.', 'Твоя Света'].forEach((s, i) => hw(g, s, -320, -330 + i * 130, 96)); at(g, 190, 300, () => { path(g, 'M-110 0 C-70 -60 -30 -56 0 -30 C30 -56 70 -60 110 0 C60 -14 -60 -14 -110 0 Z M-110 8 C-60 76 60 76 110 8 C50 22 -50 22 -110 8 Z', '#e0304acc'); }, -.25, out(t, .3, .55) * 1.1); }, -.05, 1 + t * .04)); },
  palm(g, { t, T }) { // пишет «болею», а на фото море
    top(g, T, () => { at(g, 500, 640, () => { sheet(g, 820, 620); ['Денег не пришлю.', 'Тяжело болею.'].forEach((s, i) => hw(g, s, -330, -130 + i * 140, 90)); }, -.06); const k = out(t, .15, .5); at(g, lerp(1300, 600, k), 1030, () => photo(g, 640, 480, () => { box(g, -320, -240, 640, 300, lg(g, 0, -240, 0, 60, '#6ac8f0', '#c8f0ff')); box(g, -320, 30, 640, 90, '#2a90c8'); box(g, -320, 110, 640, 160, '#ffe0a0'); el(g, 200, -150, 46, 46, '#ffd23e'); path(g, 'M-220 180 Q-180 0 -210 -130', null, '#8a5a34', 26); for (const a of [-2.6, -1.9, -1.1, -.4, .3]) path(g, `M-210 -130 q${Math.cos(a) * 80} ${Math.sin(a) * 80 - 30} ${Math.cos(a) * 150} ${Math.sin(a) * 90 + 30}`, null, '#2a8a4a', 24); at(g, 70, 20, () => { path(g, 'M-66 214 C-150 246 -258 262 -300 350 L-326 1000 H326 L300 350 C258 262 150 246 74 214 L0 330 Z', '#e85a5a', INK, 7); for (let i = 0; i < 12; i++) el(g, -240 + (i * 97) % 480, 330 + (i * 61) % 300, 30, 22, '#ffd23e', i); lad(g, { dir: -1, over: q => { box(q, -120, -54, 90, 50, '#1a1418', 16); box(q, -14, -54, 100, 50, '#1a1418', 16); } }); }, 0, .62); }), .08 * k); });
  },
  wed(g, { t, T }) { // свадебное фото выпадает из конверта
    const k = out(t, .1, .6); top(g, T, () => { at(g, 540, lerp(640, 760, k), () => photo(g, 760, 900, () => { box(g, -380, -450, 760, 900, lg(g, 0, -450, 0, 450, '#f8d8c0', '#e8a8a0')); for (let i = 0; i < 30; i++) el(g, -360 + (i * 137) % 720, -430 + (i * 211) % 860, 9, 9, ['#fff', '#ffd23e', '#e85a6a'][i % 3]); at(g, 170, 60, () => { suit(g); lad(g, { dir: -1 }); }, 0, .8); at(g, -170, 100, () => { vera(g, { dir: 1, smile: 1, tone: BLOND, under: back(BLOND) }); path(g, 'M-300 350 C-150 480 150 480 300 350 L326 1000 H-326 Z', '#fff', INK, 6); path(g, 'M-190 -120 C-240 200 -230 400 -260 700 M170 -120 C230 200 220 400 250 700', null, '#ffffffcc', 40); }, 0, .8); }), -.06 + k * .02); at(g, 540, 1300, () => envelope(g, { to: 'Мише', from: 'Светы', w: 860, h: 420 }), .05); });
  },
  milk(g, { t, T }) { // лист над лампой: проступают буквы, написанные молоком
    const k = ease(t, .35, 1.1); g.save(); push(g, 1.05); office(g, { blur: 12 }); g.restore(); warm(g, T, { x: 540, y: 1300, amb: '#5a4878' }); lamp(g, 540, 1740, 1.7); rim(g, q => at(q, 540, 700, () => { sheet(q, 800, 760); ['Мама, всё', 'хорошо.', 'Целую, Петя'].forEach((s, i) => hw(q, s, -310, -230 + i * 130, 88, '#28346e66')); q.save(); q.globalAlpha = k; q.fillStyle = rg(q, 0, 300, 620, '#ffb84acc', '#ff9a3a00'); q.fillRect(-396, -376, 792, 752); text(q, 'ЖДИ НОЧЬЮ', 0, 170, 96, '#7a3412'); text(q, 'У ЗАБОРА', 0, 280, 96, '#7a3412'); q.restore(); for (const s of [-1, 1]) at(q, s * 400, -120, () => grip(q, SKIN.warm), 0, -s * .95, .95); }, Math.sin(t * 3) * .01, 1)); glow(g, 540, 1080, 700, '#ffc060', .45);
  },
  pins(g, { t, T }) { // проколы иголкой светятся на просвет
    const D = { Ч: '101101111001001', А: '010101111101101', Й: '010101111111101' }; g.fillStyle = lg(g, 0, 0, 0, H, '#2a1c34', '#140e1e'); g.fillRect(0, 0, W, H); at(g, 540, 780, () => { box(g, -440, -480, 880, 960, lg(g, -440, -480, 440, 480, '#a87a5a', '#6e4a4a'), 6, INK, 7); ['Здравствуй, брат.', 'Живу хорошо.', 'Привет тёте Зое.'].forEach((s, i) => hw(g, s, -370, -340 + i * 130, 78, '#2a1c3a')); [...'ЧАЙ'].forEach((c, n) => { for (let i = 0; i < 15; i++) if (D[c][i] === '1' && t * 34 > n * 9 + i * .5) { const x = -310 + n * 240 + (i % 3) * 62, y = 80 + (i / 3 | 0) * 72; el(g, x, y, 9, 9, '#fffbe0'); glow(g, x, y, 62, '#ffd870', .95); } }); }, .02, 1 + t * .03); rim(g, q => at(q, 1020, 1190, () => grip(q, SKIN.warm), -.2, 1.5)); warm(g, T, { x: 200, y: 100, amb: '#d8c8e0', a: .2 });
  },
  smirk(g, { t, T, m }) { g.save(); push(g, 1.05 + t * .06); bust(g, T, q => kolya(q, { dir: 1, smile: 1, look: [.2, .1], mouth: m('k') * .4, sad: 0 }), { s: 1.75, y: 860, blur: 13 }); g.restore(); },
};
