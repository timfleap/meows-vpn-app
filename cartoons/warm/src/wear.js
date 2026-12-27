// Торсы: форма с жилетом, роба, свитер. Плечи как у suit() из body.js, шея начинается у y = 230.
import { box, el, lg, line, path, text } from '../../04-zero-gravity/src/kit.js';
import { INK } from './head.js';
import { clipTo } from './body.js';
const B = 'M-66 214 C-150 246 -258 262 -300 350 C-326 450 -322 700 -326 1000 L326 1000 C322 700 326 450 300 350 C258 262 150 246 74 214 Z';
export const CLOTH = { olive: ['#a8ac7c', '#7f8658', '#5a6242', '#3a402e'], brown: ['#b07a50', '#855236', '#5c3628', '#3a2220'], black: ['#5c6070', '#3a3d4a', '#262833', '#16171f'], mustard: ['#f6c65a', '#dc9a34', '#a8682c', '#6c4028'], wine: ['#c85a5a', '#96343e', '#62222e', '#3c1620'], coat: ['#8a7a9a', '#5e5272', '#3e364e', '#262233'] };
const wing = (g, c) => { for (const s of [-1, 1]) path(g, `M${s * 74} 206 L${s * 6} 288 L${s * 70} 344 L${s * 112} 232 Z`, c, INK, 5.5); };
export function uniform(g, { vest = 1 } = {}) {
  const o = CLOTH.olive, v = CLOTH.brown; path(g, B, lg(g, -300, 220, 300, 760, ...o), INK, 7); if (vest) { const D = 'M-196 262 L-104 236 L0 520 L104 236 L196 262 C214 400 236 520 240 1000 L-240 1000 C-236 520 -214 400 -196 262 Z'; path(g, D, lg(g, -220, 240, 220, 800, ...v)); clipTo(g, D, () => { for (let y = 240; y < 1000; y += 26) for (let x = -240; x < 250; x += 26) path(g, `M${x} ${y} l13 13 l13 -13`, null, '#2a161444', 4); }); path(g, D, null, INK, 7); path(g, 'M-104 236 L0 520 L104 236', null, v[0], 7); }
  path(g, 'M-24 268 L28 268 L18 308 L30 440 L0 510 L-28 440 L-14 308 Z', lg(g, -30, 260, 30, 520, '#4a4a3a', '#24261f'), INK, 5.5); wing(g, o[0]); for (const s of [-1, 1]) { path(g, `M${s * 150} 252 L${s * 290} 312 L${s * 276} 356 L${s * 140} 292 Z`, '#4a5238', INK, 5.5); line(g, [[s * 156, 270], [s * 278, 328]], '#d04a44', 6); for (const k of [.4, .7]) el(g, s * (150 + 130 * k), 272 + 60 * k, 8, 8, '#f0c860', 0, INK, 3); }
}
export function robe(g, name = '') {
  const c = CLOTH.black; path(g, 'M-60 214 L0 330 L66 214 Z', '#d8d4c8', INK, 6); path(g, B + ' M-60 214', lg(g, -300, 220, 300, 760, ...c), INK, 7); path(g, 'M-60 216 L0 372 L66 216 L20 236 L-20 236 Z', '#c8c4ba', INK, 6); wing(g, c[0]); line(g, [[0, 372], [0, 1000]], INK, 6); for (let i = 0; i < 5; i++) el(g, 18, 420 + i * 110, 9, 9, '#8a8c98', 0, INK, 4); path(g, 'M-230 370 C-236 560 -230 760 -238 1000 M236 370 C242 560 236 760 244 1000', null, '#0e0f1688', 6);
  box(g, 74, 440, 150, 62, '#f2eee0', 4, INK, 5); if (name) text(g, name, 149, 473, 34, '#1d1a22');
}
export function sweater(g, c = CLOTH.mustard) { path(g, B, lg(g, -300, 220, 300, 760, ...c)); clipTo(g, B, () => { for (let y = 280; y < 1000; y += 40) path(g, `M-330 ${y} Q0 ${y + 46} 330 ${y}`, null, c[3] + '44', 5); for (const x of [-120, 0, 120]) for (let y = 290; y < 1000; y += 56) path(g, `M${x - 18} ${y} q18 28 36 0 q-18 -28 -36 0`, null, c[3] + '66', 5); }); path(g, B, null, INK, 7); path(g, 'M-78 196 C-40 226 50 226 88 196 L94 262 C50 296 -44 296 -84 262 Z', lg(g, -80, 200, 90, 280, c[0], c[1], c[2]), INK, 6.5); for (let i = -3; i < 4; i++) line(g, [[i * 22 + 4, 220], [i * 23 + 4, 276]], c[3] + '66', 4); }
