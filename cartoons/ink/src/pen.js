// Перо: плавные и угловатые контуры, линия неровной толщины, «дыхание» рисунка, штриховка.
// Точка [x, y] — плавный изгиб, [x, y, 1] — острый угол.
export const W = 1080, H = 1920, TAU = Math.PI * 2;
export const C = { ink: '#0b0910', navy: '#17223a', blue: '#3b5c80', mist: '#8ea8b2', bone: '#f0e4cc', plum: '#4b1f36', red: '#e4262c', amber: '#f5b82e' }; // палитра: 6 спокойных и 2 акцента
export const pen = { f: 0, boil: 1.4, light: [.5, .86] }; // f — номер рисунка, light — куда падает тень (там линия толще)
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
export function rng(s) { return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const mir = P => [...P, ...P.filter(q => Math.abs(q[0]) > .5).map(q => [-q[0], ...q.slice(1)]).reverse()]; // правая половина сверху вниз -> симметричный контур
export const mix = (A, B, k) => A.map((q, i) => [lerp(q[0], B[i][0], k), lerp(q[1], B[i][1], k), q[2]]); // перетекание одной формы в другую
export function curve(P, close = true, step = 9) {
  const n = P.length, Q = [], p = i => P[(i + n) % n], tan = i => { if (p(i)[2] || (!close && (i === 0 || i === n - 1))) return null; const a = p(i - 1), b = p(i + 1); return [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2]; };
  for (let i = 0; i < (close ? n : n - 1); i++) {
    const a = p(i), b = p(i + 1), d = [b[0] - a[0], b[1] - a[1]]; let m = tan(i), k = tan(i + 1); if (!m && !k) m = k = d; else if (!m) m = [1.5 * d[0] - .5 * k[0], 1.5 * d[1] - .5 * k[1]]; else if (!k) k = [1.5 * d[0] - .5 * m[0], 1.5 * d[1] - .5 * m[1]];
    const c = Math.max(1, Math.ceil(Math.hypot(...d) / step)); for (let j = 0; j < c; j++) { const t = j / c, t2 = t * t, t3 = t2 * t, h = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, 3 * t2 - 2 * t3, t3 - t2]; Q.push([h[0] * a[0] + h[1] * m[0] + h[2] * b[0] + h[3] * k[0], h[0] * a[1] + h[1] * m[1] + h[2] * b[1] + h[3] * k[1]]); }
  }
  if (!close) Q.push(P[n - 1].slice(0, 2)); return Q;
}
function boil(Q, s) { const f = (pen.f % 4) * 1.7 + s * 5.3, b = pen.boil; let l = 0; return Q.map((q, i) => { if (i) l += Math.hypot(q[0] - Q[i - 1][0], q[1] - Q[i - 1][1]); return [q[0] + b * (Math.sin(l * .023 + f) + .6 * Math.sin(l * .071 + f * 2.3)), q[1] + b * (Math.cos(l * .019 + f * 1.4) + .6 * Math.sin(l * .063 + f * 3.1))]; }); }
const trace = (g, Q, close = true) => { g.beginPath(); Q.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); if (close) g.closePath(); };
function outline(g, Q, close, w, c, s, taper) {
  const n = Q.length; if (n < 2) return; let area = 0, L = 0; for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; if (i < n - 1) L += Math.hypot(b[0] - a[0], b[1] - a[1]); }
  const sg = area > 0 ? 1 : -1, A = [], B = []; let l = 0;
  for (let i = 0; i < n; i++) {
    const a = Q[close ? (i + n - 1) % n : Math.max(0, i - 1)], b = Q[close ? (i + 1) % n : Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / d * sg, ny = -(b[0] - a[0]) / d * sg; if (i) l += Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]);
    let h = w / 2 * (1 + .22 * Math.sin(l * .017 + s * 9)); if (close) h *= .55 + .95 * Math.max(0, nx * pen.light[0] + ny * pen.light[1]); else { const [t0, t1] = taper; if (t0) h *= Math.min(1, (l / (L * t0) + .06)) ** .8; if (t1) h *= Math.min(1, ((L - l) / (L * t1) + .04)) ** .8; }
    A.push([Q[i][0] + nx * h, Q[i][1] + ny * h]); B.push([Q[i][0] - nx * h, Q[i][1] - ny * h]);
  }
  g.fillStyle = c; g.beginPath(); if (close) { for (const X of [A, B]) { X.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); g.closePath(); } g.fill('evenodd'); } else { [...A, ...B.reverse()].forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); g.closePath(); g.fill(); }
}
// Замкнутая фигура: плоская заливка, рисунок внутри (тени, узор), сверху контур тушью
export function shape(g, P, fill, { w = 8, c = C.ink, s = 1, step = 9, inside } = {}) { const Q = boil(curve(P, true, step), s); if (fill) { trace(g, Q); g.fillStyle = fill; g.fill(); } if (inside) { g.save(); trace(g, Q); g.clip(); inside(g); g.restore(); } if (w) outline(g, Q, true, w, c, s); }
// Мазок пером: тонкие концы, taper — какая доля длины сходит на нет с каждой стороны
export function stroke(g, P, w = 8, c = C.ink, { s = 1, taper = [.4, .4], step = 9 } = {}) { outline(g, boil(curve(P, false, step), s), false, w, c, s, taper); }
// Перистая тень: клинья от края тени в сторону света
export function feather(g, P, ang, len, gap, c = C.ink, s = 1) { const r = rng(s * 97 + 3); let v = 0; const Q = boil(curve(P, false, gap * .6), s).filter((_, i, A) => { if (i === 0 || i === A.length - 1) return true; v += .6; if (v < .55 + r() * .9) return false; v = 0; return true; }), dx = Math.cos(ang), dy = Math.sin(ang); g.fillStyle = c; g.beginPath(); for (let i = 0; i < Q.length - 1; i++) { const a = Q[i], b = Q[i + 1], k = len * (.18 + 1.15 * r() ** 1.7); g.moveTo(a[0] - dx * 3, a[1] - dy * 3); g.lineTo((a[0] + b[0]) / 2 + dx * k, (a[1] + b[1]) / 2 + dy * k); g.lineTo(b[0] - dx * 3, b[1] - dy * 3); } g.fill(); }
// Штриховка прямоугольника (обычно внутри shape.inside)
export function hatch(g, x, y, w, h, ang, gap, lw, c = C.ink, s = 1, fill = .8) { const r = rng(s * 31 + 7), R = Math.hypot(w, h) / 2; g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(ang); for (let q = -R; q < R; q += gap) { let a = -R; while (a < R) { const l = (60 + r() * 240) * (fill + .2); if (r() < fill + .15) stroke(g, [[a, q + r() * 3], [a + l, q + (r() - .5) * 5]], lw * (.7 + r() * .6), c, { s: q, step: 40 }); a += l + 8 + r() * 50 * (1.2 - fill); } } g.restore(); }
export const at = (g, x, y, fn, r = 0, sx = 1, sy = sx) => { g.save(); g.translate(x, y); if (r) g.rotate(r); if (sx !== 1 || sy !== 1) g.scale(sx, sy); fn(g); g.restore(); };
export const rect = (x, y, w, h, k = 0) => [[x, y, 1], [x + w, y + k, 1], [x + w, y + h, 1], [x, y + h - k, 1]];
export const ring = (x, y, rx, ry = rx, n = 10) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * rx, y + Math.sin(i / n * TAU) * ry]);
export const fillAll = (g, c, a = 1) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.fillStyle = c; g.fillRect(0, 0, W, H); g.restore(); };
