// Начальник проверяет письмо сам и сам ставит печать. Вера ищет послание и находит шесть пропущенных букв.
import { box, el, line, out, path } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { fist, grip, palm } from '../../warm/src/body.js';
import { boss, kolya, vera } from '../../22-censor-1/src/people.js';
import { envelope, letter, mark, pen, ruler, stamper } from '../../22-censor-1/src/paper.js';
import { desk } from '../../22-censor-1/src/set.js';
import { cup, kitchen, table } from '../../22-censor-1/src/home.js';
import { FA, H, W, at, clamp, covered, ease, face, glow, jolt, lerp, office2, push, red, rim, top, warm } from '../../27-censor-3/src/base.js';
import { tamara } from '../../27-censor-3/src/tamara.js';
import { G, con, jail } from './props.js';
import { L6, typos } from './letters.js';
import timing from '../out/timing.js';
const R = timing.reveal, EVE = office2(0), DAY = office2(1), at0 = i => timing.lines[i].words[0].t, DUSK = { amb: '#8a80b0' };
export const home = (g, T, blur = 11, o = {}) => { kitchen(g, { open: 1, blur }); warm(g, T, { x: 800, y: 130, amb: '#b49cb4', ...o }); };
const H1 = { bg: home }, pop = (T, a, d, n) => clamp((T - a) / d, 0, 1) * n;
const tears = (q, t) => { for (const [x, d] of [[-70, 0], [52, .35]]) { const u = (t * .8 + d) % 1; el(q, x, 10 + u * 130, 13, 18, '#a8dcff', 0, INK, 4); line(q, [[x, 0], [x, 10 + u * 120]], '#cfeaff88', 8); } };
const sheetHold = (q, T, fn, x, y, s) => at(q, x, y, () => { fn(); at(q, 440, 260, () => grip(q, FA), 0, 1.7); at(q, -440, 260, () => grip(q, FA), 0, -1.7, 1.7); }, .012 * Math.sin(T * 3), s);
export default {
  read(g, { t, T }) { // линейка начальника: первые буквы дают «скучаю»
    const k = ease(t, 0, .5), a = at0(24), n = pop(T, a - .1, 1.1, 6); g.save(); push(g, 1.12 + k * .06 + t * .012, 300, 780); top(g, T, () => at(g, 550, 860, () => covered(g, L6, k, n, { tone: '#ff8a5a' })), { x: 200, y: 220, ...DUSK }); g.restore(); red(g, .12, 200, 900);
  },
  errs(g, { t, T, m }) { face(g, T, t, q => boss(q, { dir: 1, look: [.05, t < 1.6 ? .7 : 0], smile: .9, mouth: m('b') * .9 }), { s: 1.85, y: 980, bg: EVE, z: .04 }); },
  shake(g, { t, T, m }) { face(g, T, t, q => con(q, { dir: 1, look: [.1, lerp(.6, 0, ease(t, .5, .9))], fear: .6, sad: .4, sweat: 1, mouth: m('k') * .6 }), { s: 2, y: 890, x: 540 + Math.sin(t * 40) * 2.5, bg: EVE, z: .06 }); },
  stamp(g, { t, T }) { const h = 1.35, u = t - h, y = u < 0 ? lerp(900, 1340, clamp((t - h + .16) / .16) ** 2) : 1340 - ease(u, .3, .7) * 260; g.save(); g.translate(jolt(u, 16, .3), 0); push(g, 1.02 + t * .03); EVE(g, T, 12); rim(g, q => at(q, 440, 740, () => boss(q, { dir: 1, look: [.3, .8], smile: .8 }), .02, 1.25)); desk(g, 1380); at(g, 640, 1540, () => { envelope(g, { to: 'Вере', from: 'Котова', w: 760, h: 420 }); if (u > 0) at(g, 0, 60, () => mark(g, 'ПРОПУЩЕНО', '#1f8a4a', 1), -.06, 1); }, .03, 1, .7); rim(g, q => at(q, 700, y, () => { stamper(q); at(q, 0, -110, () => fist(q), 0, .95); }, -.05, 1.15)); g.restore(); },
  passed(g, { t, T }) { g.save(); g.translate(jolt(t, 14), 0); push(g, 1.15 + t * .1); top(g, T, () => at(g, 540, 860, () => { envelope(g, { to: 'Вере', from: 'Котова', w: 980, h: 680 }); at(g, 0, 60, () => mark(g, 'ПРОПУЩЕНО', '#1f8a4a', 1), -.08, 1.55); }, -.03), { x: 200, y: 220, amb: '#8a86a8' }); g.restore(); glow(g, 540, 900, 700, '#6affa0', .16); },
  home(g, { t, T, m }) { // Вера читает вслух, рядом Тамара
    g.save(); push(g, 1.02 + t * .02); home(g, T, 8); rim(g, q => at(q, 840, 760, () => tamara(q, { dir: -1, look: [-.4, .3], sad: .5 }), 0, .98)); rim(g, q => at(q, 370, 800, () => vera(q, { dir: 1, look: [.1, .85], sad: .5, mouth: m('v') }), .02, 1.22)); table(g, 1500); rim(g, q => sheetHold(q, T, () => letter(q, L6), 390, 1450, .52)); at(g, 890, 1520, () => cup(g, T), 0, 1.1); g.restore();
  },
  all(g, { t, T, m }) { face(g, T, t, q => vera(q, { dir: 1, look: [.35, -.1], sad: 1, mouth: m('v') }), { ...H1, s: 1.85, y: 870 }); },
  tam(g, { t, T, m }) { g.save(); push(g, 1.02 + t * .03); home(g, T, 12); rim(g, q => at(q, 450, 860, () => tamara(q, { dir: 1, look: [.2, 0], sad: .4, mouth: m('t') * .8 }), 0, 1.5)); const k = out(t, 1.3, 1.8); if (k > 0) rim(g, q => at(q, 870, lerp(2500, 1230, k), () => { at(q, -90, 0, () => ruler(q, 1100, 160)); at(q, 0, 330, () => grip(q, FA), 0, 1.4); }, .1)); g.restore(); },
  miss(g, { t, T }) { const k = ease(t, 0, .45), n = pop(T, at0(37) - .1, .8, 6); g.save(); push(g, 1.1 + k * .06 + t * .012, 300, 780); top(g, T, () => at(g, 550, 860, () => covered(g, L6, k, n, { tone: '#9ad0ff' })), { amb: '#a894b0' }); g.restore(); },
  cry(g, { t, T }) { face(g, T, t, q => { vera(q, { dir: 1, look: [0, .5], sad: 1, blink: t > .7 }); tears(q, t); }, { ...H1, s: 2, y: 880 }); glow(g, 540, 1800, 900, '#6a90ff', .18); },
  wait(g, { t, T, m }) { const k = ease(t, .15, .5); face(g, T, t, q => { vera(q, { dir: 1, look: [.05, lerp(.6, 0, k)], fear: .4 * k, sad: 1 - k * .8, mouth: m('v') }); if (t < .9) tears(q, .5); }, { ...H1, s: 2.1, y: 890, z: .06 }); },
  fix(g, { t, T }) { // восемнадцать лет красной ручкой по чужим письмам
    g.save(); push(g, 1.02 + t * .04); top(g, T, () => { for (let i = 0; i < 5; i++) { const u = clamp(t * 2.2 - i * .75), z = out(u, 0, .6); if (z > 0) at(g, lerp(1500, [300, 760, 420, 700, 540][i], z), [560, 700, 980, 1120, 880][i], () => { letter(g, L6.map((s, j) => ['Здраствуй, мама.', 'Кормят харашо.', 'Приежай скорее.', 'Пришли сигорет.', 'Очень скучяю.', 'Целую крепко.'][(j + i) % 6])); for (let j = 0; j < 3; j++) line(g, [[-330 + j * 60, -490 + ((i + j * 2) % 6) * 116], [-120 + j * 70, -494 + ((i + j * 2) % 6) * 116]], '#e03a3a', 10); }, [-.16, .12, .06, -.1, .02][i], .74); } }, { amb: '#a894b0' }); rim(g, q => at(q, 640 + Math.sin(t * 12) * 60, 960 + Math.cos(t * 7) * 40, () => { pen(q); at(q, 120, -60, () => grip(q, SKIN.warm), .5, 1); }, 0, 1.3)); g.restore();
  },
  six(g, { t, T }) { g.save(); push(g, 1.06 + t * .03, 540, 700); top(g, T, () => at(g, 550, 860, () => typos(g, { red: clamp((t - .25) / 1.5) * 6 }), .01), { amb: '#a090b0' }); g.restore(); },
  gaps(g, { t, T, m }) { face(g, T, t, q => vera(q, { dir: 1, look: [.05, lerp(.5, 0, ease(t, .2, .5))], fear: .5, smile: .2, mouth: m('v') }), { ...H1, s: 2.05, y: 890, z: .07 }); },
  spell(g, { t, T }) { const n = R.reduce((s, q) => s + clamp((T - q) / .14), 0); g.save(); g.translate(R.reduce((s, q) => s + jolt(T - q, 7, .15), 0), 0); push(g, 1.08 + t * .02, 540, 800); top(g, T, () => at(g, 550, 860, () => typos(g, { red: 6, n })), { amb: '#8a80b0' }); g.restore(); },
  jour(g, { t, T, m }) { g.save(); push(g, 1.05 + t * .06); home(g, T, 13); rim(g, q => at(q, 860, 900, () => tamara(q, { dir: -1, look: [-.4, 0], fear: .8 }), 0, 1.15)); rim(g, q => at(q, 390, 830, () => vera(q, { dir: 1, look: [.05, 0], fear: .8, smile: .4, mouth: m('v') }), 0, 1.5)); g.restore(); glow(g, 540, 700, 900, '#ffe8a0', .25 * (1 - ease(t, 0, .6))); },
};
