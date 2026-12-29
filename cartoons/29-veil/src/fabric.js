// Ткани: кружево как узор, атлас со складками, фата, диадема, изумруд.
import { at, box, clamp, el, glow, lerp, lg, line, path, rg, rng } from '../../04-zero-gravity/src/kit.js';
import { INK } from '../../warm/src/head.js';
import { clipTo } from '../../warm/src/body.js';
const cv = (w, h, fn) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); fn(c.getContext('2d')); return c; };
const flower = (g, x, y, s, r) => at(g, x, y, () => { for (let k = 0; k < 6; k++) { g.rotate(Math.PI / 3); path(g, 'M0 0 C-16 -14 -15 -36 0 -42 C15 -36 16 -14 0 0 Z', 'rgba(255,252,246,.95)', 'rgba(150,112,116,.6)', 2); line(g, [[0, -8], [0, -30]], 'rgba(170,150,150,.5)', 1.6); } el(g, 0, 0, 7, 7, '#fff'); el(g, 0, 0, 3.4, 3.4, 'rgba(190,165,160,.8)'); }, r, s);
const leaf = (g, x, y, r, s = 1) => at(g, x, y, () => { path(g, 'M0 0 C10 -14 30 -14 40 0 C30 12 10 12 0 0 Z', 'rgba(255,252,246,.85)', 'rgba(150,112,116,.5)', 1.8); line(g, [[4, 0], [34, 0]], 'rgba(170,150,150,.5)', 1.4); }, r, s);
const LACE = cv(240, 240, g => { // сетка, цветы и веточки; края стыкуются
  g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 1.2; for (let i = -240; i < 480; i += 10) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 240, 240); g.moveTo(i, 0); g.lineTo(i - 240, 240); g.stroke(); }
  for (const [x, y, s, r] of [[60, 62, 1, .2], [180, 180, 1, .7], [182, 56, .62, 0], [58, 184, .62, .4]]) flower(g, x, y, s, r); for (const [x, y, r] of [[96, 88, .6], [150, 150, 3.7], [210, 90, 1.7], [30, 150, 4.7], [92, 206, .1], [146, 30, 3.2]]) leaf(g, x, y, r); });
let LP; export const lace = g => LP ??= g.createPattern(LACE, 'repeat');
export const laced = (g, d, base, a = 1, z = .8) => { path(g, d, base); clipTo(g, d, () => { g.save(); g.globalAlpha *= a; g.scale(z, z); g.fillStyle = lace(g); g.fillRect(-1600, -1600, 3200, 5200); g.restore(); }); };
export const satin = (g, d, c, folds, w = 46) => { path(g, d, c[1]); clipTo(g, d, () => { for (const f of folds) { path(g, f, null, c[3] + '55', w); at(g, -w * .34, -4, () => path(g, f, null, c[0] + '55', w * .55)); at(g, -w * .4, -6, () => path(g, f, null, '#ffffff66', w * .12)); } }); };
export const IV = ['#fffaf0', '#f0e2d2', '#cdb4ac', '#8a6c78'];
export function gem(g, x, y, s = 1) { at(g, x, y, () => { for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; el(g, Math.sin(a) * 27, 4 - Math.cos(a) * 36 + (Math.cos(a) < 0 ? 0 : -4), 5.4, 5.4, '#f4f6fa', 0, '#6a6a80', 1.6); } const D = 'M0 -30 C10 -16 21 2 21 14 C20 30 8 36 0 36 C-8 36 -20 30 -21 14 C-21 2 -10 -16 0 -30 Z'; path(g, D, lg(g, -18, -26, 20, 36, '#8affc8', '#1aa06a', '#064a34'), INK, 3.4); path(g, 'M0 -30 L-9 4 L0 36 L9 4 Z M-21 14 L-9 4 M21 14 L9 4', null, '#c8ffe466', 2.2); path(g, 'M-13 4 Q-10 -8 -4 -14', null, '#ffffffcc', 4); }, 0, s); glow(g, x, y, 70 * s, '#4affb0', .28); }
export function pendant(g) { for (const s of [-1, 1]) for (let i = 0; i < 17; i++) { const k = i / 16; el(g, s * lerp(96, 6, k), 268 + Math.sin(k * 1.5) * 92, 5, 5, '#fbf6ee', 0, '#8a7480', 1.6); } gem(g, 2, 402, 1.15); }
export function tiara(g, T = 0) { // серебро с камнями, лежит на темени
  path(g, 'M-112 -206 Q8 -272 134 -200', null, INK, 15); path(g, 'M-112 -206 Q8 -272 134 -200', null, '#dfe4ee', 9); const P = i => { const k = i / 8, x = lerp(-106, 128, k), y = -206 - Math.sin(k * Math.PI) * 32; return [x, y]; };
  for (let i = 0; i < 9; i++) { const [x, y] = P(i), h = [24, 34, 42, 54, 78, 54, 42, 34, 24][i], r = (i - 4) * .1; at(g, x, y, () => { path(g, `M-17 0 C-22 ${-h * .4} -6 ${-h * .5} 0 ${-h} C6 ${-h * .5} 22 ${-h * .4} 17 0`, null, INK, 8); path(g, `M-17 0 C-22 ${-h * .4} -6 ${-h * .5} 0 ${-h} C6 ${-h * .5} 22 ${-h * .4} 17 0`, null, '#eef1f7', 4); el(g, 0, -h, 7, 8.5, '#fff', 0, '#5a6078', 2.4); el(g, 0, -h * .38, 7, 9, i === 4 ? '#27c084' : '#dff0ff', 0, '#5a6078', 2.4); }, r); const tw = Math.max(0, Math.sin(T * 5 + i * 2.1)) ** 6; if (tw > .1) glow(g, x + r * h, y - h, 40, '#ffffff', tw); }
}
const VB = 'M4 -300 C-150 -300 -190 -160 -212 20 C-240 240 -330 420 -372 1000 L392 1000 C344 420 256 240 226 20 C204 -160 160 -300 4 -300 Z';
export const veilBack = g => { path(g, VB, lg(g, -300, -200, 340, 700, '#ffffffb0', '#e8e4f088', '#b8b4d066'), '#ffffffaa', 4); clipTo(g, VB, () => { for (let i = -6; i < 7; i++) path(g, `M${i * 14} -300 C${i * 38} -60 ${i * 44} 200 ${i * 66} 1000`, null, i % 2 ? '#ffffff55' : '#8a86b044', 9); }); };
export function veil(g, k = 1, T = 0) { // фата на лице: k — насколько опущена
  const y = lerp(-215, 500, k), w = lerp(150, 300, k), s = Math.sin(T * 2.2) * 6 * k, D = `M2 -302 C-130 -300 -168 -210 ${-lerp(150, 186, k)} ${lerp(-215, -40, k)} C${-w * .9} ${y * .45} ${-w} ${y * .7} ${-w + s} ${y} Q${-w * .5} ${y + 46} ${s} ${y + 18} T${w + s} ${y} C${w} ${y * .7} ${w * .9} ${y * .45} ${lerp(156, 192, k)} ${lerp(-215, -40, k)} C172 -210 134 -300 2 -302 Z`;
  path(g, D, lg(g, -260, -260, 280, 500, '#ffffff66', '#f4f0fa3c', '#c8c4e03a', '#ffffff55')); clipTo(g, D, () => { for (let i = -7; i < 8; i++) path(g, `M${i * 12} -300 C${i * 30} ${-90} ${i * 34 + Math.sin(i * 2) * 14} ${y * .4} ${i * 46 + s} ${y + 60}`, null, i % 2 ? '#ffffff4a' : '#6a64a01c', i % 2 ? 6 : 16);
    g.save(); g.translate(s, y); g.scale(.62, .62); g.fillStyle = lace(g); g.fillRect(-700, -120, 1400, 240); g.restore(); line(g, [[-w, y - 84], [w, y - 84]], '#ffffff66', 3); }); path(g, D, null, '#ffffffc0', 4.5);
}
