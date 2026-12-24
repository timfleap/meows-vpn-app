// Положение губ по буквам произносимого слова: w — ширина, h — раскрытие, teeth — видны зубы.
import { clamp, lerp } from '../../04-zero-gravity/src/kit.js';
const V = { rest: [1, 0, 0, 0, 0], A: [1, 1, .1, .55, 0], O: [.64, .8, .9, .1, 0], U: [.46, .36, 1, 0, 0], E: [1.14, .44, 0, .95, 0], F: [.94, .13, 0, 1, 1], S: [1.04, .2, 0, 1, 0], K: [.96, .36, .1, .5, 0] };
const mk = ([w, h, r, teeth, tuck]) => ({ w, h, r, teeth, tuck }), mix = (a, b, k) => mk(a.map((v, i) => lerp(v, b[i], k)));
export const REST = mk(V.rest);
const kind = ch => 'ая'.includes(ch) ? 'A' : 'оё'.includes(ch) ? 'O' : 'ую'.includes(ch) ? 'U' : 'эеиы'.includes(ch) ? 'E' : 'мбп'.includes(ch) ? 'rest' : 'фв'.includes(ch) ? 'F' : 'кгхй'.includes(ch) ? 'K' : /[а-я]/.test(ch) ? 'S' : null;
export function speak(ln, T, gain = 1) { // ln — реплика из timing, T — время ролика
  if (!ln) return REST; const w = ln.words.findLast(q => T >= q.t - .03); if (!w || T > w.e + .09) return REST;
  const seq = [...w.w.toLowerCase()].map(kind).filter(Boolean), len = seq.map(q => 'AOUE'.includes(q) ? 2.1 : 1), sum = len.reduce((a, b) => a + b, 0); let p = clamp((T - w.t) / (w.e - w.t)) * sum, i = 0; while (i < seq.length - 1 && p > len[i]) p -= len[i++];
  const k = p / len[i], cur = V[seq[i]], o = k < .35 ? mix(V[seq[i - 1] ?? 'rest'], cur, .5 + k / .7) : k > .65 ? mix(cur, V[seq[i + 1] ?? 'rest'], (k - .65) / .7) : mk(cur), end = clamp((w.e + .09 - T) / .12) * clamp((T - w.t + .05) / .06); return { ...o, h: o.h * gain * end };
}
