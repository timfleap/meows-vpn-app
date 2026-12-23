// Надписи: субтитры по словам, штамп, бирка с именем.
import { C, W, at, clamp, pen, rect, shape } from './pen.js';
import { SPRING, spring } from './motion.js';
export function txt(g, s, x, y, size, c = C.bone, { fam = 'SX', align = 'center', edge = 0, ec = C.ink } = {}) { g.font = `900 ${size}px ${fam}`; g.textAlign = align; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (edge) { g.strokeStyle = ec; g.lineWidth = edge; g.strokeText(s, x, y); } g.fillStyle = c; g.fillText(s, x, y); }
export const stamp = (g, s, x, y, size, t, c = C.red, r = -.05) => { if (t <= 0) return; const k = spring(t, SPRING.snap); at(g, x, y, () => { g.globalAlpha *= clamp(t * 14); txt(g, s, 0, 0, size, c, { fam: 'RD', edge: size * .12 }); }, r, 2.2 - 1.2 * k); };
const COL = { n: C.bone, l: '#a9dcea', h: '#ffd58a' }, KEY = 1.24;
// Слова появляются вместе с голосом; важные крупнее и красным. Не больше двух строк на экране
export function subtitle(g, ln, T, name, y0 = 1452) {
  const parts = [[]]; for (const w of ln.words) { parts.at(-1).push(w); if (/[.?!]$/.test(w.w)) parts.push([]); } const now = parts.findLast(q => q.length && T >= q[0].t - .06) ?? parts[0]; // на экране одно предложение
  const size = 104, gap = 24, rows = [[]]; let c = 0; for (const w of now) { const s = w.w.toUpperCase().replace(/(?<!\.)\.$|,$/, ''), z = w.c ? size * KEY : size; g.font = `900 ${z}px SX`; const p = g.measureText(s).width; if (c && c + p > 900) { rows.push([]); c = 0; } rows.at(-1).push({ ...w, s, p, z }); c += p + gap; }
  let pg = 0; for (let i = 2; i < rows.length; i += 2) if (T >= rows[i][0].t - .05) pg = i; const v = rows.slice(pg, pg + 2), a = clamp((ln.end + .3 - T) / .1); g.save(); g.globalAlpha = a;
  if (name) { g.font = '900 44px SX'; const p = g.measureText(name).width + 44, y = y0 - (v.length - 1) * 56 - 104; at(g, W / 2, y, () => { shape(g, rect(-p / 2, -30, p, 58, -5), COL[ln.who], { w: 6, s: 3 }); txt(g, name, 0, 1, 44, C.ink); }, -.02); }
  v.forEach((row, i) => { let x = W / 2 - row.reduce((q, w) => q + w.p + gap, -gap) / 2; const y = y0 + (i - (v.length - 1) / 2) * 112; for (const w of row) { const t = T - w.t + .06; if (t > 0) { const k = spring(t, SPRING.pop); at(g, x + w.p / 2, y, () => { g.globalAlpha = a * clamp(t * 16); txt(g, w.s, 5, 8, w.z, C.ink, { edge: 26 }); txt(g, w.s, 0, 0, w.z, w.c ? C.red : COL[ln.who], { edge: 18 }); if (w.c) txt(g, w.s, 0, 0, w.z, C.red); }, w.c ? -.035 : 0, .7 + .3 * k); } x += w.p + gap; } }); g.restore();
}
