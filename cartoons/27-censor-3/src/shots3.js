// Линейка и «ХОЗЯИН», начальник в 1989-м, Граф пьёт с ним чай, просьба Тамары.
import { box, el, lg, out, path, text } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { arm, fist, grip } from '../../warm/src/body.js';
import { BL, OL, PALE, boss, graf, kolya } from '../../22-censor-1/src/people.js';
import { envelope, letter, mark, ruler, stamper } from '../../22-censor-1/src/paper.js';
import { desk, office } from '../../22-censor-1/src/set.js';
import { cup } from '../../22-censor-1/src/home.js';
import { cell } from '../../23-censor-2/src/place.js';
import { L4 } from '../../23-censor-2/src/letters.js';
import { H, W, at, clamp, covered, dark, ease, face, glow, inside, jolt, lerp, office2, push, red, rim, top, warm } from './base.js';
import { tamara } from './tamara.js';
import { young } from './chief.js';
import { holdCup } from './shots1.js';
import timing from '../out/timing.js';
const R = timing.reveal, lit = T => R.reduce((s, q) => s + clamp((T - q) / .12), 0), LOW = { amb: '#7068a4' }, G = { rim: '#cfe0ff' };
const old = { to: 'маме', from: 'Серёжи', w: 700, h: 460, tone: ['#ecdcb8', '#d8c090', '#a88a60'] };
const jail = (g, T, blur) => { cell(g, blur); warm(g, T, { x: 800, y: 260, amb: '#6a70a8', c: '#cfe0ff' }); };
const past = g => { g.save(); g.globalCompositeOperation = 'color'; g.globalAlpha = .34; g.fillStyle = '#b8864a'; g.fillRect(-200, -200, W + 400, H + 400); g.restore(); at(g, 210, 250, () => { box(g, -130, -58, 260, 116, '#14101ccc', 16, '#ffd23e', 6); text(g, '1989', 0, 5, 88, '#ffd23e'); }); }; // метка прошлого
export default {
  pocket(g, { t, T }) { const k = out(t, .1, .55); g.save(); push(g, 1 + t * .04); inside(g, T, 13, { amb: '#6a5a90' }); rim(g, q => at(q, 540, 740, () => kolya(q, { dir: 1, look: [.1, .8], sad: .8, fear: .4 }), 0, 1.45)); rim(g, q => at(q, 560, lerp(2000, 1250, k), () => { envelope(q, old); at(q, -10, 150, () => mark(q, 'НЕ ПРОПУЩЕНО', '#d8283a', 1), -.08, .8); at(q, 372, 60, () => grip(q, SKIN.warm), 0, 1.05); }, -.06)); g.restore(); },
  rule(g, { t, T }) { const k = ease(t, .1, .8); g.save(); push(g, 1.04 + t * .04); top(g, T, () => { at(g, 550, 860, () => letter(g, L4), .02); at(g, lerp(1300, 930, k), 860, () => { ruler(g); at(g, 200, 260, () => grip(g, SKIN.warm), 0, 1.35); }, lerp(.4, .06, k)); }, LOW); g.restore(); },
  rows(g, { t, T }) { const k = ease(t, 0, .45), n = lit(T); g.save(); push(g, 1.12 + k * .1, 260, lerp(500, 720, n / 6)); top(g, T, () => at(g, 550, 860, () => covered(g, L4, k, n, { tone: n > 5.5 ? '#ff5a4a' : '#ffd23e' }), .02 * (1 - k)), LOW); g.restore(); },
  master(g, { t, T }) { g.save(); g.translate(jolt(t, 12), 0); push(g, 1.5 + t * .12, 150, 620); top(g, T, () => at(g, 550, 860, () => covered(g, L4, 1, 6, { tone: '#ff5a4a' })), { amb: '#6a5e9c' }); g.restore(); red(g, .3, 200, 900); },
  chief(g, { t, T }) { // снизу вверх, козырёк закрывает глаза тенью
    g.save(); push(g, 1.02 + t * .06, 540, 760); office2(0)(g, T, 15); rim(g, q => at(q, 540, 980, () => { boss(q, { dir: -1, look: [0, 0], smile: .7 }); q.globalCompositeOperation = 'source-atop'; const s = q.createLinearGradient(0, -200, 0, 120); s.addColorStop(0, '#0a0618e0'); s.addColorStop(1, '#0a061800'); q.fillStyle = s; q.fillRect(-500, -500, 1000, 760); q.globalCompositeOperation = 'source-over'; }, 0, 1.75), { rim: '#ff7a5a' }); g.restore(); red(g, .28, 900, 500);
  },
  recall(g, { t, T }) { const k = 1 - ease(t, 0, .3); face(g, T, t, q => kolya(q, { dir: 1, look: [Math.sin(t * 30) * .05, 0], fear: 1, sweat: 1, mouth: .15 }), { s: 2.05, y: 890, z: .12, amb: '#4e468a' }); g.fillStyle = `rgba(255,240,210,${.6 * k})`; g.fillRect(0, 0, W, H); },
  put(g, { t, T }) { // рука в погонах кладёт конверт на стол
    const k = out(t, .1, .8), o = ease(t, 1.3, 1.9); g.save(); push(g, 1.04 + t * .03); top(g, T, () => at(g, 540, lerp(100, 880, k), () => envelope(g, { ...old, w: 880, h: 580 }), .04), { amb: '#a08870' }); rim(g, q => { const y = lerp(-260, 700, k) - o * 900; arm(q, [1500, y - 900], [1250, y - 330], [820, y - 60], 200, OL); at(q, 740, y, () => grip(q, SKIN.warm), -.3, 1.35); }); past(g); g.restore();
  },
  order(g, { t, T, m }) { // встал за спиной, рука на плече
    g.save(); push(g, 1.02 + t * .04); office(g, { day: 1, blur: 12 }); warm(g, T, { x: 300, y: 140, amb: '#b09c90' }); rim(g, q => at(q, 730, 640, () => boss(q, { dir: -1, look: [-.3, .4], smile: .6, mouth: m('b') * .9 }), .04, 1.15)); rim(g, q => at(q, 330, 1010, () => young(q, { dir: 1, look: [.5, -.5], fear: .3 }), 0, 1.1)); rim(g, q => { arm(q, [985, 1120], [900, 1390], [585, 1325], 140, OL); at(q, 520, 1300, () => grip(q, SKIN.warm), -.2, 1.05); }); past(g); g.restore();
  },
  noask(g, { t, T }) { // послушно ставит печать
    const h = .75, u = t - h, y = u < 0 ? lerp(900, 1330, clamp((t - h + .16) / .16) ** 2) : 1330 - ease(u, .3, .7) * 260; g.save(); g.translate(jolt(u, 14, .25), 0); push(g, 1.02 + t * .04); office(g, { day: 1, blur: 13 }); warm(g, T, { x: 300, y: 140, amb: '#a89488' }); rim(g, q => at(q, 440, 740, () => young(q, { dir: 1, look: [.3, .8], sad: .2 }), .02, 1.35)); desk(g, 1380); at(g, 640, 1530, () => { envelope(g, { ...old, w: 760, h: 420 }); if (u > 0) at(g, 0, 60, () => mark(g, 'НЕ ПРОПУЩЕНО', '#d8283a', 1), -.06, .9); }, .03, 1, .7); rim(g, q => at(q, 700, y, () => { stamper(q); at(q, 0, -110, () => fist(q), 0, .95); }, -.05, 1.15)); past(g); g.restore();
  },
  graf(g, { t, T }) { g.save(); push(g, 1 + t * .06); jail(g, T, 14); rim(g, q => at(q, 520, 880, () => graf(q, { dir: 1, look: [lerp(.6, 0, ease(t, .6, 1)), 0], rage: .4 }), 0, 1.95), G); g.restore(); },
  tea2(g, { t, T }) { // двое за чаем: один знает, другой нет
    g.save(); push(g, 1.02 + t * .04); office2()(g, T, 10); rim(g, q => at(q, 270, 800, () => boss(q, { dir: 1, look: [.3, .1], smile: 1, mouth: Math.abs(Math.sin(t * 10)) * .4 }), 0, 1.02)); rim(g, q => at(q, 820, 830, () => graf(q, { dir: -1, look: [-.2, .1], smile: .15 }), 0, 1.08), G); desk(g, 1300); at(g, 330, 1340, () => cup(g, T), 0, 1.25); at(g, 760, 1340, () => cup(g, T + 1), 0, 1.25); g.restore();
  },
  waits(g, { t, T }) { g.save(); push(g, 1.04 + t * .1, 540, 800); office2(0)(g, T, 16); rim(g, q => at(q, 540, 860, () => graf(q, { dir: -1, look: [-.35, 0], rage: .6 }), 0, 2.15), G); rim(g, q => holdCup(q, 470, 1190, T, BL, PALE, [1050, 1700], 1.7)); g.restore(); red(g, .18); },
  need(g, { t, T, m }) { face(g, T, t, q => tamara(q, { dir: 1, look: [.12, 0], sad: .5, rage: .15, mouth: m('t') * .8 }), { s: 1.6, y: 840, x: 510, blur: 12, amb: '#7a6a98' }); },
  witness(g, { t, T, m }) { face(g, T, t, q => tamara(q, { dir: 1, look: [0, 0], rage: .35, mouth: m('t') * .8 }), { s: 2.3, y: 910, z: .08, amb: '#5e5088' }); },
};
