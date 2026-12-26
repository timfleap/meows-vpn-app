// Общие части лица: глаз, бровь, рот по фонемам.
import { g, draw, oval, line, clamp, INK, sin, PI } from './pen.js';
export function eye(x, y, rx, ry, { iris = '#5a7a6a', look = [0, 0], lid = .2, low = .06, skin = '#c98', dark = '#a76', ir = .5, pupil = .5, w = 11, lash = 0, side = 1 } = {}) {
  const p = oval(x, y, rx, ry), ix = x + look[0] * rx * .5, iy = y + look[1] * ry * .5, r = Math.min(rx, ry) * ir * 1.25;
  draw(p, '#f3efe2', 0, () => {
    g.fillStyle = '#00000022'; g.fillRect(x - rx, y - ry, rx * 2, ry * (.35 + lid * 1.6));
    draw(oval(ix, iy, r), iris, 7); draw(oval(ix, iy, r * pupil), INK, 0); draw(oval(ix - r * .38, iy - r * .42, r * .26), '#fff', 0); draw(oval(ix + r * .35, iy + r * .4, r * .12), '#ffffffaa', 0);
    const top = y - ry + ry * 2 * clamp(lid), bot = y + ry - ry * 2 * clamp(low), c = ry * .3 * (1 - lid);
    draw(new Path2D(`M${x - rx - 9} ${y - ry - 20}H${x + rx + 9}V${top + c}Q${x} ${top - c} ${x - rx - 9} ${top + c}Z`), skin, 0); line(`M${x - rx - 9} ${top + c}Q${x} ${top - c} ${x + rx + 9} ${top + c}`, w * 1.25);
    draw(new Path2D(`M${x - rx - 9} ${y + ry + 20}H${x + rx + 9}V${bot - 4}Q${x} ${bot + ry * .12} ${x - rx - 9} ${bot - 4}Z`), dark, 0); line(`M${x - rx - 9} ${bot - 4}Q${x} ${bot + ry * .12} ${x + rx + 9} ${bot - 4}`, w * .6);
  });
  line(p, w); if (lash) for (const k of [0, 1, 2]) { const a = -.25 - k * .3, X = x + side * rx * Math.cos(a), Y = y + ry * Math.sin(a); line(`M${X} ${Y}l${side * lash * Math.cos(a + .2)} ${lash * Math.sin(a - .2)}`, w * .8); }
}
// Рот: o — раскрытие 0..1, w — ширина 0..1, r — округление 0..1, smile −1..1, side — кривизна ухмылки
export function mouth(x, y, m, { W = 74, H = 62, lip = '#7d2f2a', smile = 0, side = 0, up = 0, lw = 11 } = {}) {
  const w = W * (.62 + .5 * m.w - .3 * m.r), h = H * m.o, L = x - w, R = x + w, yl = y - smile * 24 + side * 16, yr = y - smile * 24 - side * 26;
  if (m.o < .07) { line(`M${L} ${yl}Q${x} ${y + smile * 26} ${R} ${yr}`, lw + up); if (smile || side) line(`M${R - 4} ${yr - 13}q13 9 10 25`, lw * .65); return; }
  const p = new Path2D(`M${L} ${yl}Q${x} ${y - h * .42 - 6} ${R} ${yr}Q${R + 5 - 14 * m.r} ${y + h * .55} ${x + w * .45} ${y + h * .95}Q${x} ${y + h * 1.12} ${x - w * .45} ${y + h * .95}Q${L - 5 + 14 * m.r} ${y + h * .55} ${L} ${yl}Z`);
  draw(p, '#2a0d12', lw, () => { if (m.r < .7) { g.fillStyle = '#efe8d6'; g.fillRect(L, y - 60, w * 2, 60 + 4 + h * .16); } draw(oval(x, y + h * 1.08, w * .62, h * .46), '#b04a4a', 0); if (m.f) { g.fillStyle = '#efe8d6'; g.fillRect(L, y - 30, w * 2, h); } });
  if (lip) line(`M${x - w * .3} ${y + h * 1.12 + 15}q${w * .3} 9 ${w * .6} 0`, lw * .55, INK, .6);
}
const V = { а: [1, .6, 0], я: [.85, .75, 0], о: [.68, .1, 1], ё: [.65, .1, .9], у: [.36, 0, 1], ю: [.4, 0, 1], э: [.65, .8, 0], е: [.52, .85, 0], и: [.34, 1, 0], ы: [.4, .85, 0], й: [.25, .8, 0], м: [0, .5, 0], б: [0, .5, 0], п: [0, .5, 0], в: [.16, .5, 0, 1], ф: [.16, .5, 0, 1], л: [.4, .5, 0], р: [.32, .5, 0], ш: [.26, .1, .8], щ: [.26, .1, .8], ж: [.26, .1, .8], ч: [.26, .2, .6] }, D = [.2, .62, 0];
// words: [слово, начало, конец] -> рот в момент t, со сглаживанием
export function viseme(words, t) {
  const at = q => { const w = words.find(([, a, b]) => q >= a && q < b); if (!w) return [0, .5, 0, 0]; const s = w[0].toLowerCase().replace(/[^а-яё]/g, ''), L = [...s].flatMap(c => 'аяоёуюэеиы'.includes(c) ? [c, c] : 'ьъ'.includes(c) ? [] : [c]); return V[L[Math.min(L.length - 1, Math.floor((q - w[1]) / (w[2] - w[1]) * L.length))]] || D; };
  const n = 7, a = [0, 0, 0, 0]; for (let i = 0; i < n; i++) at(t + .015 + (i - 3) * .011).forEach((v, k) => { a[k] += (v || 0) / n; });
  return { o: a[0], w: a[1], r: a[2], f: a[3] > .5 };
}
