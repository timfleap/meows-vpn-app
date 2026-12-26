// Всё, что за стеклом: размытые огни, дорога, снег, новогодний город, такси снаружи.
import { W, H, TAU, at, box, clamp, el, glow, lerp, lg, line, path, poly, rg, rng, text } from '../../04-zero-gravity/src/kit.js';
export const GOLD = ['#ffb84d', '#ff8f3a', '#ffd98a', '#ff5a5a', '#4fd6c8', '#7aa8ff'];
// Боке: огни уезжают вбок. k — сколько огней осталось (за городом почти ноль)
export function bokeh(g, t, { n = 34, seed = 1, y0 = 200, y1 = 900, v = 90, k = 1, r = 46, cols = GOLD } = {}) {
  const q = rng(seed); g.save(); g.globalCompositeOperation = 'screen';
  for (let i = 0; i < n; i++) { const x0 = q() * 1500, y = lerp(y0, y1, q()), R = r * (.35 + q() * .9), c = cols[q() * cols.length | 0], z = .5 + q(), a = q(), show = clamp((k - i / n) * n); if (!show) continue; const x = ((x0 + t * v * z) % 1500 + 1500) % 1500 - 210;
    g.globalAlpha = show * (.28 + a * .4) * (.85 + .15 * Math.sin(t * 3 + i)); g.fillStyle = rg(g, x, y, R, c + '99', c + 'aa', c + 'dd', c + '00'); g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); }
  g.restore();
}
export function snow(g, t, { n = 90, v = 260, wind = 60, a = .8, s = 1, seed = 3 } = {}) { // хлопья падают мимо камеры
  const q = rng(seed); g.save(); g.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const z = .3 + q() * q() * 1.4, y = (q() * 2100 + t * v * z) % 2100 - 90, x = ((q() * 1300 + t * wind * z + Math.sin(t * 1.3 + i) * 22) % 1300 + 1300) % 1300 - 110; g.globalAlpha = a * (.25 + z * .5); el(g, x, y, 3.2 * z * s + 1, 3.4 * z * s + 1, '#fff'); } g.restore();
}
export function rush(g, t, cx, cy, { n = 80, a = .8, seed = 5, v = .55 } = {}) { // снег летит в лобовое из точки схода
  const q = rng(seed); g.save(); g.lineCap = 'round'; for (let i = 0; i < n; i++) { const an = q() * TAU, k = (q() + t * v * (.6 + q() * .8)) % 1, d = k * k * 1100, d2 = (k + .025) ** 2 * 1100; g.globalAlpha = a * clamp(k * 3) * (1 - k * .5); g.strokeStyle = '#e8f1ff'; g.lineWidth = 1 + k * 6; g.beginPath(); g.moveTo(cx + Math.cos(an) * d, cy + Math.sin(an) * d * .8); g.lineTo(cx + Math.cos(an) * d2, cy + Math.sin(an) * d2 * .8); g.stroke(); } g.restore();
}
// Дорога из машины. city 1 — проспект с гирляндами, 0 — тёмная трасса в лесу. (cx, cy) — точка схода
export function road(g, t, { city = 1, cx = 540, cy = 700, v = 1, low = 1500 } = {}) {
  g.fillStyle = lg(g, 0, cy - 700, 0, cy, '#141238', city > .5 ? '#3a2a66' : '#1c2450', city > .5 ? '#c9677a' : '#33477a'); g.fillRect(-200, cy - 900, 1500, 900); const q = rng(8);
  if (city > .02) { g.save(); g.globalAlpha = city; for (const s of [-1, 1]) for (let i = 9; i >= 0; i--) { const z = ((i / 10 + (t * v * .035) % .1)), k = 1 / (1.12 - z), X = cx + s * (70 + 26 * k * k), w = 38 * k * k, h = (90 + (i * 53 % 70)) * k * 1.5; box(g, s > 0 ? X : X - w, cy - h, w, h + 40, ['#2a2150', '#3a2a5e', '#231c48'][i % 3]); for (let a = 0; a < 3; a++) for (let b = 0; b < 6; b++) if ((a * 7 + b * 3 + i) % 3) box(g, (s > 0 ? X : X - w) + w * (.12 + a * .3), cy - h + h * (.08 + b * .15), w * .16, h * .08, (a + b + i) % 4 ? '#ffc766' : '#ff8d6b'); } g.restore(); }
  if (city < .98) { g.save(); g.globalAlpha = 1 - city; for (let i = 0; i < 60; i++) { const x = -160 + i * 25 + q() * 20, h = (60 + q() * 90) * (1 + Math.abs(x - cx) / 260), b = cy + 14; path(g, `M${x - h * .2} ${b} L${x} ${b - h} L${x + h * .2} ${b} Z`, i % 2 ? '#101838' : '#18234c'); } el(g, cx + 250, cy - 430, 46, 46, '#fff3d6'); glow(g, cx + 250, cy - 430, 260, '#ffe2a8', .5); g.restore(); }
  g.fillStyle = lg(g, 0, cy, 0, low, city > .5 ? '#8a6a9c' : '#3d5288', city > .5 ? '#6a6aa4' : '#5d7ab4', '#c4d6f4'); g.fillRect(-200, cy, 1500, low - cy + 40);
  poly(g, [[cx - 16, cy], [cx + 16, cy], [cx + 980, low + 40], [cx - 980, low + 40]], lg(g, 0, cy, 0, low, city > .5 ? '#4a3a66' : '#26345e', '#39476e', '#5f6f96'));
  for (let i = 0; i < 9; i++) { const z = (i / 9 + t * v * .5) % 1, k = z * z * z, y = lerp(cy, low, k), y2 = lerp(cy, low, Math.min(1.1, k * 1.35 + .004)), w = 1 + 17 * k; poly(g, [[cx - w, y], [cx + w, y], [cx + w * 1.3, y2], [cx - w * 1.3, y2]], '#fdf3d8'); }
  for (let i = 6; i >= 0; i--) { const z = (i / 7 + t * v * .32) % 1, k = z * z * z, y = lerp(cy, low, k); for (const s of [-1, 1]) { const x = cx + s * (22 + 1050 * k), h = 60 + 1250 * k; if (city > .5) { line(g, [[x, y], [x, y - h], [x - s * h * .22, y - h * 1.04]], '#2a2146', 2 + 20 * k); glow(g, x - s * h * .22, y - h * 1.02, 30 + 420 * k, '#ffc060', .8 * city); el(g, x - s * h * .22, y - h * 1.02, 3 + 18 * k, 2 + 9 * k, '#fff0c8'); } else line(g, [[x, y], [x, y - h * .16]], '#ff7a4a', 2 + 13 * k); }
    if (city > .5) for (let j = 0; j <= 12; j++) { const u = j / 12, x = lerp(cx - 22 - 1050 * k, cx + 22 + 1050 * k, u), Y = y - (60 + 1250 * k) * (.98 - .3 * Math.sin(u * Math.PI) * .6); if (k > .004) { el(g, x, Y, 1.5 + 11 * k, 1.5 + 11 * k, GOLD[(j + i) % 6]); if (k > .05 && j % 3 === 0) glow(g, x, Y, 90 * k + 14, GOLD[(j + i) % 6], .7); } } }
  g.save(); g.globalCompositeOperation = 'screen'; const L = g.createRadialGradient(cx, low, 20, cx, low - 120, 760); L.addColorStop(0, city > .5 ? '#ffd9a055' : '#fff0c8cc'); L.addColorStop(1, '#ffe0a000'); g.fillStyle = L; poly(g, [[cx - 60, cy + 40], [cx + 60, cy + 40], [cx + 900, low + 40], [cx - 900, low + 40]], L); g.restore();
}
// Такси сбоку. Начало — низ между колёс, длина ~1000
export function cab(g, t, { v = 1, inside = 1, lamp = 1 } = {}) {
  el(g, 0, 8, 520, 26, '#0b0a2288'); const B = lg(g, 0, -330, 0, -30, '#ffd23f', '#f5b01e', '#b8701a');
  path(g, 'M-490 -60 C-500 -150 -470 -182 -400 -190 L-300 -206 L-190 -318 C-176 -334 -160 -338 -140 -338 L120 -338 C146 -338 166 -330 184 -314 L300 -204 L430 -180 C480 -168 500 -140 496 -60 Q494 -40 470 -40 L-466 -40 Q-488 -40 -490 -60 Z', B, '#1a1230', 8);
  path(g, 'M-262 -206 L-168 -302 Q-160 -310 -146 -310 L-16 -310 L-16 -206 Z M8 -310 L112 -310 Q132 -310 146 -298 L246 -206 L8 -206 Z', inside ? lg(g, 0, -310, 0, -206, '#5a3a6a', '#ffb45a') : '#2a2a52', '#1a1230', 7);
  if (inside) { path(g, 'M50 -206 C44 -250 62 -286 92 -286 C122 -286 140 -250 134 -206 Z', '#2a1a30'); el(g, 92, -272, 27, 20, '#e0a030'); path(g, 'M-150 -206 C-156 -250 -140 -284 -112 -284 C-84 -284 -68 -250 -74 -206 Z', '#2a2240'); el(g, -112, -274, 24, 17, '#d5dae4'); }
  for (let i = 0; i < 22; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) box(g, -240 + i * 22, -160 + j * 20, 22, 20, '#1a1230'); line(g, [[-4, -206], [-4, -52]], '#a8641a', 5); for (const x of [-60, 60]) line(g, [[x, -184], [x + 40, -184]], '#fff0b8', 8);
  path(g, 'M-70 -340 L-54 -392 L54 -392 L70 -340 Z', lamp ? '#fff1b0' : '#c9b070', '#1a1230', 6); text(g, 'ТАКСИ', 0, -364, 29, '#1a1230'); if (lamp) glow(g, 0, -366, 190, '#ffd98a', .6);
  el(g, 484, -132, 20, 28, '#fff6d8', 0, '#1a1230', 5); box(g, -500, -158, 24, 50, '#ff3f4a', 8, '#1a1230', 5); glow(g, 520, -130, 300, '#ffe9a8', .8); glow(g, -500, -132, 170, '#ff3a4a', .7);
  for (const X of [-300, 306]) { el(g, X, -46, 76, 76, '#14102a', 0, '#0a0818', 6); at(g, X, -46, () => { el(g, 0, 0, 46, 46, '#b9c3da'); for (let i = 0; i < 5; i++) line(g, [[0, 0], [Math.cos(i * 1.257) * 40, Math.sin(i * 1.257) * 40]], '#4a5274', 11); el(g, 0, 0, 13, 13, '#2a2f4a'); }, t * v * 9); }
  path(g, 'M-190 -330 C-120 -352 120 -352 170 -326 L150 -318 C90 -336 -110 -336 -180 -318 Z', '#eef4ff');
}
// Новогодняя улица сбоку: дома, окна, гирлянда, ёлка. x — сдвиг камеры
export function town(g, t, x = 0, { gy = 1300 } = {}) {
  g.fillStyle = lg(g, 0, 0, 0, gy, '#141238', '#3c2c70', '#d06f80', '#ffb27a'); g.fillRect(0, 0, W, gy); const q = rng(4); for (let i = 0; i < 60; i++) el(g, q() * W, q() * 600, 1.6, 1.6, '#ffffff99'); el(g, 860, 300, 58, 58, '#fff3d6'); glow(g, 860, 300, 300, '#ffe2a8', .5);
  for (const [par, base, cols, sc] of [[.35, gy - 60, ['#4a3a7c', '#54407e'], .8], [1, gy, ['#2e2456', '#3a2a5c', '#28234e'], 1]]) for (let i = 0; i < 14; i++) { const w = 250 * sc, X = ((i * w - x * par) % (14 * w) + 14 * w) % (14 * w) - w, h = (430 + (i * 137 % 260)) * sc; if (X > W) continue; box(g, X, base - h, w - 8, h, cols[i % cols.length]); box(g, X - 6, base - h - 16, w + 4, 22, '#eaf1ff', 9); for (let a = 0; a < 4; a++) for (let b = 0; b < 8; b++) if (base - h + 40 + b * 78 * sc < base - 90 && (a * 5 + b * 3 + i * 2) % 4) box(g, X + (24 + a * 54) * sc, base - h + (44 + b * 78 * sc), 30 * sc, 44 * sc, par < 1 ? '#ffb87a77' : ['#ffd27a', '#ffb050', '#ffe6b0'][(a + b) % 3], 4); }
  const T = ((700 - x * 1.05) % 1900 + 1900) % 1900 - 300; for (let i = 0; i < 4; i++) path(g, `M${T - 190 + i * 38} ${gy - 60 - i * 110} L${T} ${gy - 300 - i * 110} L${T + 190 - i * 38} ${gy - 60 - i * 110} Z`, i % 2 ? '#1f6b5c' : '#268070'); for (let i = 0; i < 26; i++) { const u = (i * .137) % 1, X = T + Math.sin(i * 2.4) * 160 * (1 - u), Y = gy - 80 - u * 480; el(g, X, Y, 8, 8, GOLD[i % 6]); if (i % 3 === 0) glow(g, X, Y, 60, GOLD[i % 6], .5 + .4 * Math.sin(t * 5 + i)); } glow(g, T, gy - 650, 130, '#ffe08a', 1); el(g, T, gy - 640, 15, 15, '#fff6c8');
  for (let i = -1; i < 5; i++) { const X = i * 380 - (x * 1.2) % 380; line(g, [[X, gy + 10], [X, gy - 470], [X + 60, gy - 500]], '#1c1638', 14); glow(g, X + 66, gy - 490, 260, '#ffc060', .7); el(g, X + 66, gy - 492, 26, 13, '#fff0c8'); for (let j = 0; j <= 10; j++) { const u = j / 10; el(g, X + 380 * u, gy - 440 + Math.sin(u * Math.PI) * 90, 8, 8, GOLD[(j + i + 6) % 6]); } }
  g.fillStyle = lg(g, 0, gy, 0, H, '#dfe6fb', '#9aa6d6', '#4a4c86'); g.fillRect(0, gy, W, H - gy); box(g, 0, gy + 70, W, 200, '#4a4672'); for (let i = -1; i < 6; i++) box(g, i * 260 - (x * 1.3) % 260, gy + 164, 130, 9, '#f6ecd0', 4);
}
