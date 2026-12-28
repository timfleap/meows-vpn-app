// Крупные титры: по две строки, слово загорается, когда его говорят
import { g, C, txt, cl, pop, at } from './lib.js';
const S = 74, MAX = 940, pages = []; let ready = false;
function build() {
  g.font = `900 ${S}px M`; const wd = s => g.measureText(s).width, cut = T.shots.map(s => s.start); let p = null;
  const show = w => w.w.toUpperCase().replace(/,$/, '');
  T.words.forEach((w, i) => {
    const s = show(w), prev = T.words[i - 1], brk = !p || /[.]$/.test(prev.w) || w.w === 'и' || cut.some(c => c > prev.a && c <= w.a + .12), add = l => l.reduce((a, q) => a + wd(q.s + ' '), 0) + wd(s);
    if (brk) pages.push(p = { a: w.a, lines: [[]] }); let l = p.lines.at(-1);
    if (l.length && add(l) > MAX) { if (p.lines.length === 2) { pages.push(p = { a: w.a, lines: [[]] }); } else p.lines.push([]); l = p.lines.at(-1); }
    l.push({ s, ...w }); p.b = w.b;
  });
  ready = true;
}
export function captions(t) {
  if (!ready) build(); let i = pages.findLastIndex((p, n) => t >= p.a - .06 || !n); if (i < 0) return; const p = pages[i]; if (t > p.b + .5 || T.shots.some(s => s.start > p.b && t >= s.start)) return;   // чужая склейка гасит титр
  const y0 = 1270 - (p.lines.length - 1) * 44, sc = .9 + .1 * pop((t - p.a + .06) / .16);
  at(540, 1270, sc, () => p.lines.forEach((l, j) => {
    g.font = `900 ${S}px M`; const gap = g.measureText(' ').width * 1.25, w = l.map(q => g.measureText(q.s).width); let x = -(w.reduce((a, b) => a + b) + gap * (l.length - 1)) / 2;
    l.forEach((q, k) => { const on = t >= q.a - .04, up = on ? 1 + .05 * cl(1 - (t - q.a) / .18) : 1; at(x + w[k] / 2, y0 - 1270 + j * 88, up, () => { g.save(); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 14; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${S}px M`; g.strokeText(q.s, 0, 0); g.restore(); txt(q.s, 0, 0, S, on ? C[q.c] || C.w : '#8d95a8'); }); x += w[k] + gap; });
  }), i ? cl((t - p.a + .1) / .1) : 1);
}
