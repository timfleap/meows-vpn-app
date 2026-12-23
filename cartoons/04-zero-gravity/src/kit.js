// Математика и простейшие фигуры. Всё рисуется на обычном 2D-canvas 1080x1920.
export const W = 1080, H = 1920, TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
export const ease = (t, a = 0, b = 1) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
export const out = (t, a = 0, b = 1) => 1 - Math.pow(1 - clamp((t - a) / (b - a)), 3), inn = (t, a = 0, b = 1) => clamp((t - a) / (b - a)) ** 3;
export const pop = (t, d = .28) => { const k = clamp(t / d) - 1; return 1 + 2.7 * k ** 3 + 1.7 * k * k; };
export const shake = (t, d = .5, a = 26) => t < 0 || t > d ? [0, 0] : [Math.sin(t * 91) * a * (1 - t / d) ** 2, Math.cos(t * 77) * a * (1 - t / d) ** 2];
export function rng(s) { return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function at(g, x, y, fn, r = 0, sx = 1, sy = sx) { g.save(); g.translate(x, y); if (r) g.rotate(r); if (sx !== 1 || sy !== 1) g.scale(sx, sy); fn(); g.restore(); }
export function cam(g, x, y, z = 1, r = 0, cy = 800) { g.translate(W / 2, cy); g.scale(z, z); g.rotate(r); g.translate(-x, -y); }
export function lg(g, x0, y0, x1, y1, ...c) { const q = g.createLinearGradient(x0, y0, x1, y1); c.forEach((s, i) => Array.isArray(s) ? q.addColorStop(s[0], s[1]) : q.addColorStop(i / (c.length - 1), s)); return q; }
export function rg(g, x, y, r, ...c) { const q = g.createRadialGradient(x, y, 0, x, y, r); c.forEach((s, i) => q.addColorStop(i / (c.length - 1), s)); return q; }
export function box(g, x, y, w, h, c, r = 0, st, lw = 4) { g.beginPath(); r ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); if (c) { g.fillStyle = c; g.fill(); } if (st) { g.strokeStyle = st; g.lineWidth = lw; g.stroke(); } }
export function el(g, x, y, rx, ry, c, r = 0, st, lw = 4) { g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), r, 0, TAU); if (c) { g.fillStyle = c; g.fill(); } if (st) { g.strokeStyle = st; g.lineWidth = lw; g.stroke(); } }
export function poly(g, p, c, st, lw = 4) { g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } if (st) { g.lineJoin = 'round'; g.strokeStyle = st; g.lineWidth = lw; g.stroke(); } }
export function line(g, p, c, w = 6, dash) { g.save(); g.lineCap = g.lineJoin = 'round'; if (dash) { g.setLineDash(dash[0]); g.lineDashOffset = dash[1] || 0; } g.strokeStyle = c; g.lineWidth = w; g.beginPath(); p.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](q[0], q[1])); g.stroke(); g.restore(); }
export function path(g, d, c, st, lw = 4) { const p = new Path2D(d); if (c) { g.fillStyle = c; g.fill(p); } if (st) { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = st; g.lineWidth = lw; g.stroke(p); } }
export function text(g, s, x, y, size, c = '#fff', align = 'center', font = '900', fam = 'MB') { g.font = `${font} ${size}px ${fam}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); }
export function glow(g, x, y, r, c, a = 1) { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha *= a; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(.35, c + '66'); q.addColorStop(1, c + '00'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
export function shade(g, x, y, rx, ry, a = .45) { g.save(); g.translate(x, y); g.scale(1, ry / rx); g.fillStyle = rg(g, 0, 0, rx, `rgba(4,6,16,${a})`, `rgba(4,6,16,${a * .7})`, 'rgba(4,6,16,0)'); g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); }
let L; // освещение: тёмный слой умножается на кадр, источники света его «прожигают». Координаты — в текущей системе.
export function light(g, amb, list = []) {
  L ??= Object.assign(document.createElement('canvas'), { width: 270, height: 480 }); const c = L.getContext('2d'), m = g.getTransform(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.fillStyle = amb; c.fillRect(0, 0, 270, 480); c.globalCompositeOperation = 'lighter'; c.setTransform(m.a / 4, m.b / 4, m.c / 4, m.d / 4, m.e / 4, m.f / 4);
  for (const l of list) if (l.poly) { c.fillStyle = l.c; c.beginPath(); l.poly.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); c.fill(); } else { c.fillStyle = rg(c, l.x, l.y, l.r, l.c, l.c + '88', l.c + '00'); c.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.imageSmoothingQuality = 'high'; g.drawImage(L, 0, 0, W, H); g.restore();
}
