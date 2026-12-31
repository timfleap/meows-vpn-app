// Проигрыватель: план -> переход -> зерно -> субтитры.
import { H, W, clamp } from '../../04-zero-gravity/src/kit.js';
import { finish } from '../../06-last-call/src/atmo.js';
import { fx, stamp } from '../../29-veil/src/gl.js';
import subs from '../../33-unsinkable/src/subs.js';
import a from './s1.js'; import b from './s2.js'; import c from './s3.js'; import e from './s4.js';
import D from '../out/timing.js';
await Promise.all([['900 40px MB', 'Привет'], ['900 40px MB', 'Hi 19'], ['800 40px MB', 'Привет']].map(q => document.fonts.load(...q)));
const shots = { ...a, ...b, ...c, ...e }, g = document.getElementById('c').getContext('2d', { willReadFrequently: true }), list = D.shots, sub = subs(g, D.lines), WHIP = ['kitchen', 'balcony', 'door', 'wake', 'jar', 'r1', 'window', 'r2', 'calls', 'r3', 'lie'];
const start = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; };
window.seek = T => {
  const i = Math.max(0, list.findLastIndex(s => T >= s.start - 1e-6)), s = list[i], t = Math.max(0, T - s.start), n = list[i + 1]; start(); g.fillStyle = '#0c0818'; g.fillRect(0, 0, W, H); g.save(); shots[s.id](g, { T, t, d: s.end - s.start, L: s.lines.map(q => ({ s: q[0] - s.start, e: q[1] - s.start })) }); g.restore(); start();
  const x = n && WHIP.includes(n.id) ? clamp(1 - (s.end - T) / .1) : 0, q = WHIP.includes(s.id) ? clamp(1 - t / .12) : 0, k = Math.max(x, q); if (k > 0) { const dx = (x > q ? -1 : 1) * k * k * 260, m = document.createElement('canvas'); m.width = W; m.height = H; m.getContext('2d').drawImage(g.canvas, 0, 0); for (let j = 0; j < 6; j++) { g.globalAlpha = 1 / (j + 1); const X = dx * (.55 + j * .16); g.drawImage(m, X, 0); g.drawImage(m, 0, 0, 1, H, 0, 0, Math.max(0, X), H); g.drawImage(m, W - 1, 0, 1, H, W + Math.min(0, X), 0, W, H); } start(); }
  const f = s.id === 'title' ? clamp(1 - t / .25) : s.id === 'fin' ? clamp((t - (s.end - s.start) + .5) / .5) : s.id === 'wake' ? clamp(1 - t / .5) : 0; if (f) { g.globalAlpha = f; g.fillStyle = '#0c0818'; g.fillRect(0, 0, W, H); start(); }
  finish(g, Math.round(T * 30), .22, .12); stamp(g, fx('POST', g.canvas, { T, p: [.55, 0, 0, 0], q: [.008, .004, .014, 0] })); start(); sub(T, 1500);
};
window.shotIds = list.map(s => s.id); seek(0); window.ready = true;
