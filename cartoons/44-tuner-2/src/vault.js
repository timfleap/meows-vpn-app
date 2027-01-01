// Подвал и дверь-замок: ни ручки, ни скважины. Четыре струны, клавиши, три лампы попыток и часы.
import { FULL, H, W, at, back, box, clamp, el, glow, lerp, lg, line, path, rng, text } from '../../41-tuner/src/kit.js';
import { INK } from '../../41-tuner/src/people.js';
export const STEEL = ['#a8b8d0', '#6f80a0', '#46547a', '#2a3354'], SX = [350, 477, 603, 730];
const rivet = (g, x, y, r = 11) => { el(g, x, y, r, r, lg(g, x - r, y - r, x + r, y + r, '#dce6f4', '#5a6a8a'), 0, INK, 4); };
export function clock(g, x, y, r, min = 40, red = 0) { // min — сколько минут до полуночи; красный сектор — сколько осталось
  el(g, x, y, r + 16, r + 16, '#c8903c', 0, INK, 8); el(g, x, y, r, r, '#fff6e0', 0, INK, 6); const A = q => q * Math.PI * 2 - Math.PI / 2;
  if (red > 0) { g.beginPath(); g.moveTo(x, y); g.arc(x, y, r * .92, A(1 - min / 60 * 1), A(1)); g.closePath(); g.fillStyle = `rgba(216,40,58,${.75 * red})`; g.fill(); }
  for (let i = 0; i < 12; i++) { const a = A(i / 12), k = i % 3 ? .84 : .76; line(g, [[x + Math.cos(a) * r * k, y + Math.sin(a) * r * k], [x + Math.cos(a) * r * .92, y + Math.sin(a) * r * .92]], INK, i % 3 ? r * .035 : r * .06); }
  const h = A((12 - min / 60) / 12), m = A(1 - min / 60); line(g, [[x, y], [x + Math.cos(h) * r * .5, y + Math.sin(h) * r * .5]], INK, r * .1); line(g, [[x, y], [x + Math.cos(m) * r * .8, y + Math.sin(m) * r * .8]], INK, r * .065); el(g, x, y, r * .08, r * .08, '#c8283a', 0, INK, 4);
}
export function lamp(g, x, y, r, on, T = 0) { // on: 1 — горит, 0 — погасла и треснула
  el(g, x, y, r * 1.35, r * 1.35, '#39456a', 0, INK, r * .14); el(g, x, y, r, r, on ? lg(g, x, y - r, x, y + r, '#fff4c0', '#ffb030') : lg(g, x, y - r, x, y + r, '#5a2c34', '#2a141c'), 0, INK, r * .13); el(g, x - r * .3, y - r * .36, r * .24, r * .17, '#ffffffaa', -.5);
  if (on) glow(g, x, y, r * 6, '#ffb840', .6 + .12 * Math.sin(T * 7)); else line(g, [[x - r * .5, y - r * .7], [x - r * .05, y - r * .1], [x - r * .35, y + r * .25], [x + r * .2, y + r * .75]], '#0c060a', r * .1);
}
export function string(g, x, y0, y1, a = 0, T = 0, w = 7, c = '#ffe2a0') { const s = Math.sin(T * 95) * 15 * a; if (a > .04) { glow(g, x, (y0 + y1) / 2, (y1 - y0) * .55, '#ffc850', .55 * a); } path(g, `M${x} ${y0} Q${x + s * 2} ${(y0 + y1) / 2} ${x} ${y1}`, null, '#120a14', w + 7); path(g, `M${x} ${y0} Q${x + s * 2} ${(y0 + y1) / 2} ${x} ${y1}`, null, a > .04 ? '#fff4cc' : c, w); }
export function keys(g, x, y, w, h, hot = () => 0) { // октава на двери
  const WH = [67, 69, 71, 72, 74, 76, 77], s = w / 7; box(g, x - 16, y - 16, w + 32, h + 32, '#171320', 10, INK, 8); WH.forEach((m, i) => { box(g, x + i * s, y, s - 3, h, lg(g, 0, y, 0, y + h, '#d8ccc0', '#fff8ec'), 6, INK, 4); if (hot(m)) box(g, x + i * s + 2, y, s - 7, h, `rgba(255,190,60,${hot(m) * .8})`, 6); }); for (const [i, m] of [[1, 68], [2, 70], [4, 73], [5, 75]]) box(g, x + i * s - s * .28, y, s * .54, h * .6, hot(m) ? '#ffb83c' : '#1c1826', 5, INK, 4);
}
export function leaf(g, T, { lamps = [0, 0, 1], amp = () => 0, min = 40, red = 0, hot } = {}) { // само полотно двери 860×1560
  box(g, 110, 140, 860, 1560, lg(g, 110, 140, 970, 1700, ...STEEL), 26, INK, 12); box(g, 146, 176, 788, 1488, null, 18, '#26304e', 7); path(g, 'M150 180 L470 180 L210 1660 L150 1660 Z', '#ffffff12'); path(g, 'M620 180 L700 180 L440 1660 L360 1660 Z', '#ffffff0c');
  for (let i = 0; i < 13; i++) for (const x of [128, 952]) rivet(g, x, 190 + i * 122); for (const y of [580, 1165, 1500]) { box(g, 146, y - 14, 788, 28, lg(g, 0, y - 14, 0, y + 14, '#8494b4', '#3a486c'), 0, INK, 5); for (let i = 0; i < 9; i++) rivet(g, 190 + i * 87, y, 7); }
  clock(g, 540, 345, 118, min, red); [390, 540, 690].forEach((x, i) => lamp(g, x, 520, 24, lamps[i], T));
  box(g, 232, 620, 616, 500, '#c8903c', 34, INK, 9); box(g, 256, 644, 568, 452, lg(g, 0, 644, 0, 1096, '#2c1a22', '#120a14'), 22, INK, 7); SX.forEach((x, i) => { string(g, x, 668, 1072, amp(i), T); for (const y of [664, 1076]) el(g, x, y, 15, 15, '#e8c070', 0, INK, 5); }); keys(g, 250, 1200, 580, 250, hot);
}
export function wall(g) { box(g, ...FULL, lg(g, 0, -200, 0, 1900, '#3a3450', '#4a3c4c', '#2a2030')); const r = rng(6); for (let j = 0; j < 22; j++) for (let i = 0; i < 9; i++) box(g, -260 + i * 178 + (j % 2) * 89, -190 + j * 100, 168, 90, ['#6a4a4c', '#5c4048', '#74524e', '#634650'][Math.floor(r() * 4)], 6, '#2a1c28', 5); }
export function pipes(g, y = 40) { for (const [o, w, c] of [[0, 70, '#8a5a4a'], [110, 46, '#5a7a84']]) { box(g, -220, y + o, W + 440, w, lg(g, 0, y + o, 0, y + o + w, '#d8b8a0', c, '#2c2430'), 0, INK, 7); for (const x of [120, 820]) box(g, x, y + o - 10, 56, w + 20, c, 8, INK, 7); } }
export function door(g, T, { open = 0, ...o } = {}) { // стена, проём, полотно на петлях слева
  back(g, 'wall', 2, x => { wall(x); pipes(x, 10); box(x, -200, 1700, W + 400, 500, '#241a26', 0, INK, 9); }); box(g, 66, 96, 948, 1650, lg(g, 66, 0, 1014, 0, '#5a6888', '#2a3350'), 20, INK, 11); box(g, 110, 140, 860, 1606, open ? lg(g, 0, 140, 0, 1746, '#fff0c0', '#ffb860', '#c8743c') : '#0a0610', 10, INK, 8); if (open) glow(g, 540, 900, 1100, '#ffc870', Math.min(1, open * 1.6) * .8);
  const k = Math.cos(open * 1.45); at(g, 110, 0, () => { g.transform(1, -open * .10, 0, 1, 0, 0); leaf(at0(g), T, o); }, 0, k, 1); if (open) at(g, 110 + 860 * k, 0, () => box(g, 0, 140 - open * 80, 46 * Math.min(1, open * 3), 1560, '#1c2440', 0, INK, 7));
}
const at0 = g => { g.translate(-110, 0); return g; };
export const cellar = (blur = 9, hue = '') => g => back(g, 'cel' + blur + hue, blur, x => { // подвал за спиной: кирпич, трубы, полки с банками, лампочка
  wall(x); pipes(x, 60); for (let j = 0; j < 3; j++) { box(x, 560, 420 + j * 290, 760, 30, '#7a5034', 0, INK, 7); for (let i = 0; i < 6; i++) { const X = 590 + i * 112, Y = 420 + j * 290; box(x, X, Y - 130, 84, 130, ['#c84a3a', '#d89a3a', '#6a9a4a', '#a83a5a'][(i * 3 + j) % 4], 14, INK, 6); box(x, X + 6, Y - 152, 72, 26, '#e8dcc0', 4, INK, 5); } } box(x, -200, 1380, W + 400, 800, '#2c2028', 0, INK, 8); line(x, [[250, 150], [250, 330]], INK, 7); el(x, 250, 372, 42, 50, '#fff2c0', 0, INK, 6); glow(x, 250, 372, 520, '#ffc870', .8); if (hue) { x.fillStyle = hue; x.fillRect(-200, -200, W + 400, H + 400); }
});
export const steelbg = (blur = 8) => g => back(g, 'stl' + blur, blur, x => { x.translate(540, 860); x.scale(1.5, 1.5); x.translate(-420, -1180); box(x, -600, -600, 3000, 3400, '#46547a'); leaf(x, 0, { lamps: [0, 0, 1] }); });
