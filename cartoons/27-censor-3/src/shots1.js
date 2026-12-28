// Чай в доме напротив, Коля в дверях, лицо Тамары, три чашки и нож.
import { el, lg, line, out, path } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { arm, grip, palm } from '../../warm/src/body.js';
import { CLOTH } from '../../warm/src/wear.js';
import { MU, OL, guest, kolya, vera } from '../../22-censor-1/src/people.js';
import { night, snow } from '../../22-censor-1/src/set.js';
import { cup, fence, house, shadow, street } from '../../22-censor-1/src/home.js';
import { guestFore } from '../../23-censor-2/src/base.js';
import { badge } from '../../23-censor-2/src/shots1.js';
import { FA, H, OLD, W, at, clamp, dark, ease, face, fore, glow, inside, lerp, push, red, rim, warm } from './base.js';
import { cloth, entry, knife, pie, tamara, teapot } from './tamara.js';
const shut = (q, c) => { q.globalCompositeOperation = 'source-atop'; q.fillStyle = c; q.fillRect(-1200, -1200, 3400, 3600); q.globalCompositeOperation = 'source-over'; };
export const holdCup = (q, x, y, T, c, P, from = [330, 900], s = 1) => { arm(q, [from[0], from[1]], [from[0] + 60, y + 260], [x + 60, y + 60], 120, c); at(q, x, y, () => { cup(q, T); at(q, 92, 4, () => grip(q, P), 0, .62); }, 0, s); };
export default {
  tea(g, { t, T }) { // дочь смеётся, гостья из дома напротив спиной к нам
    g.save(); push(g, 1.02 + t * .035); inside(g, T, 7); rim(g, q => at(q, 690, 770, () => { vera(q, { dir: -1, look: [-.5, .05], smile: 1, mouth: .15 + .3 * Math.abs(Math.sin(t * 9)) }); }, .03 * Math.sin(t * 5), 1.15)); cloth(g, 1400); at(g, 620, 1410, () => cup(g, T)); g.restore(); guestFore(g, 200 + t * 10, 1010, 1.28);
  },
  killed(g, { t, T, m }) { // Коля за окном, в снегу
    g.save(); push(g, 1.02 + t * .07, 540, 860); street(g); night(g, T, 540, 900, { r: 1100, c: '#c8925a', amb: '#5a60a4', k: .15, tint: .2 }); rim(g, q => at(q, 540, 900, () => kolya(q, { dir: 1, look: [.05, .1], fear: .9, sad: 1, sweat: .6, mouth: m('k') * .7 }), 0, 1.95), { rim: '#ffc870' }); snow(g, t, 60, .9); for (const [a, b, w] of [[[968, -40], [968, 1960], 40], [[-40, 250], [1120, 250], 34]]) { line(g, [a, b], INK, w + 14); line(g, [a, b], '#cfc8d8', w); } glow(g, 540, 1900, 1000, '#ffb860', .4); g.restore(); red(g, .16);
  },
  smile(g, { t, T }) { // чужая рука на её плече
    face(g, T, t, q => vera(q, { dir: -1, look: [-.35, .05], smile: 1 }), { x: 500, s: 1.75, r: .03 }); rim(g, q => { const x = lerp(1160, 860, out(t, 0, .5)); arm(q, [1500, 1500], [1330, 1420], [x + 90, 1500], 170, CLOTH.coat); at(q, x, 1490, () => grip(q, OLD), -.35, 1.25); }); red(g, .16 * ease(t, .2, .6), 1000, 1300);
  },
  house(g, { t, T }) { g.save(); push(g, 1.04 + t * .12, 380, 950); street(g); house(g, 540, 1240, 1.25, { n: 2, lit: 1, fig: (x, y, w) => { shadow(g, .66)(x - 50, y + 10, w); shadow(g, .9)(x + 42, y + 10, w); } }); fence(g, 1250); g.restore(); snow(g, t); night(g, T, 330, 1000, { r: 900, c: '#a87a4a', k: .3, tint: .28 }); badge(g, 'СЕРИЯ 3', t, 300); },
  door(g, { t, T }) { g.save(); push(g, 1.02 + t * .16, 540, 1000); entry(g, ease(t, 0, .9)); g.restore(); snow(g, t, 80, .85, 160); warm(g, T, { x: 540, y: 900, amb: '#8a84b8', a: .3 }); },
  waited(g, { t, T }) { // третий стул пуст, третья чашка уже стоит
    g.save(); push(g, 1 + t * .07, 540, 1100); inside(g, T, 6); rim(g, q => at(q, 800, 830, () => vera(q, { dir: -1, look: [.3, 0], smile: .8 }), 0, .92)); rim(g, q => at(q, 255, 850, () => guest(q), 0, .98)); cloth(g, 1300); at(g, 270, 1330, () => cup(g, T)); at(g, 830, 1330, () => cup(g, T + 1)); at(g, 540, 1500, () => cup(g, T + 2), 0, 1.35); g.restore(); glow(g, 540, 1470, 330, '#ffd23e', .3 * ease(t, .2, .6));
  },
  dad(g, { t, T, m }) { face(g, T, t, q => { vera(q, { dir: -1, look: [-.1, 0], smile: 1, mouth: m('v') }); arm(q, [300, 640], [420, 420], [330, 180], 118, MU); at(q, 326, 90, () => palm(q, FA, -1), .16 * Math.sin(t * 12), .62); }, { x: 470, y: 850, s: 1.45, r: .02 * Math.sin(t * 6), blur: 11 }); cloth(g, 1590); },
  turn(g, { t, T }) { // платок медленно поворачивается
    const a = ease(t, .45, .95), b = ease(t, .95, 1.4); g.save(); push(g, 1.02 + t * .06); inside(g, T, 13, { amb: '#5e5488' }); g.save(); g.translate(540, 880); g.scale(t < .95 ? 1 - .32 * a : .68 + .32 * b, 1); g.translate(-540, -880); rim(g, q => at(q, 540, 900, () => { t < .95 ? guest(q) : tamara(q, { dir: 1, look: [0, 0], sad: 0 }); shut(q, `rgba(12,8,30,${t < .95 ? .1 + .75 * a : .86})`); }, 0, 1.75), { rim: '#ffb870' }); g.restore(); g.restore();
  },
  monster(g, { t, T }) { // таким он её представлял
    g.save(); push(g, 1.1 + t * .16, 560, 840); inside(g, T, 16, { amb: '#4a2c5a' }); dark(g, .5, '#3a0c2a'); rim(g, q => at(q, 540, 900, () => { tamara(q, { dir: 1, look: [0, 0], sad: 0, rage: 1 }); shut(q, 'rgba(10,6,24,.9)'); }, .01 * Math.sin(t * 30), 1.9), { rim: '#ff5a4a' }); for (const [x, s] of [[673, 1], [487, .95]]) { glow(g, x, 848, 120, '#ff2a2a', .9); el(g, x, 850, 30 * s, 11, '#ffd0c0'); } g.restore(); red(g, .3, 540, 1300);
  },
  mom(g, { t, T }) { const k = 1 - ease(t, 0, .35); face(g, T, t, q => tamara(q, { dir: 1, look: [.05, 0], sad: 1, smile: .15, blink: t > .95 && t < 1.07 }), { s: 1.9, y: 890, z: .03 }); g.fillStyle = `rgba(255,236,200,${.85 * k})`; g.fillRect(0, 0, W, H); },
  sit(g, { t, T, m }) { g.save(); push(g, 1 + t * .03); inside(g, T, 10); rim(g, q => { at(q, 430, 830, () => tamara(q, { dir: 1, look: [.2, .05], sad: .35, mouth: m('t') * .8 }), 0, 1.4); arm(q, [150, 1500], [420, 1540], [lerp(520, 700, out(t, 0, .5)), 1320], 150, CLOTH.coat); at(q, lerp(560, 760, out(t, 0, .5)), 1290, () => palm(q, OLD), 1.2, .85); }); g.restore(); cloth(g, 1600); },
  stale(g, { t, T }) { g.save(); push(g, 1.04 + t * .06, 540, 1000); inside(g, T, 18); cloth(g, 1120); at(g, 520, 1020, () => cup(g, T), 0, 3.1); g.restore(); glow(g, 520, 700, 460, '#ffd8a0', .3); },
  three(g, { t, T }) { g.save(); push(g, 1.02 + t * .1, 540, 1050); inside(g, T, 16); cloth(g, 930); [[230, 1040, 1.25], [850, 1040, 1.25], [540, 1290, 1.7]].forEach(([x, y, s], i) => { const k = out(t, i * .16, i * .16 + .22); if (k > 0) at(g, x, y - (1 - k) * 120, () => cup(g, T + i), 0, s); }); g.restore(); },
  poured(g, { t, T }) { const k = ease(t, 0, .25) - ease(t, .75, 1); g.save(); push(g, 1.03 + t * .05, 540, 1100); inside(g, T, 18); cloth(g, 1200); at(g, 500, 1130, () => cup(g, T), 0, 2.7); if (k > .5) { line(g, [[508, 528], [500, 1000]], '#6a2e1c', 26); line(g, [[508, 528], [500, 1000]], '#c8743a', 14); } rim(g, q => at(q, 860, 540 - (1 - k) * 260, () => { teapot(q); at(q, -245, 20, () => grip(q, OLD), 0, 1.1); }, -.32 * k, -1, 1)); g.restore(); red(g, .15); },
  knife(g, { t, T }) { g.save(); push(g, 1.05 + t * .16, 560, 1200); inside(g, T, 18, { amb: '#6a5a90' }); cloth(g, 860); at(g, 420, 960, () => pie(g, 1), 0, 1.15); at(g, 420, 1270, () => knife(g, clamp(t / .5)), -.1, 1.2); g.restore(); red(g, .2, 900, 1300); },
  near(g, { t, T }) { // рука Веры в сантиметре от лезвия
    g.save(); push(g, 1.18 + t * .13, 700, 1200); inside(g, T, 18, { amb: '#6a5a90' }); cloth(g, 860); at(g, 420, 960, () => pie(g, 1), 0, 1.15); at(g, 330, 1270, () => knife(g, .2 + .5 * clamp(t)), -.1, 1.3); rim(g, q => { arm(q, [1300, 1700], [1190, 1420], [960, 1300], 150, MU); at(q, 890, 1270 + Math.sin(t * 9) * 6, () => grip(q, FA), .1, .95); }); g.restore(); red(g, .28, 760, 1250);
  },
  blind(g, { t, T }) { g.save(); push(g, 1.02 + t * .04); inside(g, T, 11); rim(g, q => { at(q, 600, 820, () => vera(q, { dir: -1, look: [-.3, .1], smile: 1, mouth: Math.abs(Math.sin(t * 7)) * .22 }), .03 * Math.sin(t * 4), 1.45); }); cloth(g, 1540); g.restore(); fore(g, a => at(a, 160, 1720, () => knife(a), -.25, 1.6), 7, .8); red(g, .14, 200, 1700); },
};
