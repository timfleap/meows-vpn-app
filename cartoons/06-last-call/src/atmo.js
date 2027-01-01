// Атмосфера: туман, лучи, пыль, дождь, контровой свет, зерно, помехи.
import { W, H, TAU, clamp, lerp, rng } from '../../04-zero-gravity/src/kit.js';
const C = {}, cv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
export const layer = (n, w = W, h = H) => C[n + w] ??= cv(w, h);
// Рисует fn на отдельном слое и добавляет светящуюся кромку со стороны (dx, dy): фигура отделяется от тёмного фона. У границы кадра кромки нет
export function lit(g, fn, { rim = '#a9c8ff', dx = -7, dy = -5, a = .9, soft = .4, shade } = {}) {
  const A = layer('litA'), B = layer('litB'), a1 = A.getContext('2d'), b = B.getContext('2d'); a1.setTransform(1, 0, 0, 1, 0, 0); a1.globalCompositeOperation = 'source-over'; a1.globalAlpha = 1; a1.clearRect(0, 0, W, H); a1.setTransform(g.getTransform()); a1.save(); fn(a1); a1.restore(); a1.setTransform(1, 0, 0, 1, 0, 0);
  if (shade) { a1.globalCompositeOperation = 'source-atop'; a1.fillStyle = shade; a1.fillRect(0, 0, W, H); a1.globalCompositeOperation = 'source-over'; }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(A, 0, 0);
  for (const [k, q] of [[1, a], [3.4, a * soft]]) { b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, W, H); b.drawImage(A, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = rim; b.fillRect(0, 0, W, H); b.globalCompositeOperation = 'destination-out'; b.drawImage(A, -dx * k, -dy * k); b.clearRect(dx < 0 ? 0 : W - dx * k, 0, Math.abs(dx * k), H); b.clearRect(0, dy < 0 ? 0 : H - dy * k, W, Math.abs(dy * k)); g.globalAlpha = q; g.globalCompositeOperation = 'screen'; g.drawImage(B, 0, 0); }
  g.restore();
}
function cloud() { // бесшовный шум 512
  const c = cv(512, 512), x = c.getContext('2d'), d = x.createImageData(512, 512), S = 512, f = new Float32Array(S * S); let amp = 1;
  for (const n of [4, 8, 16, 32, 64]) { const r = rng(n * 7), v = Array.from({ length: n * n }, r), q = S / n; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const X = i / q | 0, Y = j / q | 0, s = t => t * t * (3 - 2 * t), u = s(i / q - X), w = s(j / q - Y), P = (a, b) => v[(b % n) * n + a % n]; f[j * S + i] += amp * lerp(lerp(P(X, Y), P(X + 1, Y), u), lerp(P(X, Y + 1), P(X + 1, Y + 1), u), w); } amp *= .55; }
  for (let i = 0; i < f.length; i++) { d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = 255; d.data[i * 4 + 3] = clamp((f[i] / 2.1 - .42) * 3) * 255; } x.putImageData(d, 0, 0); return c;
}
export function fog(g, t, col = '#8fb0d8', a = .3, y0 = 0, y1 = H, sc = 3, v = 40) { // два слоя тумана плывут навстречу
  C.fog ??= cloud(); const k = 'fog' + col; if (!C[k]) { C[k] = cv(512, 512); const x = C[k].getContext('2d'); x.drawImage(C.fog, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, 512, 512); }
  const F = layer('fogL', 270, 480), f = F.getContext('2d'); f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, 270, 480); for (const [q, d, o] of [[sc, 1, 0], [sc * 1.7, -.7, 200]]) { const z = 512 * q / 4; f.globalAlpha = .7; for (let X = ((t * v * d / 4 + o) % z + z) % z - z; X < 270; X += z) for (let Y = ((t * -6 / 4 + o) % z + z) % z - z; Y < 480; Y += z) f.drawImage(C[k], X, Y, z, z); } f.globalAlpha = 1; f.globalCompositeOperation = 'destination-in'; const m = f.createLinearGradient(0, y0 / 4, 0, y1 / 4); m.addColorStop(0, '#0000'); m.addColorStop(.35, '#000'); m.addColorStop(.75, '#000'); m.addColorStop(1, y1 >= H ? '#000' : '#0000'); f.fillStyle = m; f.fillRect(0, 0, 270, 480);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'screen'; g.globalAlpha = a; g.imageSmoothingQuality = 'high'; g.drawImage(F, 0, 0, W, H); g.restore();
}
export function beam(g, p, col, a = .4) { // луч: p = [x0,y0, x1,y1, ширина0, ширина1]
  const [x0, y0, x1, y1, w0, w1] = p, l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l, ny = (x1 - x0) / l; g.save(); g.globalCompositeOperation = 'screen'; const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, col); q.addColorStop(1, col + '00'); g.fillStyle = q; for (const s of [1, .72, .45]) { g.globalAlpha = a * .45; g.beginPath(); g.moveTo(x0 + nx * w0 * s, y0 + ny * w0 * s); g.lineTo(x1 + nx * w1 * s, y1 + ny * w1 * s); g.lineTo(x1 - nx * w1 * s, y1 - ny * w1 * s); g.lineTo(x0 - nx * w0 * s, y0 - ny * w0 * s); g.fill(); } g.restore();
}
export function dust(g, t, n = 50, col = '#dfeaff', a = .5, seed = 1) { const r = rng(seed); g.save(); g.fillStyle = col; for (let i = 0; i < n; i++) { const x = (r() * 1200 + Math.sin(t * .5 + i) * 40 + t * (r() - .5) * 30 + 2400) % 1200 - 60, y = (r() * 2000 - t * (8 + r() * 22) + 40000) % 2000 - 40, s = 1 + r() * r() * 5; g.globalAlpha = a * (.3 + .7 * Math.abs(Math.sin(t * .8 + i * 2))) * (s > 4 ? .35 : 1); g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); } g.restore(); }
export function rain(g, t, n = 150, a = .4, slant = .12) { const r = rng(6); g.save(); g.strokeStyle = '#b9d2f2'; for (let i = 0; i < n; i++) { const z = .4 + r() * .9, v = 2600 * z, y = (r() * 2300 + t * v) % 2300 - 250, x = r() * 1500 - 200 - y * slant; g.globalAlpha = a * z * .7; g.lineWidth = 1 + z * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 90 * z * slant, y + 90 * z); g.stroke(); } g.restore(); }
export const flash = (t, ...at) => at.reduce((m, q) => { const u = t - q; return Math.max(m, u < 0 || u > .75 ? 0 : (u < .07 ? 1 : u < .13 ? .25 : u < .2 ? .85 : .85 * (1 - (u - .2) / .55) ** 2)); }, 0); // молния: двойная вспышка
export const flick = (t, s = 0) => .82 + .1 * Math.sin(t * 11 + s) + .08 * Math.sin(t * 23.7 + s * 3); // свеча
export function dark(g, a, c = '2,3,8') { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(${c},${a})`; g.fillRect(0, 0, W, H); g.restore(); }
export function glitch(g, t, k) { // срыв изображения: сдвиг полос и расслоение цвета
  if (k <= .01) return; const A = layer('gl'), a = A.getContext('2d'), r = rng(Math.floor(t * 24) * 31 + 7); a.globalCompositeOperation = 'source-over'; a.drawImage(g.canvas, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 12 * k; i++) { const y = r() * H, h = 8 + r() * 120, d = (r() - .5) * 260 * k; g.drawImage(A, 0, y, W, h, d, y, W, h); }
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = .35 * k; g.filter = 'none'; a.globalCompositeOperation = 'multiply'; a.fillStyle = '#ff2030'; a.fillRect(0, 0, W, H); g.drawImage(A, 16 * k, 0); g.restore(); g.fillStyle = '#ffffff10'; for (let y = (t * 300) % 8; y < H; y += 8) g.fillRect(0, y, W, 2);
}
let gr; export function finish(g, f, a = 1, low = .85) { // виньетка + зерно
  const v = g.createRadialGradient(W / 2, 830, 420, W / 2, 900, 1250); v.addColorStop(0, '#0000'); v.addColorStop(1, `rgba(1,2,6,${.82 * a})`); g.fillStyle = v; g.fillRect(0, 0, W, H); const q = g.createLinearGradient(0, 1150, 0, H); q.addColorStop(0, '#0000'); q.addColorStop(1, `rgba(1,2,6,${low})`); g.fillStyle = q; g.fillRect(0, 0, W, H);
  if (!gr) { gr = cv(256, 256); const c = gr.getContext('2d'), d = c.createImageData(256, 256), r = rng(9); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = r() * 255; d.data[i + 3] = 20; } c.putImageData(d, 0, 0); } const r = rng(f * 37 + 5); r(); g.save(); g.translate(-r() * 256, -r() * 256); g.fillStyle = g.createPattern(gr, 'repeat'); g.fillRect(0, 0, W + 256, H + 256); g.restore();
}
