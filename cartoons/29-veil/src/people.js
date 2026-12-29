// Лейла (невеста) и Эмир (наследник). Лицо Лейлы одно и то же в жизни и на портрете.
import { at, box, el, lerp, lg, line, path, rng } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN, head } from '../../warm/src/head.js';
import { clipTo } from '../../warm/src/body.js';
import { IV, laced, pendant, satin, tiara, veil, veilBack } from './fabric.js';
export const FA = { ...SKIN.warm, base: '#f6c8a2', hi: '#ffe6ca', mid: '#dd9f80', dark: '#96565a', blush: '#e8605a' }, TAN = { ...SKIN.warm, hi: '#f4c79a', base: '#dca275', mid: '#bd7f5c', dark: '#7c4a48' };
export const HR = ['#75503c', '#452b22', '#291815', '#1c100f', '#b57e56'];
const wave = (g, x, y, h, w, a, ph, n = 2.1) => { // локон: лента, сужается к обоим концам
  const L = [], R = [], M = []; for (let i = 0; i <= 26; i++) { const k = i / 26, X = x + Math.sin(k * 6.283 * n * .5 + ph) * a * (.35 + k * .65) - Math.sin(ph) * a * .35, q = w * Math.min(1, k * 5 + .15) ** .7 * (1 - k ** 3.2) + 1.5; L.push([X - q, y + h * k]); R.unshift([X + q, y + h * k]); M.push([X, y + h * k, q]); }
  const d = 'M' + [...L, ...R].map(p => p.join(' ')).join(' L') + ' Z'; path(g, d, lg(g, x - w - a, 0, x + w + a, 0, HR[0], HR[1], HR[2], HR[1]), INK, 5.5); for (const [o, c, t] of [[-.55, HR[4], 3], [-.2, HR[0], 5], [.3, HR[3], 4], [.62, HR[4] + '88', 2.5]]) line(g, M.slice(1, 25).map(m => [m[0] + m[2] * o, m[1]]), c, t); };
export const backHair = g => { const D = 'M-96 -200 C-190 -60 -176 120 -214 220 C-250 330 -190 420 -206 520 C-120 560 120 560 214 520 C196 420 256 330 220 220 C196 120 206 -60 110 -200 Z'; path(g, D, lg(g, -200, -60, 220, 480, HR[1], HR[2], HR[3]), INK, 7); clipTo(g, D, () => { for (let i = -6; i < 7; i++) path(g, `M${i * 26} -140 C${i * 36 - 22} 60 ${i * 34 + 30} 200 ${i * 38 - 12} 340 S${i * 36 + 20} 480 ${i * 36} 560`, null, i % 2 ? HR[4] + '66' : HR[3], 6); }); };
export const curls = g => { wave(g, -150, 120, 420, 25, 26, .4); wave(g, -126, 60, 300, 19, 22, 2.6); wave(g, 176, 130, 430, 27, 28, 3.4); wave(g, 150, 70, 310, 20, 22, .2); };
export const lashes = g => { for (const [x, w] of [[-70, 29], [28, 36]]) for (let i = 0; i < 2; i++) line(g, [[x + w + 3 - i * 10, -32 - i * 7], [x + w + 13 - i * 9, -41 - i * 8]], INK, 3.5); };
export const T0 = 'M-62 206 C-120 246 -212 262 -246 346 C-276 450 -262 640 -300 1000 L300 1000 C262 640 276 450 246 346 C212 262 120 246 70 206 Z';
export function gown(g) { // высокий кружевной ворот, кружево по коже, атласный лиф, жемчужные пуговицы
  path(g, T0, lg(g, -240, 220, 240, 640, FA.hi, FA.base, FA.mid)); laced(g, T0, 'rgba(255,250,244,.16)', .95, .72);
  const L = 'M-206 470 C-150 392 -60 396 0 470 C60 396 150 392 210 470 C226 640 250 760 290 1000 L-290 1000 C-250 760 -226 640 -206 470 Z'; path(g, L, lg(g, -220, 400, 240, 900, ...IV), '#a08890', 4); laced(g, L, '#ffffff10', .75, .6); clipTo(g, L, () => { for (const x of [-140, -70, 74, 144]) path(g, `M${x} 420 C${x * .8} 600 ${x * .9} 800 ${x * 1.3} 1000`, null, IV[3] + '55', 7); });
  path(g, 'M-206 470 C-150 392 -60 396 0 470 C60 396 150 392 210 470', null, '#fff', 7); for (let i = 0; i < 9; i++) el(g, 2, 500 + i * 46, 9, 9, '#fffdf6', 0, '#9a8088', 3);
  for (const s of [-1, 1]) path(g, `M${s * 190} 400 C${s * 176} 560 ${s * 190} 760 ${s * 204} 1000`, null, '#7a5a6a66', 7);
  path(g, T0, null, INK, 7);
}
export const collar = g => {
  const C = 'M-66 168 L-74 244 C-30 280 40 280 82 244 L78 168 C40 196 -30 196 -66 168 Z'; laced(g, C, 'rgba(255,248,240,.62)', 1, .5); path(g, C, null, '#a08890', 4); for (let i = 0; i < 9; i++) el(g, -64 + i * 17.6, 172 + Math.sin(i / 8 * Math.PI) * 19, 9, 9, '#fffaf0', 0, '#a08890', 2.4);
};
export function leyla(g, { T = 0, veilK = 0, body = true, back = true, gemOn = 1, ...o } = {}) {
  if (back) veilBack(g); if (body) { backHair(g); gown(g); }
  at(g, 0, 0, () => {
    head(g, { L: FA, kind: 'part', tone: HR, brow: '#2c1a18', fem: 1, dir: 1, iris: ['#b8f0a0', '#3f9a5a', '#123a24'], under: body ? undefined : backHair, over: q => { lashes(q); curls(q); }, ...o }); at(g, 0, 0, () => tiara(g, T), 0, o.dir === -1 ? 1 : -1, 1); }, 0, .93, 1); if (body) { collar(g); if (gemOn) pendant(g); } if (veilK > .01) veil(g, veilK, T);
}
export function tux(g) { // смокинг: атласные лацканы, рубашка с планкой, бабочка, платок
  const B = 'M-66 214 C-150 246 -258 262 -300 350 C-326 450 -322 700 -326 1000 L326 1000 C322 700 326 450 300 350 C258 262 150 246 74 214 Z'; path(g, B, lg(g, -300, 220, 300, 760, '#3c4250', '#242834', '#161922', '#0e1017'), INK, 7); clipTo(g, B, () => { const r = rng(4); for (let i = 0; i < 260; i++) { const x = r() * 660 - 330, y = 230 + r() * 760; line(g, [[x, y], [x + 7, y + 7]], '#ffffff0c', 2); } });
  path(g, 'M-80 206 L0 700 L86 206 L0 250 Z', lg(g, -80, 200, 80, 600, '#ffffff', '#e4e4ec', '#b8b8c8'), INK, 6); for (const x of [-26, -13, 13, 26]) line(g, [[x, 290], [x * .4, 560]], '#a8a8ba88', 3); for (let i = 0; i < 4; i++) el(g, 1, 340 + i * 74, 8, 8, '#14161e', 0, '#d8b25a', 3);
  for (const s of [-1, 1]) { path(g, `M${s * 78} 206 L${s * 18} 262 L${s * 60} 318 L${s * 104} 238 Z`, '#fbfbfe', INK, 5); path(g, `M${s * 98} 226 C${s * 190} 290 ${s * 214} 400 ${s * 150} 520 C${s * 100} 610 ${s * 40} 660 ${s * 4} 716 C${s * 56} 560 ${s * 92} 360 ${s * 98} 226 Z`, lg(g, -180, 230, 180, 680, '#5c6478', '#2a2e3c', '#12141c'), INK, 6); path(g, `M${s * 126} 270 C${s * 176} 330 ${s * 184} 400 ${s * 140} 480`, null, '#ffffff3a', 7); }
  for (const s of [-1, 1]) path(g, `M0 268 C${s * 30} 236 ${s * 74} 232 ${s * 84} 250 C${s * 78} 268 ${s * 78} 286 ${s * 84} 306 C${s * 70} 318 ${s * 30} 306 0 280 Z`, lg(g, -80, 230, 80, 310, '#4a5062', '#1c1f2a', '#0c0d13'), INK, 5); box(g, -14, 256, 30, 36, '#2a2e3c', 9, INK, 5); path(g, 'M150 436 L164 392 L186 414 L206 384 L226 440 Z', '#ffffff', INK, 4.5); line(g, [[140, 438], [236, 444]], '#0c0d13', 9);
}
export const BK = ['#444650', '#25262e', '#15161c', '#0e0f14', '#8d95a6'];
const shadowBeard = g => { path(g, 'M-124 30 C-118 60 -100 70 -78 66 C-50 58 -8 56 26 64 C60 72 100 50 126 -10 L124 100 C98 164 34 192 -30 182 C-92 170 -118 118 -124 30 Z', '#24161a66'); path(g, 'M-84 84 Q-28 62 30 82 L34 74 Q-26 50 -90 76 Z', '#24161a88'); }; // щетина
export const emir = (g, { body = true, ...o } = {}) => { if (body) tux(g); head(g, { L: TAN, kind: 'slick', tone: BK, brow: '#17161c', stubble: 1, iris: ['#d8a868', '#6e4320', '#24130a'], mid: shadowBeard, ...o }); };
export const sleeve = { tux: ['#3c4250', '#242834', '#161922', '#0e1017'], cuff: ['#ffffff', '#eceaf0', '#c4c2d0', '#9a98a8'], lace: ['#fffaf2', '#f2dccb', '#d6b3a4', '#a07a78'] };
