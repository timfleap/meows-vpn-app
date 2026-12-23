// Персонаж на костях: кисти и ступни задаются точками, локти и колени считаются сами.
// Начало координат — таз, рост около 550 единиц. p.side — профиль (смотрит вправо), p.back — спиной.
import { at, box, el, line, path, lerp, clamp } from './kit.js';
export const DIMA = { skin: '#f2b890', skinD: '#dc9871', hair: '#b4472b', top: '#e8a92f', topD: '#c58a1e', legs: '#33466f', legsD: '#28375a', shoe: '#f4ecdc', glasses: true, hood: true };
export const MAN = { skin: '#e9a983', skinD: '#cf8a66', hair: '#2c2430', top: '#dfe9f2', topD: '#b9c9d8', legs: '#d8485a', legsD: '#b33548', shoe: '#5cc7d8', bare: true, stache: true };
export const GHOST = { skin: '#151a30', skinD: '#151a30', hair: '#0f1326', top: '#1a2140', topD: '#1a2140', legs: '#12172d', legsD: '#12172d', shoe: '#0f1326' };
function joint(a, b, l1, l2, s) { const dx = b[0] - a[0], dy = b[1] - a[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - .5), q = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - q * q)) * s, u = Math.atan2(dy, dx), c = Math.cos(u), n = Math.sin(u); return [[a[0] + c * q - n * h, a[1] + n * q + c * h], [a[0] + c * d, a[1] + n * d]]; }
function leg(g, C, hip, f, bend, dir, col) { const [k, e] = joint(hip, f, 118, 118, bend); line(g, [hip, k, e], col, 52); if (C.bare) line(g, [[lerp(k[0], e[0], .1), lerp(k[1], e[1], .1)], e], C.skin, 38); const a = f[2] ?? 0; at(g, e[0], e[1] + 6, () => { path(g, 'M-24 -16 H22 Q58 -4 60 20 H-26 Z', C.shoe); box(g, -26, 16, 87, 9, '#0003', 4); }, a, dir, 1); }
function arm(g, C, sh, h, bend, col) { const [e, w] = joint(sh, h, 96, 92, bend); line(g, [sh, e, w], C.bare ? C.skin : col, C.bare ? 36 : 46); if (C.bare) line(g, [sh, [lerp(sh[0], e[0], .35), lerp(sh[1], e[1], .35)]], col, 46); const a = Math.atan2(w[1] - e[1], w[0] - e[0]); at(g, w[0], w[1], () => { if (!C.bare) box(g, -10, -24, 16, 48, C.topD, 7); el(g, 20, 0, 23, 20, C.skin); line(g, [[18, -12], [30, -24]], C.skin, 13); line(g, [[34, 2], [44, 3]], C.skin, 24); }, a); }
function face(g, C, p) {
  const lx = (p.look?.[0] ?? 0) * 7, ly = (p.look?.[1] ?? 0) * 6, w = p.wide ?? 0, cx = p.side ? 26 : 0, xs = p.side ? [18] : [-23, 23], b = p.brow ?? 0;
  for (const x of xs) { const X = cx + x * (p.side ? .8 : 1); if (p.blink) line(g, [[X - 9, 2], [X + 9, 2]], '#3a2320', 5); else { if (w > 0) el(g, X, 0, 11 + 5 * w, 12 + 6 * w, '#fff'); el(g, X + lx, ly, 6.5, 7.5, '#2a1a1c'); el(g, X + lx + 2, ly - 3, 2, 2, '#fff'); } const s = p.side ? 1 : Math.sign(x); line(g, [[X - 13 * s, -26 - w * 8 - b * 7], [X + 13 * s, -26 - w * 8 + b * 7]], C.hair, 7); if (C.glasses) el(g, X, 1, 21, 21, '#ffffff1c', 0, '#23304f', 5); }
  if (C.glasses) line(g, p.side ? [[cx - 7, -2], [-18, -6]] : [[-3, -1], [3, -1]], '#23304f', 5);
  line(g, p.side ? [[cx + 26, 6], [cx + 36, 16], [cx + 25, 19]] : [[0, 10], [4, 17], [-1, 19]], C.skinD, 5); const mx = p.side ? cx + 12 : 0;
  if (C.stache) path(g, `M${mx - 24} 32 Q${mx} 16 ${mx + 24} 32 Q${mx} 27 ${mx - 24} 32`, C.hair, C.hair, 5);
  const m = p.mouth || 'flat'; if (m === 'o') el(g, mx, 38, 9, 12, '#5a1f28'); else if (m === 'yell') { el(g, mx, 40, 17, 17, '#5a1f28'); box(g, mx - 11, 26, 22, 6, '#fff', 2); } else if (m === 'smile') path(g, `M${mx - 17} 31 Q${mx} 52 ${mx + 17} 31 Z`, '#fff', '#5a1f28', 4); else if (m === 'sad') path(g, `M${mx - 14} 41 Q${mx} 28 ${mx + 14} 41`, null, '#5a1f28', 5); else if (m === 'teeth') { box(g, mx - 17, 30, 34, 14, '#fff', 5, '#5a1f28', 4); line(g, [[mx - 13, 37], [mx + 13, 37]], '#5a1f28', 2); } else line(g, [[mx - 11, 37], [mx + 11, 37]], '#5a1f28', 5);
}
function head(g, C, p) {
  const f = p.float ?? 0, hy = -4 * f; // в невесомости волосы встают
  if (!p.side) for (const x of [-57, 57]) el(g, x, 6, 11, 15, C.skinD); path(g, 'M-56 -14 Q-58 -62 0 -64 Q58 -62 56 -14 Q56 56 0 62 Q-56 56 -56 -14 Z', C.skin); if (p.side) el(g, -14, 8, 10, 14, C.skinD);
  if (!p.back) face(g, C, p); const u = -92 - 26 * f; if (p.back) path(g, `M-62 14 Q-72 -40 -50 -64 L-46 ${u + 14} L-22 -76 L-8 ${u} L10 -78 L30 ${u + 6} L44 -66 Q72 -40 62 14 Q0 44 -62 14 Z`, C.hair);
  else if (p.side) path(g, `M44 -34 Q30 -44 6 -38 Q2 -18 -22 -14 Q-30 10 -28 22 Q-64 22 -62 -20 Q-66 -62 -34 -74 L-30 ${u + 12 + hy} L-8 -80 L6 ${u} L22 -78 L42 ${u + 10} Q58 -62 44 -34 Z`, C.hair); else path(g, `M-60 -4 Q-70 -46 -48 -64 L-44 ${u + 14} L-22 -76 L-8 ${u} L10 -78 L30 ${u + 6} L44 -66 Q70 -46 60 -4 Q56 -34 34 -38 Q12 -26 -10 -40 Q-40 -44 -60 -4 Z`, C.hair);
}
export function person(g, C, p) {
  const s = p.s ?? 1, side = p.side, sh = side ? 10 : 66, hp = side ? 4 : 29, D = { hl: [-96, 6], hr: [96, 6], fl: [-34, 228], fr: [34, 228], ...p };
  at(g, p.x || 0, p.y || 0, () => {
    const up = (h) => { const a = -(p.lean || 0), c = Math.cos(a), n = Math.sin(a); return [h[0] * c - h[1] * n, h[0] * n + h[1] * c]; };
    const upper = fn => at(g, 0, 0, fn, p.lean || 0);
    if (side) upper(() => arm(g, C, [sh, -158], up(D.hl), p.bl ?? 1, C.topD));
    leg(g, C, [-hp, 0], D.fl, p.kl ?? (side ? -1 : .25), side || !p.out ? (side ? 1 : -1) : -1, C.legsD); leg(g, C, [hp, 0], D.fr, p.kr ?? (side ? -1 : -.25), 1, C.legs);
    upper(() => {
      if (p.back2) arm(g, C, [-sh, -158], up(D.hl), p.bl ?? 1, C.top); path(g, side ? 'M-42 14 Q-54 -90 -40 -168 Q0 -196 38 -168 Q52 -80 40 14 Z' : 'M-62 14 Q-72 -70 -84 -150 Q-74 -184 -30 -190 H30 Q74 -184 84 -150 Q72 -70 62 14 Z', C.top);
      if (C.bare) box(g, side ? -42 : -62, -4, side ? 82 : 124, 30, C.legs, 8); else box(g, side ? -43 : -63, -2, side ? 84 : 126, 20, C.topD, 9);
      if (C.hood && !side && !p.back) { path(g, 'M-46 -48 H46 L58 -8 H-58 Z', C.topD); path(g, 'M-50 -190 Q0 -140 50 -190 Q0 -160 -50 -190', C.topD, C.topD, 14); line(g, [[-18, -164], [-20, -118]], '#f7e6c4', 6); line(g, [[18, -164], [21, -126]], '#f7e6c4', 6); } if (C.hood && (side || p.back)) path(g, side ? 'M-30 -188 Q-70 -176 -58 -130 Q-34 -142 -10 -184 Z' : 'M-58 -188 Q0 -90 58 -188 Q0 -214 -58 -188', C.topD);
      box(g, -20, -214, 40, 36, C.skinD, 10); const h = p.head || [0, 0, 0]; at(g, h[0] + (side ? 8 : 0), -258 + h[1], () => head(g, C, p), h[2]);
      if (p.ring) { at(g, 0, -30, () => { g.beginPath(); g.ellipse(0, 0, 118, 44, 0, -.15, Math.PI + .15); g.lineWidth = 46; g.strokeStyle = '#ff6a5c'; g.stroke(); for (const [a, b] of [[.25, .6], [1.15, 1.55], [2.1, 2.5]]) { g.beginPath(); g.ellipse(0, 0, 118, 44, 0, a, b); g.strokeStyle = '#fff3e0'; g.stroke(); } }); }
      if (!side && !p.back2) arm(g, C, [-sh, -158], up(D.hl), p.bl ?? 1, C.top); arm(g, C, [side ? -4 : sh, -158], up(D.hr), p.br ?? -1, C.top); if (p.after) p.after();
    });
  }, p.r || 0, s * (p.flip ? -1 : 1), s);
}
export function hand(g, C = DIMA, grip = 0) { // крупная кисть, пальцы вверх, рукав вниз; grip 0..1
  path(g, 'M-78 110 L-130 1500 H130 L78 110 Z', C.top); box(g, -88, 90, 176, 62, C.topD, 24); path(g, 'M-66 110 Q-84 0 -66 -60 H66 Q84 0 66 110 Z', C.skin); for (let i = 0; i < 4; i++) { const x = -50 + i * 33, l = [92, 118, 112, 84][i] * (1 - .62 * grip); line(g, [[x, -46], [x + (i - 1.5) * 4, -46 - l]], i % 2 ? C.skin : C.skinD, 33); line(g, [[x, -46], [x + (i - 1.5) * 4, -46 - l]], C.skin, 29); } line(g, [[-54, 46], [lerp(-108, -40, grip), -8], [lerp(-118, -10, grip), -48]], C.skin, 38);
}
