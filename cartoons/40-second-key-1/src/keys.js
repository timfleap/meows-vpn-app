// Ключи, мыло, засечки. Ключ лежит вправо от головки; h — глубины пяти зубьев (0–1), n — число засечек на головке.
import { at, box, el, glow, lg, line, path, rng } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { cap, fist, grip } from '../../warm/src/body.js';
export const NINA = [.55, .8, .12, .7, .4], STEEL = ['#f4f8fc', '#b4bfcc', '#6c7888'], BRASS = ['#ffeaa0', '#dca444', '#8a5a26'];
export function outline(h = NINA, n = 0, bend = 0) { // силуэт одной линией: головка, стержень, зубья снизу
  const p = new Path2D(), A = 96, b = x => bend * Math.max(0, x - 180) ** 2 / 900, nt = n === 0 ? [] : n === 1 ? [-1.75] : [-1.98, -1.52]; p.moveTo(86, -32); let a = -.35;
  for (const q of [...nt].reverse()) { const w = .09; for (; a > q + w; a -= .06) p.lineTo(A * Math.cos(a), A * Math.sin(a)); p.lineTo(A * Math.cos(q + w), A * Math.sin(q + w)); p.lineTo(66 * Math.cos(q), 66 * Math.sin(q)); p.lineTo(A * Math.cos(q - w), A * Math.sin(q - w)); a = q - w; }
  for (; a > -5.93; a -= .06) p.lineTo(A * Math.cos(a), A * Math.sin(a)); p.lineTo(86, 32 + b(86)); p.lineTo(140, 32 + b(140)); h.forEach((k, i) => { const x = 158 + i * 50; p.lineTo(x, 30 + b(x)); p.lineTo(x + 14, 30 - k * 44 + b(x)); p.lineTo(x + 28, 30 - k * 44 + b(x)); p.lineTo(x + 42, 30 + b(x)); }); p.lineTo(424, 14 + b(424)); p.lineTo(440, -8 + b(440)); p.lineTo(416, -32 + b(416)); for (let x = 400; x > 86; x -= 40) p.lineTo(x, -32 + b(x)); p.closePath(); return p;
}
export function key(g, { h = NINA, n = 0, bend = 0, c = BRASS, tag, blank = 0, sh = 1 } = {}) {
  const p = outline(blank ? [0, 0, 0, 0, 0] : h, n, bend); g.save(); g.lineJoin = 'round'; if (sh) { g.save(); g.translate(10, 16); g.fillStyle = '#0c06123c'; g.fill(p); g.restore(); } g.fillStyle = lg(g, -90, -90, 120, 110, ...c); g.fill(p); g.save(); g.clip(p); line(g, [[90, -16 ], [430, -16 + bend * 60]], '#00000033', 8); line(g, [[90, -5], [430, -5 + bend * 60]], '#ffffff66', 5); el(g, -20, -40, 80, 34, '#ffffff33', -.5); g.restore(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(p); el(g, -62, 0, 17, 17, '#20161e', 0, INK, 6); g.restore();
  if (tag) at(g, -46, 6, () => { path(g, 'M0 0 Q-60 40 -90 90', null, '#e8dcc0', 6); box(g, -190, 80, 150, 90, '#f0e2c0', 8, INK, 5); for (const y of [108, 132]) line(g, [[-172, y], [-62 - (y % 5) * 6, y]], '#5a4a6a', 5); }, .2);
}
export function soap(g, { lit = 0, print = 1, n = 2, a = -2.3 } = {}) { // брусок хозяйственного мыла с отпечатком. lit — насколько лампа вытащила засечки
  g.save(); g.translate(14, 26); box(g, -330, -200, 660, 400, '#0c061255', 46); g.restore(); box(g, -330, -168, 660, 380, '#6a4224', 46, INK, 8); box(g, -330, -200, 660, 380, lg(g, -330, -200, 330, 190, '#e8bc7c', '#c98f50', '#9a6434'), 46, INK, 8); box(g, -304, -176, 608, 332, null, 34, '#f4d49a77', 6); const r = rng(4); for (let i = 0; i < 30; i++) el(g, -290 + r() * 580, -170 + r() * 320, 4 + r() * 10, 3 + r() * 5, '#8a562c33', r());
  if (!print) return; const p = outline(NINA, n); g.save(); g.translate(-160, -10); g.scale(1.02, 1.02); g.save(); g.translate(5, 6); g.strokeStyle = '#ffe2a8'; g.lineWidth = 8; g.stroke(p); g.restore(); g.fillStyle = lg(g, -100, -90, 200, 100, '#5c3618', '#8a5628'); g.fill(p); g.save(); g.clip(p); g.translate(-7, -9); g.strokeStyle = '#2e180cbb'; g.lineWidth = 26; g.stroke(p); g.restore(); g.strokeStyle = '#4a2a14'; g.lineWidth = 4; g.stroke(p); el(g, -62, 0, 17, 17, '#d29a58', 0, '#4a2a14', 5);
  if (lit > 0) for (const q of n === 2 ? [-1.98, -1.52] : [-1.75]) { const x = 80 * Math.cos(q), y = 80 * Math.sin(q); g.globalAlpha = lit; line(g, [[96 * Math.cos(q), 96 * Math.sin(q)], [66 * Math.cos(q), 66 * Math.sin(q)]], '#fff2b0', 9); glow(g, x, y, 60, '#ffd860', .8 * lit); } g.restore();
}
export function hold(g, P, fn, side = 1) { // рука держит вещь: вещь лежит под большим пальцем
  at(g, 0, 0, () => grip(g, P, fn), 0, side, 1);
}
export function pinch(g, P = SKIN.warm, fn) { // ключ двумя пальцами, начало — точка захвата, кисть уходит вправо вниз
  const C = [P.hi, P.base, P.mid, P.dark], o = { ink: 6 }; cap(g, [150, 40], [18, -30], 52, C, o); cap(g, [190, 120], [80, 110], 56, C, o); fn?.(); path(g, 'M120 10 C230 -30 330 60 340 200 L330 420 L120 420 C70 330 60 210 90 130 Z', lg(g, 80, 0, 340, 380, P.hi, P.base, P.mid, P.dark), INK, 7); for (const [a, b] of [[[210, 170], [96, 190]], [[214, 236], [108, 262]]]) cap(g, a, b, 58, C, o); cap(g, [190, 90], [22, 26], 58, C, o); el(g, 26, 22, 15, 12, '#ffffff33', .5); path(g, 'M96 52 q12 10 26 10', null, P.line, 4);
}
export { fist, grip };
export function bottle(g, prints = 0) { // кефир: стекло, зелёная крышечка из фольги
  path(g, 'M-44 -300 C-44 -210 -110 -190 -112 -90 L-112 210 C-112 240 112 240 112 210 L112 -90 C110 -190 44 -210 44 -300 Z', lg(g, -112, 0, 112, 0, '#fbfaf2', '#ffffff', '#dcdcd8', '#aab0b8'), INK, 7); path(g, 'M-44 -300 C-42 -240 -80 -200 -96 -160 C-40 -140 40 -140 96 -160 C80 -200 42 -240 44 -300 Z', '#d4e6e8', INK, 4); path(g, 'M-58 -296 L-50 -338 C-20 -352 20 -352 50 -338 L58 -296 C20 -282 -20 -282 -58 -296 Z', lg(g, -58, -340, 58, -290, '#a8e8a0', '#4aa85c', '#246a40'), INK, 6); for (let i = -4; i < 5; i++) line(g, [[i * 11, -340], [i * 13, -292]], '#ffffff55', 3); path(g, 'M-86 -80 L-86 170', null, '#ffffff', 14); if (prints) for (let i = 0; i < 4; i++) el(g, 60, -60 + i * 52, 26, 17, '#2a2a3444', -.3);
}
