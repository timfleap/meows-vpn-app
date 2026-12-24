// Рот: 8 положений губ и выбор положения по буквам произносимого слова.
import { clamp, el, lerp, path } from '../../04-zero-gravity/src/kit.js';
const V = { rest: [1, 0, 0, 0, 0], A: [1, 1, .1, .55, 0], O: [.64, .8, .9, .1, 0], U: [.46, .36, 1, 0, 0], E: [1.14, .44, 0, .95, 0], F: [.94, .13, 0, 1, 1], S: [1.04, .2, 0, 1, 0], K: [.96, .36, .1, .5, 0] };
const mk = ([w, h, r, teeth, tuck]) => ({ w, h, r, teeth, tuck }), mix = (a, b, k) => mk(a.map((v, i) => lerp(v, b[i], k)));
export const REST = mk(V.rest);
const kind = ch => 'ая'.includes(ch) ? 'A' : 'оё'.includes(ch) ? 'O' : 'ую'.includes(ch) ? 'U' : 'эеиы'.includes(ch) ? 'E' : 'мбп'.includes(ch) ? 'rest' : 'фв'.includes(ch) ? 'F' : 'кгхй'.includes(ch) ? 'K' : /[а-я]/.test(ch) ? 'S' : null;
export function speak(ln, T, gain = 1) { // ln — реплика из timing, T — время ролика
  if (!ln) return REST; const w = ln.words.findLast(q => T >= q.t - .03); if (!w || T > w.e + .09) return REST;
  const seq = [...w.w.toLowerCase()].map(kind).filter(Boolean), len = seq.map(q => 'AOUE'.includes(q) ? 2.1 : 1), sum = len.reduce((a, b) => a + b, 0); let p = clamp((T - w.t) / (w.e - w.t)) * sum, i = 0; while (i < seq.length - 1 && p > len[i]) p -= len[i++];
  const k = p / len[i], cur = V[seq[i]], o = k < .35 ? mix(V[seq[i - 1] ?? 'rest'], cur, .5 + k / .7) : k > .65 ? mix(cur, V[seq[i + 1] ?? 'rest'], (k - .65) / .7) : mk(cur), end = clamp((w.e + .09 - T) / .12) * clamp((T - w.t + .05) / .06); return { ...o, h: o.h * gain * end };
}
export function mouth(g, c, { f, X, K, dy, sy }, m, smile) {
  const S = c.skin, k = K(0), W = f.mw * m.w * (1 + smile * .16) * lerp(1, k, .8), x = X(0, 1.07), y = f.my + dy * 1.1, h = m.h * f.mh, up = smile * 8 * (1 - m.r * .7), a = x - W, b = x + W, ya = y - up, t = h * .2, lo = c.lip, r = m.r, cu = lerp(.45, .92, r);
  const top = `${a} ${ya} C${x - W * cu} ${y - t - 3 * (1 - r) - r * 5} ${x - 5} ${y - t - 5} ${x} ${y - t - 1.5} C${x + 5} ${y - t - 5} ${x + W * cu} ${y - t - 3 * (1 - r) - r * 5} ${b} ${ya}`, bot = `C${x + W * cu} ${y + h * 1.02 + 2 + up * .5} ${x - W * cu} ${y + h * 1.02 + 2 + up * .5} ${a} ${ya}`;
  if (h > 1.5) { const D = `M${top} ${bot} Z`; path(g, D, '#2b0c14'); g.save(); g.clip(new Path2D(D)); if (h > 12) el(g, x, y + h * .86, W * .62, h * .3, '#a5505a'); if (m.teeth > .1) { path(g, `M${x - W * .86} ${y - t - 8} L${x + W * .86} ${y - t - 8} L${x + W * .78} ${y - t + 4 + 7 * m.teeth} Q${x} ${y - t + 9 + 8 * m.teeth} ${x - W * .78} ${y - t + 4 + 7 * m.teeth} Z`, '#f3ebdf'); if (c.gap) path(g, `M${x + 1} ${y - t - 9} h10 v26 h-10 Z`, '#2b0c14'); } g.restore(); }
  path(g, `M${top} C${x + W * .5} ${y - t - f.lu - 3} ${x + 8} ${y - t - f.lu - 7} ${x} ${y - t - f.lu - 2} C${x - 8} ${y - t - f.lu - 7} ${x - W * .5} ${y - t - f.lu - 3} ${a} ${ya} Z`, lo[1]);
  const by = y + h * .77 + 2 + up * .4; path(g, `M${a} ${ya} C${x - W * cu} ${y + h * 1.02 + 2 + up * .5} ${x + W * cu} ${y + h * 1.02 + 2 + up * .5} ${b} ${ya} C${x + W * lerp(.55, .95, r)} ${by + f.ll + h * .3} ${x - W * lerp(.55, .95, r)} ${by + f.ll + h * .3} ${a} ${ya} Z`, lo[0]); el(g, x - 3, by + f.ll * .42, W * .3, f.ll * .2, '#ffffff30');
  if (h <= 1.5) path(g, `M${a - 2} ${ya} C${x - W * .5} ${y + up * .7} ${x - 6} ${y - 3 + up * .7} ${x} ${y + up * .6} C${x + 6} ${y - 3 + up * .7} ${x + W * .5} ${y + up * .7} ${b + 2} ${ya}`, null, '#5a2630', 3.6);
  for (const s of [-1, 1]) { path(g, `M${x + s * W} ${ya - 3} q${s * 5} ${3} ${s * 4} 8`, null, S[3] + 'aa', 3); if (smile > .55 && s * sy < .3) path(g, `M${x + s * (W + 17)} ${ya - 30} q${s * 13} 20 ${s * 2} 40`, null, S[3] + '3c', 4); }
}
