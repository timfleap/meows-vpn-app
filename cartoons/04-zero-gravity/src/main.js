// Сборка кадра: план -> смаз на склейке -> виньетка -> надписи. window.seek(t) рисует любой момент.
import { W, H, clamp, lerp, shake } from './kit.js';
import timing from '../out/timing.js';
import * as hud from './hud.js';
import before from './shots-before.js';
import plan from './shots-plan.js';
import zero from './shots-zero.js';
await Promise.all(['900 40px MB', '800 40px MB', '40px PM'].flatMap(f => [document.fonts.load(f, 'Привет'), document.fonts.load(f, 'Hi 09')]));
const g = document.getElementById('c').getContext('2d'), film = { ...before, ...plan, ...zero }, tmp = Object.assign(document.createElement('canvas'), { width: W, height: H });
const list = timing.shots.map((s, i, a) => ({ ...s, end: a[i + 1]?.start ?? timing.total })), start = Object.fromEntries(list.map(s => [s.id, s.start]));
const ZERO = start.quiet, two = n => String(Math.floor(n)).padStart(2, '0'); // отсчёт: до 20:00 и 60 секунд невесомости
const left = [[start.quiet, 60], [start.dust, 58], [start.cars, 53], [start.plan, 47], [start.look, 41], [start.look + 1, 40], [start.stay, 32], [start.jump, 30], [timing.total, 24]];
function clock(T) { if (T < start.siren) { const s = 1200 - T * 1; const k = clamp((T - start.siren + .9) / .9) ** 2, v = lerp(s, 3, k); return ['ДО ОТКЛЮЧЕНИЯ', two(v / 60) + ':' + two(v % 60), 'r']; } if (T < ZERO) return ['ДО ОТКЛЮЧЕНИЯ', '00:0' + Math.ceil(clamp(3 * (1 - (T - start.siren) / (ZERO - start.siren - .5)), 0, 3)), 'r']; const i = left.findLastIndex(q => T >= q[0]), [a, x] = left[i], [b, y] = left[i + 1] || [T + 1, x]; return ['НЕВЕСОМОСТЬ', '00:' + two(Math.ceil(lerp(x, y, clamp((T - a) / (b - a))))), 'b']; }
window.seek = T => {
  const i = list.findLastIndex(s => T >= s.start - 1e-6), s = list[i], t = T - s.start, d = s.end - s.start, f = Math.round(T * 30); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (s.id === 'title') return hud.title(g, t);
  // at(n) — начало реплики, word(n, w) — начало слова в ней, секунды от начала плана
  const shot = film[s.id], own = timing.lines.filter(l => l.start >= s.start - .05 && l.start < s.end - .05), at = n => (own[n]?.start ?? s.end) - s.start, word = (n, w) => (own[n]?.words[w] ?? s.end) - s.start, ctx = { T, t, d, k: clamp(t / d), at, word }; g.fillStyle = '#050816'; g.fillRect(0, 0, W, H); g.save(); const [sx, sy] = shot.shake ? shake(t - shot.shake(ctx), .55, 34) : [0, 0]; g.translate(sx, sy); shot.draw(g, ctx); g.restore();
  const nx = film[list[i + 1]?.id], a = shot.whip ? clamp(1 - t / .16) : 0, b = nx?.whip ? clamp(1 - (s.end - T) / .1) : 0, m = Math.max(a, b) ** 2, w = a > b ? shot.whip : nx?.whip;
  if (m > .02) { const c = tmp.getContext('2d'); c.drawImage(g.canvas, 0, 0); const n = 12, len = 520 * m, dir = a > b ? -1 : 1, V = w === 'v'; for (let j = 0; j < n; j++) { const o = dir * m * 220 + (j / (n - 1) - .5) * len; g.globalAlpha = 1 / (j + 1); const X = V ? 0 : o, Y = V ? o : 0; g.drawImage(tmp, X, Y); g.drawImage(tmp, X - (V ? 0 : Math.sign(X || 1) * W), Y - (V ? Math.sign(Y || 1) * H : 0)); } g.globalAlpha = 1; }
  hud.grade(g, f); shot.over?.(g, ctx); const fl = shot.flash?.(ctx) || 0; if (fl > 0) { g.fillStyle = `rgba(235,255,250,${fl})`; g.fillRect(0, 0, W, H); } const [cn, cv, cc] = clock(T); hud.chip(g, cn, cv, T, cc);
  const ln = timing.lines.findLast(l => T >= l.start - .06 && T < l.hold); if (ln) hud.subtitle(g, ln, T); const fd = shot.fade?.(ctx) || 0; if (fd > 0) { g.fillStyle = `rgba(5,8,22,${fd})`; g.fillRect(0, 0, W, H); }
};
seek(0); window.ready = true;
