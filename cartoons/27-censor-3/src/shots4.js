// Не туда пошёл. Чай у начальника, ключ в замке, газета, линейка, записка Веры, титр с выбором.
import { box, el, lg, line, out, text } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { arm, grip } from '../../warm/src/body.js';
import { OL, boss, kolya } from '../../22-censor-1/src/people.js';
import { letter, ruler } from '../../22-censor-1/src/paper.js';
import { corridor, desk, felt, lamp, snow } from '../../22-censor-1/src/set.js';
import { cup } from '../../22-censor-1/src/home.js';
import { gate } from '../../23-censor-2/src/place.js';
import { L4, L5 } from '../../23-censor-2/src/letters.js';
import { H, W, at, clamp, covered, dark, ease, face, glow, jolt, lerp, office2, push, red, rim, top, warm } from './base.js';
import { door, keyhole, news, sign } from './chief.js';
import { holdCup } from './shots1.js';
const DAY = office2(1), EVE = office2(0), DUSK = { amb: '#6a5e94' }, INKV = '#7a2a5a';
const under = (g, T, z, fn, o = {}) => { g.save(); push(g, z); top(g, T, fn, { x: 200, y: 220, ...DUSK, ...o }); g.restore(); };
const vnote = (g, o = {}) => letter(g, L5, { ink: INKV, ...o });
export default {
  road(g, { t, T }) { // указатель: прокуратура направо, колония налево
    const k = ease(t, 1.25, 1.6); g.save(); push(g, 1.02 + t * .04, 540, 700); gate(g); g.restore(); warm(g, T, { x: 540, y: 60, amb: '#a09cc8', c: '#dfe8ff', a: .4 }); g.save(); push(g, 1.02 + t * .03, 540, 700); sign(g, k); g.restore(); rim(g, q => at(q, 540, 1180, () => kolya(q, { dir: k < .5 ? 1 : -1, look: [k < .5 ? .5 : -.5, -.5], sad: .6 }), 0, 1.15), { rim: '#fff' }); snow(g, t, 90, .9);
  },
  went(g, { t, T }) { g.save(); push(g, 1 + t * .22, 540, 800); corridor(g, 12); door(g); g.restore(); warm(g, T, { x: 540, y: 60, amb: '#8a80ac' }); },
  eyes(g, { t, T }) { face(g, T, t, q => kolya(q, { dir: 1, look: [0, 0], rage: .45, sad: .2 }), { s: 2.2, y: 900, z: .07, bg: (g, T, b, o) => { corridor(g, b); warm(g, T, { x: 540, y: 100, amb: '#7470a8', ...o }); } }); },
  tea3(g, { t, T, m }) { const k = out(t, .15, .7); g.save(); push(g, 1.02 + t * .04); DAY(g, T, 9); rim(g, q => at(q, 470, 760, () => boss(q, { dir: 1, look: [.1, .05], smile: 1, mouth: m('b') }), 0, 1.25)); desk(g, 1380); rim(g, q => holdCup(q, lerp(900, 720, k), lerp(1500, 1300, k), T, OL, SKIN.warm, [1150, 1700], 1.35)); g.restore(); },
  letter(g, { t, T }) { // письмо ложится рядом с газетой: её заметки можно прочитать
    const k = out(t, .1, .6); g.save(); push(g, 1.06 + t * .035, 620, 860); top(g, T, () => { at(g, 580, 660, () => news(g), .03, .98); at(g, lerp(-600, 400, k), 1620, () => { letter(g, L4); at(g, 0, 640, () => grip(g, SKIN.warm), 1.4, 1.5); }, -.1, .62); }, { x: 860, y: 200, amb: '#a89cb4' }); g.restore();
  },
  calm(g, { t, T }) { face(g, T, t, q => boss(q, { dir: 1, look: [.05, lerp(.8, 0, ease(t, .45, .8))], smile: .7 }), { s: 1.8, y: 960, bg: DAY, z: .05 }); },
  stood(g, { t, T }) { const k = out(t, 0, .5); g.save(); push(g, 1.02 + k * .05, 540, 1100); DAY(g, T, 12); rim(g, q => at(q, 540, lerp(1240, 640, k), () => boss(q, { dir: -1, look: [-.1, .3], smile: .3 }), 0, 1.35)); desk(g, 1500); g.restore(); glow(g, 540, 1900, 900, '#1a0c2a', .5); },
  lock(g, { t, T }) { const k = ease(t, .3, .72); g.save(); g.translate(jolt(t - .7, 12, .25), 0); push(g, 1.02 + t * .06, 540, 960); keyhole(g, k); rim(g, q => { const a = k * 1.5, x = 560 + Math.sin(a) * 300, y = 978 + Math.cos(a) * 300; arm(q, [1400, 1900], [1300, 1600], [x + 100, y + 60], 190, OL); at(q, x, y, () => grip(q, SKIN.warm), lerp(.2, -.7, k), 1.25); }); g.restore(); warm(g, T, { x: 240, y: 260, amb: '#8a7098' }); },
  ask2(g, { t, T, m }) { face(g, T, t, q => boss(q, { dir: -1, look: [lerp(-.5, 0, ease(t, .5, .9)), 0], smile: .35 * (1 - ease(t, 1, 2)), mouth: m('b') * .85 }), { s: 1.8, y: 960, bg: EVE, z: .06 }); red(g, .12, 1000, 700); },
  none(g, { t, T, m }) { face(g, T, t, q => kolya(q, { dir: 1, look: [lerp(0, .5, ease(t, .5, .8)), 0], fear: .8, sweat: 1, mouth: m('k') * .6 }), { s: 1.95, y: 890, bg: EVE, z: .06 }); },
  paper(g, { t, T }) { // газета поднимается, под ней дерево линейки
    const k = ease(t, .55, 1.6); under(g, T, 1.03 + t * .03, () => { at(g, 560, 900, () => vnote(g, { dim: .3 }), .03, .8); at(g, 330, 900, () => ruler(g, 1300, 180), .04); at(g, lerp(560, 640, k), lerp(850, -260, k), () => { news(g); at(g, 402, 300, () => grip(g, SKIN.warm), 0, 1.4); }, lerp(-.02, .2, k), 1.16); });
  },
  ruler2(g, { t, T }) { under(g, T, 1.16 + t * .08, () => { at(g, 560, 900, () => vnote(g, { dim: .3 }), .03, .8); at(g, 330, 900, () => ruler(g, 1300, 180), .04); }); glow(g, 380, 860, 560, '#ffd23e', .22); },
  same(g, { t, T }) { const k = out(t, .1, .5); g.save(); push(g, 1.02 + t * .06); EVE(g, T, 15); rim(g, q => at(q, 480, 860, () => kolya(q, { dir: 1, look: [.5, .3], fear: 1, sweat: 1, mouth: .2 }), 0, 1.8)); rim(g, q => at(q, 850, lerp(2500, 1180, k), () => { at(q, -90, 0, () => ruler(q, 1150, 170)); at(q, 0, 330, () => grip(q, SKIN.warm), 0, 1.5); }, .08)); g.restore(); },
  note(g, { t, T }) { const n = clamp(t / .5) * 7; g.save(); g.translate(jolt(t, 14), 0); push(g, 1.2 + t * .07, 280, 760); top(g, T, () => at(g, 550, 860, () => covered(g, L5, 1, n, { tone: '#ff5a4a', ink: INKV })), { amb: '#6a5e9c' }); g.restore(); red(g, .26, 200, 900); },
  lie(g, { t, T, m }) { face(g, T, t, q => boss(q, { dir: -1, look: [0, 0], smile: .8 * (1 - ease(t, 1.1, 1.8)), rage: .5 * ease(t, 1.1, 1.8), mouth: m('b') * .8 }), { s: 2.1, y: 1010, bg: EVE, z: .06, rm: { rim: '#ff8a6a' } }); red(g, .24, 1000, 900); },
  off(g, { t, T }) { // рука тянется к лампе, щелчок, темнота
    const on = t < .85 ? 1 : t < .9 ? .3 : t < .95 ? .8 : 0, k = out(t, .1, .7); g.save(); push(g, 1.04 + t * .02); EVE(g, T, 13); rim(g, q => at(q, 330, 830, () => boss(q, { dir: 1, look: [.2, 0], rage: .4 }), 0, 1.25), { rim: on ? '#ffd9a0' : '#5a6ac0' }); desk(g, 1360); lamp(g, 790, 1440, 1.25); rim(g, q => { const x = lerp(1300, 880, k); arm(q, [330, 1800], [600, 1720], [lerp(420, 720, k), 1500], 150, OL); at(q, lerp(480, 780, k), 1440, () => grip(q, SKIN.warm), 0, 1); }); g.restore(); if (on) glow(g, 790, 1190, 900, '#ffd8a0', .4 * on); dark(g, lerp(.94, 0, on), '#04040e'); if (!on) for (const x of [365, 243]) el(g, x + t * 2, 800, 7, 7, '#cfe0ffcc');
  },
  title(g, { t }) { // выбор для комментариев и подсказка про газету
    g.fillStyle = '#0a0812'; g.fillRect(0, 0, W, H); snow(g, t + 5, 40, .35); const a = out(t, .1, .4), n = i => out(t, .6 + i * .3, .85 + i * .3), q = out(t, 1.7, 1.95); glow(g, 540, 700, 800, '#ff5a3a', .1 * a); g.save(); g.globalAlpha = clamp(a); text(g, 'ТЫ БЫ СКАЗАЛ,', 540, 420, 104, '#fff4e0'); text(g, 'КТО ВИДЕЛ?', 540, 552, 130, '#ffd23e'); g.restore();
    [['1', 'СКАЗАЛ БЫ', '#ffd23e'], ['2', 'МОЛЧАЛ БЫ', '#4ae08a']].forEach(([d, s, c], i) => at(g, 540, 760 + i * 170, () => { box(g, -400, -70, 800, 140, '#1c1730', 34, c, 8); text(g, d, -320, 5, 104, c); text(g, s, 60, 5, 78, '#fff'); }, 0, n(i))); at(g, 540, 1130, () => { box(g, -430, -76, 860, 152, '#e8303a', 76); text(g, 'ФИНАЛ — СКОРО', 0, 6, 80, '#fff'); }, 0, n(2)); g.save(); g.globalAlpha = clamp(q); text(g, 'В газете тоже спрятано слово.', 540, 1300, 54, '#fff', 'center', '800'); text(g, 'Кто нашёл?', 540, 1376, 64, '#ffd23e'); g.restore();
  },
};
