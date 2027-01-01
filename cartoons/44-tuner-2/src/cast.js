// Новые герои серии: повязка на глазах, мальчик за дверью, Бах. Остальные — ../41-tuner/src/people.js.
import { at, box, el, lg, line, path, rng } from '../../41-tuner/src/kit.js';
import { COLD, FAIR, INK, SKIN, TONE, arkady, dress, host } from '../../41-tuner/src/people.js';
import { stache } from '../../warm/src/extras.js';
import { clipTo, fist } from '../../warm/src/body.js';
import { head } from '../../warm/src/head.js';
const RED = ['#e85a5a', '#b82c40', '#7a1830'];
export const band = (k = 1) => g => { // шарф поверх глаз; k — насколько опущен на глаза
  const y = (1 - k) * -150; at(g, 0, y, () => { for (const [x, Y, r] of [[190, 60, .5], [214, 10, .15]]) at(g, 138, -28, () => path(g, `M0 -16 C40 -10 ${x - 110} ${Y} ${x - 96} ${Y + 84} L${x - 146} ${Y + 92} C50 50 20 30 0 20 Z`, lg(g, 0, 0, 60, 120, ...RED), INK, 6), r - .2); const D = 'M-137 -70 C-70 -92 70 -92 146 -66 L144 16 C70 -2 -60 2 -132 24 C-140 -4 -142 -36 -137 -70 Z'; path(g, D, lg(g, -130, -80, 130, 20, ...RED)); clipTo(g, D, () => { for (const [a, b] of [[-46, -52], [-22, -30], [2, -8]]) path(g, `M-140 ${a} C-60 ${a - 16} 60 ${b - 14} 150 ${b}`, null, '#5a102488', 5); for (let i = -3; i < 4; i++) { const x = i * 42; for (let q = 0; q < 3; q++) line(g, [[x - Math.cos(q * 1.047) * 9, -34 - Math.sin(q * 1.047) * 9], [x + Math.cos(q * 1.047) * 9, -34 + Math.sin(q * 1.047) * 9]], '#ffe8dc', 4); } }); path(g, D, null, INK, 7); el(g, 142, -26, 18, 26, RED[1], .1, INK, 6); }); };
export const blind = (g, { k = 1, young = 0, ...o } = {}) => arkady(g, { young, over: q => { if (!young) stache(TONE.grey)(q); band(k)(q); }, ...o });
export const boy = (g, { body = 1, ...o } = {}) => { if (body) dress(g, ['#9aa8a0', '#66786f', '#3e4e4c', '#26302f']); at(g, 0, 0, () => head(g, { L: COLD, kind: 'short', tone: TONE.black, brow: '#4a3a40', mid: q => { for (const [x, y] of [[-96, 26], [-80, 38], [-64, 24], [16, 30], [34, 42], [52, 28]]) el(q, x, y, 5, 4, '#b0705499'); }, over: q => path(q, 'M14 -258 C10 -306 44 -322 70 -300 C50 -298 46 -280 54 -256 Z', TONE.black[1], INK, 6), iris: ['#eef6fa', '#9ab4c4', '#33464f'], sad: 1, ...o }), 0, 1.03, .88); };
export function bach(g, o = {}) { // парик в завитках, кафтан, жабо
  const curl = (x, y, r) => { el(g, x, y, r, r * .9, lg(g, x - r, y - r, x + r, y + r, '#ffffff', '#d8d0c8', '#9a929a'), 0, INK, 6); path(g, `M${x - r * .5} ${y} a${r * .5} ${r * .45} 0 1 1 ${r * .5} ${r * .42}`, null, '#8a8490', 5); };
  path(g, 'M-66 214 C-150 246 -258 262 -300 350 C-326 450 -322 700 -326 1000 L326 1000 C322 700 326 450 300 350 C258 262 150 246 74 214 Z', lg(g, -300, 220, 300, 760, '#5a76a8', '#34487a', '#1e2a50'), INK, 7); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) el(g, s * 70, 420 + i * 90, 15, 15, '#e8c060', 0, INK, 5); for (const [y, w] of [[250, 74], [306, 60], [362, 46]]) path(g, `M${-w} ${y} Q${-w / 2} ${y + 66} 0 ${y + 44} Q${w / 2} ${y + 66} ${w} ${y} Q0 ${y - 40} ${-w} ${y} Z`, '#fffaf0', INK, 5.5);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) curl(s * (158 + Math.sin(i) * 8), -120 + i * 62, 52); head(g, { L: FAIR, kind: 'crop', tone: TONE.white, brow: '#a8a098', age: 1, ...o }); for (const [x, y, r] of [[-120, -190, 46], [-62, -236, 50], [4, -254, 54], [72, -238, 50], [128, -192, 46]]) curl(x, y, r);
}
export function spine(g, { coat, hair, messy = 0 }) { // герой со спины
  path(g, 'M-66 230 C-140 262 -226 284 -262 372 C-290 470 -286 900 -290 1400 L290 1400 C286 900 290 470 262 372 C226 284 150 262 74 230 Z', lg(g, -260, 220, 260, 760, ...coat), INK, 9); line(g, [[0, 330], [0, 1200]], coat[2], 7); path(g, 'M-62 150 L-70 268 Q0 306 76 268 L66 150 Z', SKIN.warm.mid, INK, 7); for (const q of [-1, 1]) el(g, q * 172, 10, 28, 50, SKIN.warm.base, 0, INK, 7);
  const D = messy ? 'M-166 60 C-190 -60 -206 -160 -176 -246 L-112 -250 L-84 -340 L-12 -292 L58 -356 L96 -284 L176 -302 L166 -222 C204 -140 192 -50 166 60 C140 200 -140 200 -166 60 Z' : 'M-166 60 C-196 -70 -190 -318 0 -334 C190 -318 196 -70 166 60 C140 200 -140 200 -166 60 Z'; path(g, D, lg(g, -170, -320, 170, 140, hair[0], hair[1])); clipTo(g, D, () => { for (let i = -8; i < 9; i++) path(g, `M${i * 9} -340 C${i * 20} -220 ${i * 23} -60 ${i * 18} 180`, null, i % 3 ? hair[2] : hair[3], 5); }); path(g, D, null, INK, 8);
}
export const HOSTB = { coat: ['#d2485a', '#a42a40', '#42101f'], hair: TONE.black }, ARKB = { coat: ['#c08a54', '#94603a', '#3e2420'], hair: TONE.grey, messy: 1 };
export const backs = (g, T) => { for (const [x, y, s, o] of [[330, 1310, .6, ARKB], [770, 1230, .68, HOSTB]]) at(g, x, y + Math.sin(T * 1.9 + x) * 4, () => spine(g, o), 0, s); };
export const little = (g, P = COLD) => fist(g, P);
export { arkady, host };
