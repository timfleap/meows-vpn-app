// Проигрыватель: план -> переход -> зерно -> субтитры.
import { H, W, clamp } from '../../04-zero-gravity/src/kit.js';
import { finish } from '../../06-last-call/src/atmo.js';
import { fx, stamp } from '../../29-veil/src/gl.js';
import subs from '../../33-unsinkable/src/subs.js';
import a from './s1.js'; import b from './s2.js'; import c from './s3.js';
import { CUTS, POST, PRE, cut, hand } from './cuts.js';
import D from '../out/timing.js';
await Promise.all([['900 40px MB', 'Привет'], ['900 40px MB', 'Hi 19'], ['800 40px MB', 'Привет']].map(q => document.fonts.load(...q)));
const shots = { ...a, ...b, ...c }, g = document.getElementById('c').getContext('2d', { willReadFrequently: true }), list = D.shots, sub = subs(g, D.lines);
const start = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; };
window.seek = T => {
  const i = Math.max(0, list.findLastIndex(s => T >= s.start - 1e-6)), s = list[i], t = Math.max(0, T - s.start), n = list[i + 1]; start(); g.fillStyle = '#08060e'; g.fillRect(0, 0, W, H); g.save(); hand(g, s.id, T); shots[s.id](g, { T, t, d: s.end - s.start, L: s.lines.map(q => ({ s: q[0] - s.start, e: q[1] - s.start })) }); g.restore(); start();
  const kn = n && CUTS[n.id], ks = i && CUTS[s.id]; if (kn) cut(g, kn, clamp(1 - (s.end - T) / PRE[kn]), 0, T); if (ks) cut(g, ks, clamp(1 - t / POST[ks]), 1, T); start();
  const f = s.id === 'fin' ? clamp((t - (s.end - s.start) + .5) / .5) : 0; if (f) { g.globalAlpha = f; g.fillStyle = '#08060e'; g.fillRect(0, 0, W, H); start(); }
  finish(g, Math.round(T * 30), .22, .12); stamp(g, fx('POST', g.canvas, { T, p: [.55, 0, 0, 0], q: [.008, .004, .014, 0] })); start(); sub(T, 1500);
};
window.shotIds = list.map(s => s.id); seek(0); window.ready = true;
