// Перо: плоская заливка, толстый чёрный контур, тень второй заливкой внутри формы.
export let g; export const use = c => { g = c; };
export const INK = '#0a0b12', PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
export const ease = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
export const back = (t, a, b) => { const k = clamp((t - a) / (b - a)) - 1; return 1 + 2.4 * k * k * k + 1.4 * k * k; };   // с лёгким перелётом
export const rnd = i => { const x = sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export function at(x, y, fn, { r = 0, s = 1, sx = 1, sy = 1, a = 1 } = {}) { g.save(); g.translate(x, y); g.rotate(r); g.scale(s * sx, s * sy); g.globalAlpha *= a; fn(); g.restore(); }
export function draw(p, fill, w = 12, shade) {
  if (typeof p === 'string') p = new Path2D(p);
  if (fill) { g.fillStyle = fill; g.fill(p); }
  if (shade) { g.save(); g.clip(p); shade(); g.restore(); }
  if (w) { g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.stroke(p); }
}
export const oval = (x, y, rx, ry = rx, r = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, r, 0, 2 * PI); return p; };
export const rect = (x, y, w, h, r = 0) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
export const poly = (...q) => { const p = new Path2D(); q.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); return p; };
export function line(d, w = 10, c = INK, a = 1) { g.save(); g.globalAlpha *= a; g.strokeStyle = c; g.lineWidth = w; g.lineJoin = g.lineCap = 'round'; g.stroke(typeof d === 'string' ? new Path2D(d) : d); g.restore(); }
export function limb(d, w, c, o = 12, hi) { line(d, w + o * 2); line(d, w, c); if (hi) { g.save(); g.translate(-w * .2, -w * .12); line(d, w * .22, hi); g.restore(); } }
export const wash = (c, a) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.fillStyle = c; g.fillRect(0, 0, 1080, 1920); g.restore(); };
export const blinkAt = (t, list) => Math.max(0, ...list.map(q => clamp(1 - abs(t - q) / .085)));
