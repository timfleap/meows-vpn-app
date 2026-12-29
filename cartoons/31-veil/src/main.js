// Проигрыватель серий 2–5 (index.html?ep=N): план -> пыль и виньетка -> свечение -> субтитры. Планы серии лежат в epN.js.
import { H, W } from '../../04-zero-gravity/src/kit.js';
import { air, subs } from '../../warm/src/light.js';
import { fx, stamp } from '../../29-veil/src/gl.js';
const N = new URLSearchParams(location.search).get('ep') ?? '2';
await Promise.all([['900 40px MB', 'Привет'], ['900 40px MB', 'Hi İ?'], ['800 40px MB', 'Привет'], ['800 40px MB', 'Hi 09–'], ['400 40px MS', 'Лейла'], ['400 40px MS', 'Hi 09,']].map(q => document.fonts.load(...q)));
const [{ default: shots, LENS = {}, BLOOM = {}, HIT = {}, SUB = {}, CLEAN = [] }, { default: timing }] = await Promise.all([import(`./ep${N}.js`), import(`../out/${N}/timing.js`)]);
const L = timing.lines, g = document.getElementById('c').getContext('2d', { willReadFrequently: true }), list = timing.shots.map((s, i, q) => ({ ...s, end: q[i + 1]?.start ?? timing.total })), sub = subs(g, L.map(l => ({ ...l, who: l.who === 'k' ? 'n' : 'l' })));
const lost = list.filter(s => !shots[s.id]).map(s => s.id); if (lost.length) console.error('нет планов: ' + lost.join(' ')); // в черновике пустой план рисуется фоном
const mouth = T => who => { const w = L.filter(l => l.who === who).flatMap(l => l.words).find(w => T >= w.t - .02 && T < w.e); return w ? .15 + .55 * Math.abs(Math.sin((T - w.t) * 14 + .5)) : 0; };
const start = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; };
window.seek = T => {
  const s = list.findLast(s => T >= s.start - 1e-6) ?? list[0], t = Math.max(0, T - s.start), id = s.id; start(); g.fillStyle = '#0c0a18'; g.fillRect(0, 0, W, H); g.save(); shots[id]?.(g, { T, t, d: s.end - s.start, m: mouth(T) }); g.restore(); start();
  if (!CLEAN.includes(id) && id !== 'title') air(g, T, Math.round(T * 30)); stamp(g, fx('POST', g.canvas, { T, p: [BLOOM[id] ?? 1, LENS[id] ?? 0, (HIT[id] ?? 0) * Math.max(0, 1 - t / .16) ** 2, 0], q: [.012, .008, .03, 0] })); sub(T, SUB[id] ?? 1500);
};
seek(0); window.ready = true;
