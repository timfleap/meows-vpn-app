// Сборка кадра: план -> смаз -> виньетка -> надписи. window.seek(t) рисует любой момент.
import { W, H, at, clamp, glow, lerp, pop, shake, text } from '../../04-zero-gravity/src/kit.js';
import * as hud from '../../04-zero-gravity/src/hud.js';
import { skyHole } from './deep.js';
import { eyes } from './cast.js';
import timing from '../out/timing.js';
import one from './shots-1.js';
import two from './shots-2.js';
import three from './shots-3.js';
await Promise.all(['900 40px MB', '800 40px MB', '40px PM'].flatMap(f => [document.fonts.load(f, 'Привет'), document.fonts.load(f, 'Hi 09')]));
const g = document.getElementById('c').getContext('2d'), film = { ...one, ...two, ...three }, tmp = Object.assign(document.createElement('canvas'), { width: W, height: H });
const list = timing.shots.map((s, i, a) => ({ ...s, end: a[i + 1]?.start ?? timing.total })), start = Object.fromEntries(list.map(s => [s.id, s.start]));
const clock = T => T < start.wait ? '08:0' + (T < start.hole ? 1 : 2) : T < start.rope ? '08:03' : T < start.wave ? '08:14' : T < start.sky ? '08:16' : '08:17';
function title(t) {
  g.fillStyle = '#04030a'; g.fillRect(0, 0, W, H); g.save(); g.globalAlpha = .55; skyHole(g, 540, 640, 330, t, { deep: 1, inside: R => eyes(g, R, t, clamp(t * .9)) }); g.restore(); const L = (s, y, z, c, a) => t > a && at(g, 540, y, () => { g.globalAlpha = clamp((t - a) / .1); text(g, s, 0, 0, z, c); }, 0, Math.max(.01, pop(t - a))); L('ДЫРА', 640, 210, '#fff', .05); L('КОНЕЦ 1 СЕРИИ', 1090, 84, hud.COL.r, .4); L('КТО ТАМ ЛЕЗЕТ?', 1210, 64, hud.COL.y, .8); hud.tag(g, 'ПИШИ СВОЮ ВЕРСИЮ', 540, 1330, t - 1.2, 'g', 46);
}
window.seek = T => {
  const i = list.findLastIndex(s => T >= s.start - 1e-6), s = list[i], t = T - s.start, d = s.end - s.start; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.globalCompositeOperation = 'source-over'; if (s.id === 'title') { title(t); return hud.grade(g, Math.round(T * 30)); }
  // at(n) — начало реплики, word(n, w) — начало слова в ней, секунды от начала плана
  const shot = film[s.id], own = timing.lines.filter(l => l.start >= s.start - .05 && l.start < s.end - .05), A = n => (own[n]?.start ?? s.end) - s.start, word = (n, w) => (own[n]?.words[w] ?? s.end) - s.start, ctx = { T, t, d, at: A, word };
  g.fillStyle = '#050816'; g.fillRect(0, 0, W, H); g.save(); const [sx, sy] = shot.shake ? shake(t - shot.shake(ctx), .5, 30) : [0, 0]; g.translate(sx, sy); shot.draw(g, ctx); g.restore();
  const nx = film[list[i + 1]?.id], a = shot.whip ? clamp(1 - t / .15) : 0, b = nx?.whip ? clamp(1 - (s.end - T) / .1) : 0, m = Math.max(a, b) ** 2, V = (a > b ? shot.whip : nx?.whip) === 'v';
  if (m > .02) { tmp.getContext('2d').drawImage(g.canvas, 0, 0); const n = 12, dir = a > b ? -1 : 1; for (let j = 0; j < n; j++) { const o = dir * m * 220 + (j / (n - 1) - .5) * 520 * m, X = V ? 0 : o, Y = V ? o : 0; g.globalAlpha = 1 / (j + 1); g.drawImage(tmp, X, Y); g.drawImage(tmp, X - (V ? 0 : Math.sign(X || 1) * W), Y - (V ? Math.sign(Y || 1) * H : 0)); } g.globalAlpha = 1; }
  hud.grade(g, Math.round(T * 30)); shot.over?.(g, ctx); const f = shot.flash?.(ctx) || 0; if (f > .01) { g.fillStyle = `rgba(255,251,232,${f})`; g.fillRect(0, 0, W, H); }
  hud.chip(g, 'ДВОР', clock(T), T, T > start.sky ? 'r' : 'b'); const ln = timing.lines.findLast(l => T >= l.start - .06 && T < l.hold); if (ln) hud.subtitle(g, ln, T); const z = shot.fade?.(ctx) || 0; if (z > 0) { g.fillStyle = `rgba(4,3,10,${z})`; g.fillRect(0, 0, W, H); }
};
seek(0); window.ready = true;
