// Детская днём: кроватка, тапочки и кружка, магнитофон, Аня на подоконнике.
import { at, box, clamp, ease, el, lerp, lg, line, path } from '../../04-zero-gravity/src/kit.js';
import { dust } from '../../06-last-call/src/atmo.js';
import { bust, hang } from '../../extra/src/figure.js';
import { perch } from '../../extra/src/full.js';
import { recorder, slipper } from '../../extra/src/furniture.js';
import * as N from '../../extra/src/nursery.js';
import { mug } from '../../extra/src/props.js';
import { actors, place, reach, view } from '../../extra/src/scene.js';
import { drop, near } from '../../extra/src/stage.js';
const L = (x, k = .6) => ({ x, k });
const finish = (g, x, k = .3) => { N.day(g); g.setTransform(1, 0, 0, 1, 0, 0); dust(g, x.T, 40, '#eaf2ff', k); };
const slippers = g => { drop(g, 985, 1626, 130, 26, .5); at(g, 930, 1606, () => slipper(g, .62)); at(g, 1040, 1622, () => slipper(g, .62), .06); };
const linen = g => { for (const [y, c, d] of [[0, '#e9e2d6', '#a9a2a6'], [-38, '#a9c4d8', '#6f8da6'], [-76, '#f2efe6', '#b5b0b4']]) path(g, `M-120 ${y - 16} Q-132 ${y} -118 ${y + 18} L118 ${y + 18} Q132 ${y} 120 ${y - 18} Z`, lg(g, 0, y - 18, 0, y + 20, c, d), '#6a647088', 2); line(g, [[-112, -78], [96, -76]], '#ffffffaa', 3); };
const anya = (g, x, C, st, arms, o = {}) => { view(g, C); N.back(g, x.T, C[2] > 2 ? 1 : 0, 1); drop(g, 505, 772, 90, 16, .5); at(g, 505, 716, () => recorder(g, x.T, { play: 0 }), 0, .42); drop(g, 690, 782, 110, 22, .5); actors(g, C, 'day', q => place(q, 690, 552, .6, () => perch(q, 'anya', x.T, { light: L(-1), ...st }, { arms, swing: 1, ...o })), { rim: '#a9d4f5', dx: -4, dy: -5 }); };
export default {
  cot: { draw(g, x) { const { t, T, d } = x, k = ease(t, .15, 1.1), C = [1070, 1400 - t * 6, 1.5 + t * .03]; view(g, C); N.back(g, T, 0, 1); slippers(g); actors(g, C, 'day', q => reach(q, 'sergey', [560, 850], [lerp(700, 905, k), lerp(1010, 1212, k) + Math.sin(t * 2) * 2], { s: .72, rot: -.75, bend: -.25 })); finish(g, x); } },
  lena2: { draw(g, x) { const { t, T, say } = x, C = [575, 870, 2 + t * .04]; view(g, C); N.back(g, T, 2, 1); near(g, 8, q => { box(q, 210, 200, 120, 1500, '#d9d0c0'); box(q, 318, 200, 14, 1500, '#8f8678'); }); actors(g, C, 'day', q => place(q, 590, 745, .7, () => bust(q, 'lena', T, { yaw: .38, look: [.5, .05], smile: .75, brow: .55 * clamp(1 - t / 1.4), light: L(1), m: say('lena') }, { h: 900, tilt: .05 * Math.sin(t * 2.4), arms: [{ side: -1, to: [-116, 500], pose: 'grip', rot: -.7 }, { side: 1, to: [116, 500], pose: 'grip', rot: .7, item: () => {} }] })), { rim: '#a9d4f5', dx: 4, dy: -5 }); at(g, 590, 745 + 505 * .7, () => linen(g), 0, .7); finish(g, x, .25); } },
  things: { draw(g, x) { const { t, T, word } = x, c = word(0, 3) - .06; if (t < c) { view(g, [985, 1592 - t * 6, 3.6 + t * .16]); N.back(g, T, 2, 1); drop(g, 985, 1630, 150, 34, .6); slippers(g); } else { const u = t - c; view(g, [715, 1080, 4.3 + u * .12]); N.back(g, T, 2, 1); drop(g, 712, 1116, 46, 9, .6); at(g, 712, 1114, () => mug(g, .62)); } finish(g, x, .35); } },
  rec: { draw(g, x) { const { t, T } = x, p = ease(t, .16, .34) - ease(t, .5, .8), C = [536, 712, 4.1 + t * .06]; view(g, C); N.back(g, T, 3, 1); g.save(); drop(g, 540, 772, 100, 18, .6); at(g, 540, 716, () => recorder(g, T, { play: t < .3 ? 1 : 0, press: t < .3 ? p : Math.max(p, .8 * (1 - ease(t, .9, 1.1))) }), 0, .42); g.restore(); const y = lerp(716 + 14, 716 - 14, p) - ease(t, .5, 1.2) * 90, X = 524 + ease(t, .5, 1.3) * 240; actors(g, C, 'day', q => reach(q, 'anya', [720, 640], [X + 23, y + 3], { pose: 'point', s: .4, rot: .25, bend: .2, side: 1, w: 86 })); finish(g, x, .3); } },
  anya2: { draw(g, x) { const { t, T, d, say, word } = x, b = ease(t, word(0, 6) - .25, word(0, 6) + .3), C = [650, 690, 2.05 + t * .05]; anya(g, x, C, { yaw: .34, look: [.6, -.1], smile: .5 + .4 * b, brow: .45 * (1 - ease(t, .3, 1)), m: say('anya', 1.1) }, [{ side: -1, to: [-70, 400] }, { side: 1, to: [lerp(74, 150, b), lerp(400, 130 - 20 * Math.sin(t * 5) * b, b)], pose: b > .4 ? 'grip' : 'flat', rot: b > .4 ? Math.PI - .15 : 0 }], { tilt: .05 * b }); finish(g, x); } },
  serg2: { draw(g, x) { const { t, T, say } = x, C = [905, 720, 2.7 + t * .06]; view(g, C); N.back(g, T, 3, 1); actors(g, C, 'day', q => place(q, 915, 690, .68, () => bust(q, 'sergey', T, { yaw: -.45, look: [-.65, 0], brow: .25, sad: .4, fear: .15, light: L(-1), m: say('sergey') }, { h: 640, tilt: -.02, arms: hang })), { rim: '#a9d4f5', dx: -5, dy: -5 }); finish(g, x); } },
  anya3: { draw(g, x) { const { t, T, say, A } = x, C = [678, 592, 3.3 + t * .07]; anya(g, x, C, { yaw: .24, look: [.35, 0], brow: .2, sad: .7, m: say('anya') }, [{ side: -1, to: [-70, 400] }, { side: 1, to: [74, 400] }], { tilt: .07 * ease(t, .1, .8) }); finish(g, x); } },
};
