// Улица: небо, силуэты домов, панелька, машина, деревья, человек-ориентир.
import { at, box, el, lerp, lg, line, path, poly, rng, glow, clamp, W, H } from './kit.js';
export const DUSK = ['#111a42', '#2b3a7d', '#7d5aa6', '#ef8078', '#ffc583'], ZERO = ['#04121f', '#0a3044', '#12606a', '#3fa596', '#a9e3c4'];
export function sky(g, c = DUSK, y0 = 0, y1 = 1250) { g.fillStyle = lg(g, 0, y0, 0, y1, ...c); g.fillRect(-200, -200, W + 400, H + 400); }
export function stars(g, a = 1, h = 700) { const r = rng(4); for (let i = 0; i < 70; i++) { g.globalAlpha = a * (.2 + r() * .7); el(g, r() * W, r() * h, 1.5 + r() * 2, 1.5 + r() * 2, '#dff3ff'); } g.globalAlpha = 1; }
export function skyline(g, base, seed, col, win, o = {}) {
  const r = rng(seed); let x = -260 + (o.x || 0); const n = o.n || 18; for (let i = 0; i < n; i++) { const w = 80 + r() * 90, h = (170 + r() * 330) * (o.h || 1); box(g, x, base - h, w, h + 700, col); if (r() > .6) box(g, x + w * .4, base - h - 46, 7, 50, col); for (let a = 0; a < w - 32; a += 26) for (let b = 24; b < h; b += 36) { const q = r(); if (q > .55) { g.globalAlpha = .25 + q * .6; box(g, x + 14 + a, base - h + b, 12, 17, win); } } g.globalAlpha = 1; x += w + 6 + r() * 26; }
}
export function win(g, x, y, w, h, c, o = {}) { box(g, x - 7, y - 7, w + 14, h + 14, o.frame || '#cbbfca'); box(g, x, y, w, h, c); if (o.lit) { g.fillStyle = lg(g, 0, y, 0, y + h, '#fff6', '#fff0'); g.fillRect(x, y, w, h); } box(g, x + w * .5 - 4, y, 8, h, o.frame || '#cbbfca'); if (o.curt) { box(g, x, y, w * .17, h, o.curt); box(g, x + w * .83, y, w * .17, h, o.curt); } box(g, x - 14, y + h + 5, w + 28, 10, o.sill || '#a596aa'); }
export function house(g, x, top, cols, rows, o = {}) { // ячейка 190x210
  const w = cols * 190 + 40, h = rows * 210 + 60, r = rng(o.seed || 7); box(g, x, top, w, h, lg(g, x, 0, x + w, 0, o.a || '#6d5583', o.b || '#4a3c69')); box(g, x - 16, top - 24, w + 32, 30, o.roof || '#2c2647');
  for (let j = 0; j < rows; j++) { box(g, x, top + 44 + j * 210 + 170, w, 4, '#0002'); for (let i = 0; i < cols; i++) { const q = r(), X = x + 60 + i * 190, Y = top + 50 + j * 210, id = i + ',' + j; if (i) box(g, x + 18 + i * 190, top + j * 210, 3, 210, '#0001'); const lit = o.dark ? q > .8 : q > .42; win(g, X, Y, 108, 132, lit ? (o.alarm ? '#ff5a56' : o.dark ? '#d9a45a' : '#ffd98a') : (o.off || '#231f3d'), { lit, curt: lit && q > .75 ? '#0003' : 0, frame: o.frame }); o.cell?.(id, X, Y); } }
}
export function car(g, x, y, s, c = '#e2574c', o = {}) { // y — земля; o.up — кузов приподнят над колёсами
  const u = o.up || 0; at(g, x, y, () => {
    if (o.spring) for (const X of [-118, 118]) { const n = 7, a = -70, b = -118 - u; line(g, Array.from({ length: n * 2 + 1 }, (_, i) => [X + (i % 2 ? 22 : -22), lerp(a, b, i / (n * 2))]), '#ffcf3f', 9); }
    for (const X of [-118, 118]) { el(g, X, -44, 45, 45, '#191a2c'); el(g, X, -44, 22, 22, '#9aa3b8'); for (let i = 0; i < 5; i++) { const a = i * 1.257 + (o.roll || 0); line(g, [[X, -44], [X + Math.cos(a) * 19, -44 + Math.sin(a) * 19]], '#5b6379', 5); } }
    at(g, 0, -u, () => { g.globalAlpha *= o.xray ?? 1; path(g, 'M-218 -62 Q-232 -128 -196 -140 L-150 -148 Q-120 -222 -78 -226 H46 Q82 -226 128 -146 L196 -130 Q226 -122 220 -62 H172 A54 54 0 0 0 64 -62 H-64 A54 54 0 0 0 -172 -62 Z', c); path(g, 'M-122 -150 Q-98 -204 -72 -206 H-24 V-150 Z M-8 -206 H40 Q64 -204 98 -150 H-8 Z', o.glass || '#22335c'); box(g, -218, -92, 436, 9, '#0002'); box(g, 196, -122, 24, 22, '#fff2b8', 6); box(g, -222, -126, 18, 26, '#ff7a6a', 5); line(g, [[-46, -132], [-24, -132]], '#0004', 6); });
  }, o.r || 0, s * (o.flip ? -1 : 1), s);
}
export function tree(g, x, y, s, c = '#0d1026') { at(g, x, y, () => { box(g, -14, -200, 28, 210, c); el(g, 0, -300, 130, 140, c); el(g, -92, -250, 90, 90, c); el(g, 96, -240, 84, 86, c); }, 0, s); }
export function lamp(g, x, y, on = 1, c = '#171a35') { box(g, x - 7, y - 620, 14, 620, c); box(g, x - 7, y - 620, 100, 12, c); box(g, x + 60, y - 614, 66, 14, on ? '#ffe9b0' : '#445', 6); if (on) glow(g, x + 92, y - 600, 230, '#ffd58a', .5 * on); }
export function birds(g, x, y, t) { for (let i = 0; i < 7; i++) { const X = x + (i * 53) % 190 + t * 22, Y = y + (i * 37) % 80, f = Math.sin(t * 9 + i) * 8; line(g, [[X - 14, Y - f], [X, Y], [X + 14, Y - f]], '#1a1d3f', 4); } }
export function board(g, x, y, w, h, c, lines, t = 1) { for (const X of [.22, .78]) box(g, x + w * X - 6, y + h, 12, 60, '#231f3d'); at(g, x + w / 2, y + h / 2, () => { box(g, -w / 2 - 10, -h / 2 - 10, w + 20, h + 20, '#231f3d', 6); box(g, -w / 2, -h / 2, w, h, c); lines.forEach(([s, yy, z, col]) => { g.font = `900 ${z}px MB`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col || '#fff'; g.fillText(s, 0, yy); }); }, 0, 1, clamp(t)); }
