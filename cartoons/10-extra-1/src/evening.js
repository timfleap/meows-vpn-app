// Сумерки в большой комнате (машинка, заяц, загнутый палец) и вечер на кухне (полотенце на сухих руках).
import { at, clamp, ease, el, glow, lerp, lg, line, path } from '../../04-zero-gravity/src/kit.js';
import { dust } from '../../06-last-call/src/atmo.js';
import { CAST } from '../../extra/src/cast.js';
import { bust, hang } from '../../extra/src/figure.js';
import { floorKid, perch, squat, stand } from '../../extra/src/full.js';
import { car, hare } from '../../extra/src/furniture.js';
import { hand } from '../../extra/src/hand.js';
import * as K from '../../extra/src/kitchen.js';
import * as R from '../../extra/src/room.js';
import { actors, place, reach, view } from '../../extra/src/scene.js';
import { drop } from '../../extra/src/stage.js';
const L = (x, k = .7) => ({ x, k });
const room = (g, x, C, soft = 0) => { view(g, C); R.back(g, x.T, soft); if (!soft) R.wallclock(g, 4, 41, x.T); };
const done = (g, x) => { R.dusk(g); g.setTransform(1, 0, 0, 1, 0, 0); dust(g, x.T, 34, '#ffd9a0', .35); };
const bokeh = (g, t, X, Y, sp = 1) => { const c = ['#ffb765', '#7fb5ff', '#ffd98a', '#8fe0b0']; for (let i = 0; i < 16; i++) glow(g, X + Math.sin(i * 7.3) * 170 * sp, Y + Math.cos(i * 4.1) * 330 * sp, 34, c[i % 4], .55 * (.35 + .65 * (.5 + .5 * Math.sin(t * 1.6 + i * 1.7)))); };
const toy = q => at(q, 0, 40, () => hare(q, .95));
const misha = (q, t, st, o = {}) => place(q, 800, 1330, .6, () => floorKid(q, 'misha', t, { light: L(1), ...st }, { arms: [{ side: -1, to: [-46, 330], pose: 'grip', rot: -.6 }, { side: 1, to: [48, 320], pose: 'grip', rot: .5, item: () => {} }], ...o }));
const mishaHare = (q, t, st, o) => { misha(q, t, st, { ...o, arms: [] }); place(q, 800, 1530, .5, () => hare(q, 1)); place(q, 800, 1330, .6, () => bust(q, 'misha', t, { light: L(1), ...st }, { onlyArms: 1, arms: [{ side: -1, to: [-62, 336], pose: 'flat', rot: -.9 }, { side: 1, to: [62, 336], pose: 'flat', rot: .9 }], ...o })); };
const kos = (q, t, st, cx, x0 = 470) => { const X = (cx - x0) / .62; place(q, x0, 968, .62, () => perch(q, 'kostya', t, { light: L(1), ...st }, { swing: .8, arms: [{ side: -1, to: [-72, 410] }, { side: 1, to: [X, 372], pose: 'grip', rot: -.35 }] })); };
const roll = t => 588 + 52 * Math.sin(t * 2.6 - 1.2);
export default {
  car: { draw(g, x) { const { t, T, d, say, A } = x, k = ease(t, A(0) - .45, A(0) + .25), cx = roll(t), C = [lerp(600, 520, k), lerp(1190, 1055, k), lerp(3.1, 2.15, k) + t * .03]; room(g, x, C, 1); drop(g, cx, 1222, 60, 12, .6); actors(g, C, 'dusk', q => { place(q, cx, 1218, .72, () => car(q, 1, (cx - 588) * .06)); kos(q, T, { yaw: .36, look: k > .5 ? [.75, .15] : [.5, .8], pitch: .1 * (1 - k), smile: .5, m: say('kostya', 1.1) }, cx + 4); }); done(g, x); } },
  tree: { draw(g, x) { const { t, T, say, A } = x, C = [596, 1200, 1.08 + t * .012]; room(g, x, C); R.fir(g, T); drop(g, 800, 1712, 150, 34, .6); drop(g, 266, 1716, 150, 30, .6); actors(g, C, 'dusk', q => { place(q, roll(T) + 126, 1218, .6, () => car(q, 1)); kos(q, T, { yaw: t < A(1) - .2 ? .3 : -.35, look: t < A(1) - .2 ? [.4, .5] : [-.6, -.3], smile: .4, m: say('kostya', 1.1) }, roll(T) + 126, 590); mishaHare(q, T, { yaw: -.36, look: [-.7, -.3], noblink: 1 }, {}); place(q, 262, 706, .68, () => stand(q, 'sergey', T, { yaw: .5, look: [.6, .45], light: L(1), m: say('sergey') }, { arms: hang })); }); done(g, x); } },
  squat: { draw(g, x) { const { t, T, say } = x, C = [628, 1300, 1.62 + t * .02]; room(g, x, C, 1); R.fir(g, T); drop(g, 400, 1724, 170, 30, .6); drop(g, 800, 1712, 150, 34, .6); actors(g, C, 'dusk', q => { place(q, 415, 1058, .68, () => squat(q, T, { yaw: .48, look: [.6, .5], pitch: .12, sad: .3, light: L(1), m: say('sergey') }, { tilt: .05, arms: [{ side: -1, to: [-150, 560] }, { side: 1, to: [128, 560] }] })); mishaHare(q, T, { yaw: -.4, look: [-.6, -.45], pitch: -.08, noblink: 1, m: say('misha', .9) }); }); done(g, x); } },
  serg3: { draw(g, x) { const { t, T, say } = x, C = [425, 1090, 3 + t * .07]; room(g, x, C, 3); bokeh(g, T, 560, 1050, .7); actors(g, C, 'dusk', q => place(q, 425, 1062, .68, () => bust(q, 'sergey', T, { yaw: .32, look: [.45, .35], pitch: .08, brow: .2, sad: .45, fear: .2, light: L(1), m: say('sergey') }, { h: 540, arms: hang, tilt: .03 }))); done(g, x); } },
  finger: { vig: .7, draw(g, x) { const { t, T } = x, c = ease(t, .45, 1), C = [800, 1500, 1]; view(g, [800, 1330, 3.2]); R.back(g, T, 3); g.setTransform(1, 0, 0, 1, 0, 0); bokeh(g, T, 880, 560, 2.2); view(g, [540, 800, 1.02 + t * .03]); actors(g, [540, 800, 1], ['#ffe6cc', '#9d8498'], q => { place(q, 540, -120, 3.1, () => bust(q, 'misha', T, { light: L(1) }, { h: 700 })); place(q, 790, 1180, 2.6, () => hare(q, 1), .16); at(q, 430, 1090, () => { path(q, 'M-96 10 L96 10 L190 -1000 L-250 -1000 Z', lg(q, 110, 0, -120, 0, '#c2def2', '#93bcdc', '#5c82a6')); for (const k of [-300, -210, -130]) line(q, [[-90, k], [70, k + 26]], '#5c82a688', 9); path(q, 'M-104 -34 H104 L98 22 Q0 40 -100 22 Z', lg(q, -90, 0, 90, 0, '#d6ebf8', '#a5cae4', '#6d93b6')); hand(q, CAST.misha.skin, 'open', { side: -1, s: 3.6, curl: c }); }, Math.PI + .06 + Math.sin(t * 1.7) * .01); }); R.dusk(g); } },
  misha2: { draw(g, x) { const { t, T, d, say } = x, C = [800, 1352, 3.15 + ease(t, 0, d) * .6]; room(g, x, C, 3); bokeh(g, T, 930, 1300, .75); bokeh(g, T + 9, 690, 1260, .6); actors(g, C, 'dusk', q => misha(q, T, { yaw: -.08 * (1 - ease(t, 0, .6)), look: [0, -.06], noblink: 1, m: say('misha', .85) }, { tilt: .05 * ease(t, 1.1, 1.9) })); done(g, x); } },
  ...kitchen(),
};
function kitchen() {
  const set = (g, x, C, soft, fn, o) => { view(g, C); K.back(g, x.T, soft); actors(g, C, 'warm', fn, { rim: '#ffc57a', ...o }); K.lit(g, x.T, { amb: '#62566a', k: .95, beam: 0 }); g.setTransform(1, 0, 0, 1, 0, 0); dust(g, x.T, 26, '#ffe2b0', .3); };
  const lena = (q, x, st, o) => place(q, 360, 752, .7, () => bust(q, 'lena', x.T, { light: L(1), ...st }, { h: 900, ...o }));
  const towel = (g, x, w) => { // полотенце трёт сухие руки; w — ход движения, замирает вместе с ним
    const { T } = x, a = Math.sin(w * 8) * 34, b = Math.sin(w * 8 + 2.2) * 26, C = ['#f6f1e6', '#ddd4c6', '#8f8690']; view(g, [540, 1000, 2.2]); K.back(g, T, 3); g.setTransform(1, 0, 0, 1, 0, 0); view(g, [540, 800, 1.25 + x.t * .02]);
    const tail = (q, X, dir, n) => { const s = Math.sin(w * 8 + dir) * 16; path(q, `M${X - 74} 790 C${X - 90} 900 ${X - 84 + s} 1030 ${X - 92 + s} ${n} Q${X + s} ${n + 26} ${X + 88 + s} ${n - 6} C${X + 84 + s} 1010 ${X + 92} 900 ${X + 76} 790 Z`, lg(q, X - 90, 0, X + 90, 0, ...C), '#6a607077', 3); for (const k of [-40, 0, 38]) line(q, [[X + k, 850], [X + k * 1.1 + s * .8, n - 10]], '#a89f9f88', 8); for (const [u, h] of [[70, 22], [34, 9]]) path(q, `M${X - 90 + s} ${n - u} Q${X + s} ${n - u + 24} ${X + 88 + s} ${n - u - 6} l1 ${h} Q${X + s} ${n - u + h + 24} ${X - 90 + s} ${n - u + h} Z`, '#5f8f7a'); };
    actors(g, [540, 800, 1], 'warm', q => { place(q, 540, -330, 2.05, () => bust(q, 'lena', T, { light: L(1) }, { h: 1000 })); tail(q, 610, 1, 1130); tail(q, 470, 0, 1190);
      reach(q, 'lena', [40, 250], [372 + a, 700], { s: 2.1, bend: -.18, side: -1, pose: 'grip', rot: -.95, w: 62 }); path(q, `M${360 + a} 770 C${380 + a} 690 ${470 + a} 660 540 688 C${620 + b} 650 ${720 + b} 690 ${730 + b} 780 C${730 + b} 880 ${620 + b} 910 540 884 C${460 + a} 920 ${350 + a} 880 ${360 + a} 770 Z`, lg(q, 380, 660, 700, 900, ...C), '#6a607077', 3); for (let i = 0; i < 6; i++) path(q, `M${400 + i * 54 + (i < 3 ? a : b)} ${700 + i % 2 * 12} q${24 + a * .3} 80 ${-14 + b * .3} 160`, null, '#a89f9f99', 8); reach(q, 'lena', [1040, 250], [716 + b, 690], { s: 2.1, bend: .18, side: 1, pose: 'flat', rot: .95, w: 62 }); }, { rim: '#ffc57a' });
    g.setTransform(1, 0, 0, 1, 0, 0); view(g, [540, 620, 1]); K.lit(g, T, { amb: '#6a5c70', k: 1, beam: 0 }); };
  return {
    towel: { vig: .7, draw: (g, x) => towel(g, x, x.t) },
    lena3: { draw(g, x) { const { t, T, say, word } = x, C = [390, 800, 2.35 + t * .05]; set(g, x, C, 2, q => lena(q, x, { yaw: .3, look: [.55, 0], smile: .75, brow: .35 * ease(t, word(0, 1), word(0, 1) + .4), m: say('lena') }, { arms: [{ side: -1, to: [-60, 470], pose: 'grip', rot: -.6 }, { side: 1, to: [60, 470], pose: 'grip', rot: .6 }] })); } },
    serg4: { draw(g, x) { const { t, T, say } = x, C = [890, 720, 2.75 + t * .1]; set(g, x, C, 3, q => place(q, 895, 696, .68, () => bust(q, 'sergey', T, { yaw: -.38, look: [-.55, 0], sad: .5, fear: .3, brow: .15, light: L(-1), m: say('sergey') }, { h: 640, arms: hang }))); } },
    towel2: { vig: .8, draw: (g, x) => towel(g, x, 2.91 + Math.min(x.t, .34) * (1 - Math.min(x.t, .34))) },
    lena4: { draw(g, x) { const { t, T, d, say, A } = x, C = [366, 780, 3 + ease(t, 0, d) * .45]; set(g, x, C, 3, q => lena(q, x, { yaw: .12, look: [.16, 0], smile: .12, brow: -.1, sad: .2, noblink: t < A(0) + .5, m: say('lena', .85) }, { arms: [{ side: -1, to: [-158, 640] }, { side: 1, to: [158, 640] }] })); } },
  };
}
