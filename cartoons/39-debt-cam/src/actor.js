// Герой из рисованных слоёв: тело, голова, моргание, дыхание, оборот вокруг оси.
import { clamp, layer, lerp } from './cam.js';
const load = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = new URL(`../art/${n}.webp`, import.meta.url); });
const A = {}; await Promise.all(['front-head', 'front-body', 'fear-head', 'back-head', 'back-body', 'side-head', 'side-body'].map(async n => { A[n] = await load(n); }));
const NECK = { front: [527, 322], back: [529, 262], side: [500, 300] };
// закрытые веки поверх спокойного лица
A['shut-head'] = layer(1024, 1024, g => { g.drawImage(A['front-head'], 0, 0); for (const x of [483, 571]) { g.save(); g.filter = 'blur(1.4px)'; g.fillStyle = '#8f6a56'; g.beginPath(); g.ellipse(x, 172, 25, 13, 0, 0, 7); g.fill(); g.restore(); g.strokeStyle = '#1c1210'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 23, 175); g.quadraticCurveTo(x, 188, x + 23, 175); g.stroke(); } });
export const SHUT = A['shut-head'];
const HAIR = ['none', 'grayscale(.75) brightness(1.25)', 'sepia(.45) brightness(1.2)', 'sepia(.3) hue-rotate(-12deg) saturate(1.3) brightness(1.05)', 'brightness(.6)'], C = {};
const head = (v, i) => i ? C[v + i] ??= layer(1024, 1024, g => { g.filter = HAIR[i % 5]; g.drawImage(A[v + '-head'], 0, 0); }) : A[v + '-head'];
const body = (v, i) => i && v === 'front' ? C['b'] ??= layer(1024, 1024, g => { g.drawImage(A['front-body'], 0, 0); g.fillStyle = '#b4602c'; g.fillRect(604, 548, 92, 58); }) : A[v + '-body'];
// центр по x — шея, y — низ спрайта; yaw: 0 спиной, 1 лицом
export function actor(g, T, { view = 'front', face = '', s = 1, hs = 1.26, i = 0, nod = 0, blink = 0, sway = 1, turn = null } = {}) {
  let sx = 1; if (turn !== null) { const a = clamp(turn) * Math.PI, c = Math.cos(a); view = Math.abs(c) < .5 ? 'side' : c > 0 ? 'back' : 'front'; sx = view === 'side' ? .82 + .18 * Math.sin(a) : Math.abs(c) * .55 + .45; }
  const [nx, ny] = NECK[view], br = Math.sin(T * 2.1 + i) * sway, h = face || (blink ? 'shut' : view);
  g.save(); g.scale(s * sx, s); g.translate(-nx, -1000); g.save(); g.translate(nx, 1000); g.scale(1 + br * .003, 1 + br * .006); g.translate(-nx, -1000); { const b = body(view, i), n = view === 'side' ? 978 : 976; g.drawImage(b, 0, 0, 1024, n, 0, 0, 1024, n); g.drawImage(b, 0, n - 14, 1024, 14, 0, n - 1, 1024, 900); } g.restore();
  g.translate(nx, ny - br * 3.6 + nod); g.rotate(Math.sin(T * 1.3 + i * 2) * .012 * sway); g.scale(hs, hs); g.translate(-nx, -ny); g.drawImage(face || blink ? A[h + '-head'] : head(view, i), h === 'fear' ? -2 : 0, 0); g.restore();
}
