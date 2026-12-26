// Проигрыватель: план -> виньетка и зерно -> плашка серии -> субтитры по 1–3 слова.
import { W, H, box, clamp, ease, text } from '../../04-zero-gravity/src/kit.js';
import { finish } from '../../06-last-call/src/atmo.js';
import timing from '../out/timing.js';
import { two } from './cabin.js';
import shots from './shots.js';
const COL = { n: '#ffffff', p: '#9fe2ff', v: '#ffd9a0' }, SZ = 80, Y = 1400;
await Promise.all(['900 40px MB', '800 40px MB'].flatMap(f => [document.fonts.load(f, 'Привет'), document.fonts.load(f, 'Hi 09')]));
const g = document.getElementById('c').getContext('2d'), list = timing.shots.map((s, i, a) => ({ ...s, end: a[i + 1]?.start ?? timing.total }));
g.font = `900 ${SZ}px MB`; const chunks = timing.lines.flatMap(l => { // группы слов до 3 штук и до 900 px, точка закрывает группу
  const out = [[]]; for (const w of l.words) { const s = w.w.toUpperCase(), p = g.measureText(s).width, c = out.at(-1); if (c.length && (c.length > 2 || /^(и|а)$/i.test(w.w) || c.reduce((a, q) => a + q.p + 30, p) > 900 || /[.?!,:…]$/.test(c.at(-1).s))) out.push([]); out.at(-1).push({ ...w, s, p }); }
  return out.map((c, i) => ({ who: l.who, c, start: c[0].t - .04, end: out[i + 1] ? out[i + 1][0].t - .04 : l.end + .12 }));
});
function sub(T) {
  const h = chunks.findLast(h => T >= h.start && T < h.end); if (!h) return; g.save(); g.font = `900 ${SZ}px MB`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; let x = W / 2 - h.c.reduce((s, w) => s + w.p + 30, -30) / 2;
  for (const w of h.c) { const t = T - w.t + .04; { const k = t > 0 ? 1 + .14 * (1 - clamp(t / .13)) : 1; g.save(); if (t < 0) g.globalAlpha = .45; g.translate(x + w.p / 2, Y); g.scale(k, k); g.strokeStyle = '#120c24'; g.lineWidth = 20; g.strokeText(w.s, 0, 5); g.fillStyle = w.c === 'r' ? '#ff4a58' : w.c === 'y' ? '#ffd24a' : COL[h.who]; g.fillText(w.s, 0, 0); g.restore(); } x += w.p + 30; } g.restore();
}
window.seek = T => {
  const s = list.findLast(s => T >= s.start - 1e-6) ?? list[0], m = who => { const w = timing.lines.filter(l => l.who === who).flatMap(l => l.words).find(w => T >= w.t - .02 && T < w.e); return w ? .12 + .5 * Math.abs(Math.sin((T - w.t) * 14 + .5)) : 0; };
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#1a1433'; g.fillRect(0, 0, W, H); g.save(); shots[s.id](g, { T, t: T - s.start, d: s.end - s.start, m }); g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; finish(g, Math.round(T * 30), .5, .45);
  const a = 1 - ease(T, 5.6, 6.1); if (a > 0) { g.save(); g.globalAlpha = a; box(g, 280, 196, 520, 78, '#17112cdd', 39, '#ffd24a', 4); text(g, 'КОНЕЧНАЯ · СЕРИЯ 1', W / 2, 237, 38, '#fff'); g.restore(); } sub(T);
};
window.cover = () => { // обложка: задаёт вопрос, разгадку не выдаёт
  g.setTransform(1, 0, 0, 1, 0, 0); two(g, 3.6, { v: { look: [.45, -.1], fear: .9, sweat: true }, p: { ear: -1, look: [.35, 0], mouth: .2 } }); finish(g, 1, .4, .8); g.lineJoin = 'round';
  for (const [s, y, z, c] of [['ОН ЗАКАЗАЛ', 1400, 128, '#ffffff'], ['МЕНЯ', 1560, 200, '#ff4a58']]) { g.font = `900 ${z}px MB`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeStyle = '#120c24'; g.lineWidth = 34; g.strokeText(s, W / 2, y + 6); g.fillStyle = c; g.fillText(s, W / 2, y); }
  box(g, 250, 250, 580, 96, '#ffd24a', 48); text(g, 'КОНЕЧНАЯ · 1', W / 2, 301, 56, '#1a1230');
};
seek(0); window.ready = true;
