// Тело «тёплого» стиля: рукава-капсулы с суставами, кисти, торсы (майка, костюм). P — палитра кожи из head.js.
import { at, box, clamp, el, lg, line, path, rng } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN } from './head.js';
export const clipTo = (g, d, fn) => { g.save(); g.clip(new Path2D(d)); fn(); g.restore(); };
const skin = P => [P.hi, P.base, P.mid, P.dark], str = (g, p, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.stroke(p); };
export function tube(g, d, w, c, { cap = 'round', ink = 7, folds = 0 } = {}) { // c = [блик, основной, тень, глубокая]
  const p = new Path2D(d); g.save(); g.lineJoin = 'round'; g.lineCap = cap; str(g, p, INK, w + ink * 2); str(g, p, c[2], w); if (cap === 'butt') str(g, p, c[1], w * .72); else for (const [o, k] of [[.05, .86], [.1, .74]]) { g.save(); g.translate(-w * o * .8, -w * o * .7); str(g, p, o > .06 ? c[1] : c[1] + '77', w * k); g.restore(); } g.save(); g.translate(-w * .25, -w * .19); g.globalAlpha *= .55; str(g, p, c[0], w * .11); g.restore();
  if (folds) { g.globalAlpha *= .4; g.lineCap = 'butt'; g.setLineDash([5, folds]); g.lineDashOffset = -folds * .5; str(g, p, c[3], w * .62); } g.restore();
}
export const cap = (g, a, b, w, c, o) => tube(g, `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`, w, c, o); // капсула: плечо, предплечье, палец
export function arm(g, a, e, h, w, c, { cuff } = {}) { cap(g, a, e, w, c); cap(g, e, h, w * .84, c); if (cuff) { const d = Math.hypot(h[0] - e[0], h[1] - e[1]), x = (h[0] - e[0]) / d, y = (h[1] - e[1]) / d; cap(g, [h[0] - x * 8, h[1] - y * 8], [h[0] + x * 12, h[1] + y * 12], w * .8, cuff, { cap: 'butt' }); } }
const finger = (g, a, b, w, P) => cap(g, a, b, w, skin(P), { ink: 5.5 });
export function fist(g, P = SKIN.warm, { bruise = 0 } = {}) { // костяшками на зрителя, ширина ~170
  path(g, 'M-78 -30 C-88 50 -66 98 -4 102 C62 104 90 56 80 -30 Z', lg(g, -80, -40, 80, 100, P.base, P.mid, P.dark), INK, 6);
  for (let i = 0; i < 4; i++) { const x = -78 + i * 39, y = -72 + [8, 0, 2, 12][i]; box(g, x, y, 41, 92, lg(g, x, y, x + 50, y + 92, P.hi, P.base, P.mid), 19, INK, 5.5); path(g, `M${x + 11} ${y + 25} q10 -8 20 0`, null, P.line, 4); if (bruise && i < 3) el(g, x + 21, y + 20, 15, 11, '#5e3a6a88'); }
  finger(g, [-58, 46], [26, 42], 42, P); path(g, 'M20 30 q14 2 14 14', null, P.line, 3.5);
}
export function palm(g, P = SKIN.warm, side = 1) { // раскрытая ладонь, пальцы вверх
  at(g, 0, 0, () => { finger(g, [54, 70], [118, 4], 46, P); for (const [x, X, l] of [[-56, -78, -118], [-19, -26, -152], [18, 24, -148], [54, 72, -112]]) finger(g, [x, 10], [X, l], 38, P); path(g, 'M-78 -14 C-40 -34 40 -34 78 -14 C92 60 66 142 0 146 C-66 142 -92 60 -78 -14 Z', lg(g, -80, -30, 80, 150, P.hi, P.base, P.mid), INK, 6); path(g, 'M-74 -10 C-40 -28 40 -28 74 -10 L70 20 L-70 20 Z', P.base); path(g, 'M-56 30 Q0 8 50 34 M-50 70 Q10 44 44 96 M36 34 Q4 70 26 128', null, P.line, 4.5); for (const [x, y] of [[-77, -120], [-26, -154], [24, -150], [71, -114]]) el(g, x, y, 13, 15, '#ffffff55'); }, 0, side, 1);
}
export function grip(g, P, obj) { // кулак сбоку, obj рисуется под пальцами
  path(g, 'M10 -86 C90 -92 118 -46 114 14 C110 78 74 96 10 88 Z', lg(g, 0, -90, 110, 90, P.base, P.mid, P.dark), INK, 6); obj?.(); for (let i = 0; i < 4; i++) { const y = -80 + i * 41, x = -62 + [6, 0, 2, 12][i]; box(g, x, y, 112 - i * 5, 43, lg(g, x, y, x + 110, y + 43, P.hi, P.base, P.mid), 20, INK, 5.5); path(g, `M${x + 74} ${y + 10} q8 11 0 23`, null, P.line, 3.5); } finger(g, [58, -84], [-26, -100], 38, P);
}
const TANK = { hi: '#f4ead2', base: '#d9cbab', mid: '#b09c80', dark: '#6c5a58', stain: '#b98a48' };
export function tank(g, P = SKIN.warm, { back = false } = {}) { // плечи и майка в рубчик. Шея начинается у y = 230
  path(g, 'M-70 216 C-150 250 -250 262 -292 346 C-318 430 -310 560 -306 1000 L306 1000 C310 560 318 430 292 346 C250 262 150 250 78 216 Z', lg(g, -300, 200, 300, 700, P.hi, P.base, P.mid, P.dark), INK, 7); if (!back) path(g, 'M-34 300 Q-100 282 -170 306 M34 300 Q100 282 170 306 M-12 306 Q0 326 12 306', null, P.line, 5);
  const D = back ? 'M-186 268 L-122 246 C-110 300 -60 330 0 332 C60 330 110 300 122 246 L186 268 C186 380 214 460 248 520 L256 1000 L-256 1000 L-248 520 C-214 460 -186 380 -186 268 Z' : 'M-182 266 L-120 246 C-112 340 -62 398 0 402 C62 398 112 340 120 246 L182 266 C186 380 214 460 248 520 L256 1000 L-256 1000 L-248 520 C-214 460 -186 380 -182 266 Z';
  path(g, D, lg(g, -250, 250, 260, 700, TANK.hi, TANK.base, TANK.mid, TANK.dark)); clipTo(g, D, () => { for (let x = -250; x < 260; x += 17) line(g, [[x, 230], [x * 1.02, 1000]], TANK.dark + '44', 3.5); if (!back) { el(g, -92, 610, 46, 38, TANK.stain + '77', .3); el(g, -40, 690, 20, 17, TANK.stain + '88'); el(g, 96, 540, 24, 30, TANK.stain + '55'); } path(g, 'M250 480 C190 520 150 560 60 580 M-250 560 C-200 600 -160 610 -110 606 M240 700 C180 730 130 740 70 742', null, TANK.dark + '77', 5); }); path(g, D, null, INK, 7);
}
export function suit(g) { // тёмно-серый костюм, узкий галстук
  path(g, 'M-66 214 C-150 246 -258 262 -300 350 C-326 450 -322 700 -326 1000 L326 1000 C322 700 326 450 300 350 C258 262 150 246 74 214 Z', lg(g, -300, 220, 300, 760, '#6b727c', '#4a5059', '#333841', '#1f232b'), INK, 7); path(g, 'M-230 360 C-236 500 -230 700 -238 1000 M236 360 C242 500 236 700 244 1000', null, '#1f232b88', 6);
  path(g, 'M-76 206 L0 560 L84 206 L0 270 Z', '#eef0ee', INK, 6); path(g, 'M-24 268 L28 268 L18 308 L34 500 L0 566 L-32 500 L-14 308 Z', lg(g, -30, 260, 30, 560, '#3c414c', '#1d2028'), INK, 5.5); for (let i = 0; i < 6; i++) line(g, [[-22, 356 + i * 34], [24, 336 + i * 34]], '#8d96a2', 5);
  for (const s of [-1, 1]) { path(g, `M${s * 76} 204 L${s * 16} 268 L${s * 64} 334 L${s * 104} 236 Z`, '#fbfbf6', INK, 5.5); path(g, `M${s * 100} 226 L${s * 178} 268 L${s * 210} 390 L${s * 158} 404 L${s * 178} 446 L${s * 6} 600 C${s * 60} 480 ${s * 92} 340 ${s * 100} 226 Z`, lg(g, -200, 220, 200, 600, '#7b838e', '#4d535d', '#2f343d'), INK, 6.5); }
}
