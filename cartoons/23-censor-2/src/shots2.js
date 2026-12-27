// Конверт, печать, письмо Серёжи, архив, дело.
import { at, box, clamp, ease, el, glow, lerp, lg, line, out, path, text } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { arm, grip } from '../../warm/src/body.js';
import { rim, warm } from '../../warm/src/light.js';
import { BL, OL, guard, guest, kolya } from '../../22-censor-1/src/people.js';
import { envelope, hw, letter, mark, pen, photo } from '../../22-censor-1/src/paper.js';
import { night, office, snow } from '../../22-censor-1/src/set.js';
import { kitchen } from '../../22-censor-1/src/home.js';
import { H, W, byCandle, candle, dark, near, push, serezha, top } from './base.js';
import { archive, barrack, bunk, folder, gate } from './place.js';
import { L4 } from './letters.js';
const old = { to: 'маме', from: 'Серёжи', w: 880, h: 580, tone: ['#ecdcb8', '#d8c090', '#a88a60'] };
const post = (g, k = 1) => at(g, 190, -190, () => { g.globalAlpha *= .85; el(g, 0, 0, 104, 104, null, 0, '#3a2a4a', 9); el(g, 0, 0, 74, 74, null, 0, '#3a2a4a', 5); text(g, '1989', 0, 4, 62, '#3a2a4a'); for (let i = 0; i < 3; i++) path(g, `M110 ${-30 + i * 30} q34 -18 68 0 t68 0`, null, '#3a2a4a', 7); }, -.15, k);
const found = (g, T, z, x, y, fn) => { g.save(); push(g, z, x, y); top(g, T, () => at(g, 540, 850, () => { envelope(g, old); post(g); at(g, -20, 200, () => mark(g, 'НЕ ПРОПУЩЕНО', '#d8283a', 1), -.08, 1.05); fn?.(); }, .03), { x: 160, y: 300, amb: '#6a64a4' }); g.restore(); };
export const portrait = (g, w, h, o = {}, bg = ['#d8c8a8', '#a89878']) => photo(g, w, h, () => { box(g, -w / 2, -h / 2, w, h, lg(g, 0, -h / 2, 0, h / 2, ...bg)); at(g, 0, h * .03, () => serezha(g, { dir: 1, look: [0, 0], ...o }), 0, w / 520); });
export default {
  left(g, { t, T }) { // стул и забытый конверт
    g.save(); push(g, 1.02 + t * .08, 540, 1100); kitchen(g, { open: 1, blur: 12 }); dark(g, .7); byCandle(g, T, 200, 700); for (const x of [250, 790]) box(g, x, 420, 54, 1500, lg(g, x, 0, x + 54, 0, '#a8623c', '#5c3028'), 14, INK, 8); for (const y of [480, 640, 800]) box(g, 290, y, 510, 60, '#8a4e34', 12, INK, 7); path(g, 'M210 1180 H880 L960 1380 H130 Z', lg(g, 0, 1180, 0, 1380, '#c87a4a', '#7a4430'), INK, 9); box(g, 130, 1380, 830, 50, '#5c3028', 8, INK, 8); rim(g, q => at(q, 545, 1080, () => { envelope(q, { ...old, w: 620, h: 400 }); at(q, -10, 130, () => mark(q, 'НЕ ПРОПУЩЕНО', '#d8283a', 1), -.08, .74); }, -.07)); g.restore();
  },
  knew(g, { t, T }) { g.save(); push(g, 1 + t * .08); kitchen(g, { open: 1, blur: 18 }); dark(g, .7); byCandle(g, T, 200, 1250); rim(g, q => at(q, 590, 920, () => kolya(q, { dir: -1, look: [-.1, lerp(.8, 0, ease(t, .5, .8))], fear: .6, sweat: .5 }), 0, 2.5), { rim: '#ffc060' }); g.restore(); },
  env(g, { t, T, names }) { const k = ease(t, names - .15, names + .35); found(g, T, lerp(1.6, 1.0, k) + t * .015, lerp(800, 540, k), lerp(920, 850, k), () => {}); if (k > .9) glow(g, 420, 900, 500, '#ffd23e', .18); },
  seal2(g, { t, T, mine }) { const b = t > mine && t < mine + .25 ? Math.sin((t - mine) * 80) * 9 : 0; g.save(); g.translate(b, 0); found(g, T, 1.0 + ease(t, .1, mine) * .12 + ease(t, mine, mine + .2) * .1, 530, 1080); g.restore(); glow(g, 540, 1000, 800, '#ff3a3a', .2 + .15 * ease(t, mine, mine + .2)); },
  sign(g, { t, T }) { const k = ease(t, .1, .7); top(g, T, () => at(g, 540, 850, () => { box(g, -620, -420, 1240, 840, '#e4d0a4', 0, INK, 8); at(g, -20, -210, () => mark(g, 'НЕ ПРОПУЩЕНО', '#d8283a', 1), -.05, 1.15); hw(g, 'цензор', -470, 60, 74, '#5a4a6a'); hw(g, 'Н. Котов', -200, 60, 144, '#28346e'); path(g, 'M-190 142 q140 36 280 -4 t210 -26', null, '#28346e', 8); g.strokeStyle = '#e01c30'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.ellipse(75, 70, 330, 138, -.03, -1.2, -1.2 + k * 6.5); g.stroke(); }, .02, 1 + t * .04), { x: 160, y: 300, amb: '#7a70ac' }); },
  blank(g, { t, T }) { // тысячи одинаковых писем
    near(g, T, q => kolya(q, { dir: 1, look: [Math.sin(t * 5) * .8, -.1], sad: 1, fear: .3 }), { s: 1.5, y: 820, amb: '#5a5aa0' }); for (let i = 0; i < 44; i++) { const z = .35 + (i % 4) * .13, x = (i * 397) % 1240 - 70, y = ((i * 531) % 2300 + t * 760 * z * 2) % 2300 - 200; if (Math.abs(x - 540) > 390) at(g, x, y, () => { envelope(g, { to: ['маме', 'Свете', 'отцу'][i % 3], from: ['Миши', 'Пети', 'Серёжи'][i % 3], stamp: 0 }); at(g, 0, 130, () => mark(g, 'НЕ ПРОПУЩЕНО', '#d8283a', 1), -.1, .8); }, Math.sin(i * 7 + t * 2) * .5, z); }
  },
  boy(g, { t, T, m }) { // 1989: пишет ночью на нарах
    g.save(); push(g, 1.02 + t * .04); barrack(g, 8); warm(g, T, { x: 540, y: 280, amb: '#5a64a8', c: '#b8ccff', a: .5 }); rim(g, q => at(q, 540, 860, () => serezha(q, { dir: 1, look: [.2, .8], sad: 1, fear: .4, mouth: m('b') * .7 }), .02, 1.5), { rim: '#b8d0ff' }); at(g, 520, 1610, () => { box(g, -330, -120, 660, 360, '#fff6e0', 6, INK, 7); for (let i = 0; i < 4; i++) line(g, [[-280, -60 + i * 64], [280, -60 + i * 64]], '#8ab0d088', 4); hw(g, L4[0], -280, -66, 62); }, -.04); g.restore(); rim(g, q => at(q, 640 + Math.sin(t * 13) * 14, 1600, () => { pen(q); at(q, 120, -60, () => grip(q, SKIN.warm), .5, .9); }), { rim: '#b8d0ff' });
  },
  sheet(g, { t, T, upto }) { const n = upto(T); g.save(); push(g, 1.1 + t * .015, 480, 800); top(g, T, () => at(g, 550, 860, () => letter(g, L4, { upto: n }), .025), { amb: '#7a7ab8', x: 200, y: 200, c: '#c8d8ff' }); g.restore(); const i = Math.min(3, Math.floor(n)), u = n - i; if (u > 0 && n < 4) rim(g, q => at(q, 170 + u * 540, 860 + (-528 + i * 116) * 1.1, () => { pen(q); at(q, 128, -80, () => grip(q, SKIN.warm), .5, 1.05); }, Math.sin(t * 40) * .02)); },
  scared(g, { t, T, m }) { // поднял глаза; по стене ползёт тень в фуражке: намёк на серию 3
    g.save(); push(g, 1 + t * .1); barrack(g, 14); g.save(); g.globalAlpha = .62 * ease(t, .3, 1.1); at(g, lerp(1250, 850, ease(t, .2, 1.5)), 760, () => path(g, 'M-330 1300 C-330 500 -260 380 -90 330 C-150 270 -170 160 -160 60 L-210 30 C-190 -90 -120 -150 10 -150 C150 -150 220 -90 220 20 L170 60 C180 170 150 270 90 330 C270 380 330 500 330 1300 Z', '#0a0c24')); g.restore(); warm(g, T, { x: 300, y: 260, amb: '#4a54a0', c: '#b8ccff', a: .4 }); rim(g, q => at(q, 440, 900, () => serezha(q, { dir: 1, look: [ease(t, 1, 1.3) * .8, 0], fear: 1, sad: .6, sweat: .8, mouth: m('b') * .7 }), 0, 1.95), { rim: '#b8d0ff' }); g.restore();
  },
  photo(g, { t, T }) { g.save(); push(g, 1 + t * .05); top(g, T, () => at(g, 540, 830, () => portrait(g, 700, 860, { smile: 1 }), -.05), { amb: '#8a80b4' }); g.restore(); at(g, 760, 1290, () => { box(g, -190, -70, 380, 140, '#fff4d8', 8, INK, 7); text(g, '19 лет', 0, 4, 92, '#a8303a'); }, .06, out(t, .15, .4)); },
  arch(g, { t, T }) { g.save(); push(g, 1.04 + t * .04); archive(g); g.restore(); dark(g, .6); const x = 330 + Math.sin(t * 2.2) * 160; glow(g, x, 520, 760, '#ffe8b0', .7); glow(g, x, 520, 300, '#fff6d8', .5); warm(g, T, { x, y: 520, amb: '#6a68a8', a: .25 }); rim(g, q => at(q, 590, 900, () => { kolya(q, { dir: -1, look: [-.7, -.3], fear: .4 }); arm(q, [-300, 480], [-420, 700], [-300, 420], 150, OL); path(q, 'M-360 350 L-460 230 L-350 170 L-270 320 Z', '#8a94a0', INK, 7); el(q, -408, 198, 66, 30, '#fff6d0', -.5, INK, 6); at(q, -300, 420, () => grip(q, SKIN.warm), 0, .9); }, 0, 1.35)); },
  mar(g, { t, T }) { // календарь 1989
    const leaf = (s, y, r) => at(g, 540, 850 + y, () => { box(g, -310, -360, 620, 760, lg(g, 0, -360, 0, 400, '#f8ecd0', '#d8bc90'), 8, INK, 8); text(g, '1989', 0, -270, 78, '#6a5a5a'); text(g, s, 0, 0, 400, '#28346e'); text(g, 'марта', 0, 280, 110, '#3a2a34'); }, r); archive(g, 14); dark(g, .5); warm(g, T, { x: 540, y: 200, amb: '#8a80b8' }); g.save(); push(g, 1 + t * .05); leaf('3', 0, -.02); g.restore(); box(g, 210, 440, 660, 60, '#5a3a34', 10, INK, 7);
  },
  bunk(g, { t, T }) { g.save(); push(g, 1.12 - t * .05, 540, 1000); barrack(g, 9, 1); bunk(g, 1130); g.restore(); warm(g, T, { x: 540, y: 260, amb: '#5a64a8', c: '#b8ccff', a: .4 }); at(g, 540, 640, () => { box(g, -230, -90, 460, 180, '#14101c', 12, '#e8303a', 9); text(g, '10 марта', 0, 6, 90, '#fff'); }, -.02, out(t, .05, .3)); },
  things(g, { t, T }) { // мать у ворот с коробкой
    g.save(); push(g, 1 + t * .05); gate(g); g.restore(); warm(g, T, { x: 540, y: 60, amb: '#a8a4cc', c: '#dfe8ff', a: .4 }); rim(g, q => at(q, 270, 800, () => { guard(q, { dir: 1, look: [.6, .5], sad: .5 }); }, 0, 1.2)); rim(g, q => { at(q, 700, 930, () => guest(q), .02, 1.08); at(q, 430, 1270, () => { box(q, -170, -120, 340, 240, '#b8895a', 6, INK, 8); path(q, 'M-170 -120 L-120 -170 H220 L170 -120 Z', '#d8a878', INK, 7); }, -.04); }, { rim: '#fff' }); snow(g, t, 90, .9);
  },
  box(g, { t, T }) { // всё письмо целиком: внимательный зритель прочитает первые буквы
    g.save(); push(g, 1.02 + t * .03); top(g, T, () => { at(g, 960, 1430, () => { path(g, 'M-150 30 C-150 -60 -90 -100 0 -100 C90 -100 150 -60 150 30 Z', '#3a3d4a', INK, 8); box(g, -160, 20, 320, 50, '#262833', 14, INK, 7); }, .2); at(g, 90, 1450, () => { el(g, 0, 0, 40, 60, '#c8ccd8', 0, INK, 7); box(g, -12, 50, 24, 190, '#c8ccd8', 8, INK, 6); }, -.5); at(g, 550, 1010, () => letter(g, L4), -.02); at(g, 1000, 200, () => envelope(g, { ...old, w: 520, h: 320 }), .3); }, { amb: '#9088bc' }); g.restore();
  },
  file(g, { t, T }) { const k = ease(t, .55, 1.15); g.save(); push(g, 1 + t * .03); top(g, T, () => at(g, 540, 860, () => { folder(g, k); }, -.02), { amb: '#8078b0' }); g.restore(); rim(g, q => { const x = lerp(960, 200, k); at(q, x, 1180, () => grip(q, SKIN.warm), -.2, 1.35); }); },
  orlov(g, { t, T, full }) { // первая страница дела
    g.save(); push(g, 1.04 + t * .05, 540, 1000); top(g, T, () => at(g, 540, 860, () => { folder(g, 1); at(g, -170, -250, () => portrait(g, 360, 440, { sad: .5 }), -.02); for (let i = 0; i < 4; i++) box(g, 60, -420 + i * 90, 280 - (i % 2) * 70, 26, '#b8a888', 6); const a = out(t, .1, .3), b = out(t, full, full + .25); at(g, 0, 140, () => text(g, 'ОРЛОВ', 6, 0, 172, '#c01830'), -.02, a); if (b > 0) at(g, 0, 310, () => text(g, 'Сергей, 1970 г. р.', 0, 0, 74, '#2a2030', 'center', '800'), -.02, b); }, -.02), { amb: '#7a70a8' }); g.restore(); glow(g, 540, 1000, 700, '#ff3a3a', .16);
  },
};
