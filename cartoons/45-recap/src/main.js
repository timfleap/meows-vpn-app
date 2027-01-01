// «В предыдущей серии»: чёрный экран, каждая нота зажигает кадр, потом он тонет. ?n=1 или ?n=2 — про какую серию.
import { H, W, clamp, ease, out } from '../../04-zero-gravity/src/kit.js';
import { air, subs } from '../../warm/src/light.js';
import { useNotes } from '../../41-tuner/src/kit.js';
import { grade, rings, string, title } from './dark.js';
import timing from '../out/timing.js';
const n = new URLSearchParams(location.search).get('n') || '1', D = timing[n], shots = (await import(n === '1' ? './one.js' : './two.js')).default; useNotes(D.notes);
await Promise.all([['900 40px MB', 'Привет'], ['900 40px MB', 'Hi 09…'], ['400 40px MS', 'Лунин'], ['400 40px MS', 'JSBach1979']].map(q => document.fonts.load(...q)));
const L = D.lines, g = document.getElementById('c').getContext('2d'), list = D.shots.map((s, i, q) => ({ ...s, end: q[i + 1]?.start ?? D.total })), sub = subs(g, L, { n: '#ffffff', t: '#ffe2a0', h: '#ff9c8c', d: '#a8e0ff' });
const hits = [...D.notes.map(q => q[0]), ...D.knocks, ...D.chords.map(q => q[0])].sort((a, b) => a - b), talk = T => Math.max(0, ...L.map(l => clamp((T - l.start + .1) / .2) * clamp((l.end + .15 - T) / .3)));
const mouth = T => who => { const w = L.filter(l => l.who === who).flatMap(l => l.words).find(w => T >= w.t - .02 && T < w.e); return w ? .15 + .55 * Math.abs(Math.sin((T - w.t) * 14 + .5)) : 0; };
const lit = (T, s) => { let k = 0; for (const q of [s.start, ...hits.filter(h => h >= s.start - .02)]) if (T >= q) k = Math.max(k, Math.min(1, (T - q) / .09) * Math.exp(-(T - q) * .7)); return Math.max(k, .78 * talk(T) * Math.min(1, (T - s.start) / .12)); }; // свет кадра: вспышка на ноте и медленное угасание
window.seek = T => {
  const s = list.findLast(s => T >= s.start - 1e-6) ?? list[0], t = Math.max(0, T - s.start), f = shots[s.id], o = { T, t, d: s.end - s.start, m: mouth(T), D }, k = (f.still ? 0 : lit(T, s)) * clamp((D.total - T) / .5);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.fillStyle = '#04030a'; g.fillRect(0, 0, W, H);
  const z = 1.06 + .05 * ease(t, 0, 3); g.save(); g.translate(540, 820); g.scale(z, z); g.translate(-540, -820); f.draw?.(g, o); g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; grade(g, k, f.at, f.r, rings(T, hits));
  g.save(); f.top?.(g, o); g.restore(); string(g, T, hits, D.total); if (T < 2.9) title(g, T); g.globalAlpha = 1; air(g, T, Math.round(T * 30)); sub(T, 1560);
};
seek(0); window.ready = true;
