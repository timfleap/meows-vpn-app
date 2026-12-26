// Дождь: косые штрихи, брызги на асфальте, капли на стекле. Всё считается от t, без случайностей между кадрами.
import { g, line, oval, rnd, INK } from './pen.js';
export function rain(t, { n = 120, len = 90, w = 5, c = '#9fd0d8', a = .45, v = 2600, y0 = 0, y1 = 1920, seed = 0 } = {}) {
  g.save(); g.globalAlpha *= a; g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); const H = y1 - y0 + 200;
  for (let i = 0; i < n; i++) { const k = .75 + .5 * rnd(i + seed), y = (rnd(i * 3 + seed) * H + t * v * k) % H + y0 - 100, x = rnd(i * 7 + seed) * 1400 - 100 - (y - y0) * .16; g.moveTo(x, y); g.lineTo(x - len * k * .16, y + len * k); } g.stroke(); g.restore();
}
export function splashes(t, y0, y1, n = 34) {
  for (let i = 0; i < n; i++) { const q = t * 3.2 + rnd(i) * 9, k = q % 1, j = i + 50 * Math.floor(q), x = rnd(j) * 1080, y = y0 + rnd(j * 3) * (y1 - y0), s = .6 + (y - y0) / (y1 - y0); g.save(); g.globalAlpha *= (1 - k) * .7; g.strokeStyle = '#a9dbe2'; g.lineWidth = 4 * s; g.stroke(oval(x, y, 30 * k * s, 9 * k * s)); g.restore(); if (k < .35) line(`M${x - 9 * s} ${y - 4}l${-8 * s} ${-26 * k * 3 * s}M${x + 9 * s} ${y - 4}l${8 * s} ${-26 * k * 3 * s}`, 4 * s, '#c9eef2', .7); }
}
export function drops(t, x0, y0, w, h, n = 60, a = .75) {   // на стекле: висят, потом срываются
  for (let i = 0; i < n; i++) { const q = t * .5 + rnd(i) * 7, k = q % 1, j = i + 90 * Math.floor(q), x = x0 + rnd(j) * w, run = Math.max(0, k - .6) / .4, y = y0 + rnd(j * 5) * h * .8 + run * run * h * .5, r = 5 + 9 * rnd(j * 9); g.save(); g.globalAlpha *= a * Math.min(1, k * 8) * (1 - run); if (run) line(`M${x} ${y}V${y - 120 * run}`, r * .7, '#8fc4cf', .4); g.fillStyle = '#8fc4cf'; g.fill(oval(x, y, r, r * 1.25)); g.fillStyle = '#eafcff'; g.fill(oval(x - r * .3, y - r * .4, r * .3)); g.restore(); }
}
