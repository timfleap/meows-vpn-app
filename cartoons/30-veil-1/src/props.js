// Предметы серии: договор с завещанием, фото брата, кулон крупно, рука с вытянутым пальцем, часы, поднос.
import { at, box, clamp, el, glow, lerp, lg, line, path, rng, text } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN, TONE, head } from '../../warm/src/head.js';
import { cap, clipTo, tube } from '../../warm/src/body.js';
import { FA, sleeve } from '../../29-veil/src/people.js';
import { gem } from '../../29-veil/src/fabric.js';
import { tulip } from './rooms.js';
export const skin = P => [P.hi, P.base, P.mid, P.dark];
const sheetBox = g => { box(g, -376, -540, 800, 1120, '#0006', 8); box(g, -400, -560, 800, 1120, lg(g, -400, -560, 400, 560, '#fffdf4', '#f4ead4', '#dcc8a8'), 6, INK, 6); };
const row = (g, y, w = 640, x = -320) => line(g, [[x, y], [x + w, y]], '#6a5a5a66', 9);
const sign = (g, x, y, k = 1, z = 110) => { g.save(); g.beginPath(); g.rect(x - 20, y - 120, 420 * k, 240); g.clip(); text(g, 'Лейла', x, y, z, '#1c3a9a', 'left', '400', 'MS'); g.restore(); };
export function deal(g, k = 1) { // страница 1; k — сколько подписи уже написано
  sheetBox(g); text(g, 'ДОГОВОР', 0, -450, 92, '#2a1c20'); text(g, '11.11.2026', 0, -360, 50, '#7a2430', 'center', '800'); for (let i = 0; i < 4; i++) row(g, -270 + i * 46, i === 3 ? 380 : 640); text(g, 'Одна ночь в доме.', -320, -40, 54, '#2a1c20', 'left', '800'); text(g, 'Лицо закрыто фатой.', -320, 36, 54, '#2a1c20', 'left', '800'); for (let i = 0; i < 4; i++) row(g, 120 + i * 46, i === 3 ? 300 : 640);
  text(g, 'Подпись:', -320, 420, 48, '#2a1c20', 'left', '800'); line(g, [[-70, 452], [330, 452]], '#2a1c20', 5); sign(g, -40, 400, k); text(g, 'стр. 1 из 2', 350, 528, 34, '#7a6a68', 'right', '800');
}
export function will(g, hi = 0) { // страница 2; hi — насколько прочитана жёлтым
  sheetBox(g); text(g, 'ЗАВЕЩАНИЕ', 0, -440, 96, '#2a1c20'); const R = ['Я, Лейла, завещаю', 'всё моё имущество', 'моему мужу Эмиру.']; R.forEach((s, i) => { const y = -260 + i * 118, k = clamp(hi * 3 - i); if (k > 0) box(g, -340, y - 46, 690 * k, 92, i === 1 ? '#ffcf3acc' : '#ffe48a99', 8); text(g, s, -324, y, 64, '#2a1c20', 'left', '800'); });
  for (let i = 0; i < 5; i++) row(g, 110 + i * 46, i === 4 ? 260 : 640); text(g, 'Подпись:', -320, 420, 48, '#2a1c20', 'left', '800'); line(g, [[-70, 452], [330, 452]], '#2a1c20', 5); sign(g, -40, 400); text(g, 'стр. 2 из 2', 350, 528, 34, '#7a6a68', 'right', '800');
}
export function pen(g) { cap(g, [16, -26], [170, -300], 34, ['#5a6078', '#262a3a', '#12141e', '#0a0b12']); path(g, 'M0 0 L4 -40 L30 -26 Z', '#ffe08a', INK, 4); line(g, [[92, -170], [170, -310]], '#e8b85a', 7); }
export function photo(g) { // брат в больничной палате
  box(g, -190, -230, 400, 500, '#0006', 8); box(g, -200, -250, 400, 500, '#fffaf0', 6, INK, 6); const D = 'M-176 -226 H176 V150 H-176 Z'; path(g, D, lg(g, 0, -226, 0, 150, '#bfe0e8', '#8ab8c8')); clipTo(g, D, () => { box(g, -200, 20, 400, 200, '#f4f8fa', 0, INK, 5); path(g, 'M-150 160 C-140 60 -60 30 0 30 C60 30 140 60 150 160 Z', lg(g, 0, 30, 0, 160, '#a8d0f0', '#6a98c8'), INK, 5); at(g, 4, -46, () => head(g, { L: { ...SKIN.warm, hi: '#ffe8d4', base: '#f4cdb0', mid: '#dba488' }, kind: 'short', tone: TONE.brown, smile: .9, dir: 1, iris: ['#b8f0a0', '#3f9a5a', '#123a24'] }), 0, .62); line(g, [[-150, -226], [-150, 10]], '#8a98a4', 7); box(g, -166, -190, 32, 60, '#dff4ffcc', 6, INK, 4); }); path(g, D, null, INK, 5); text(g, 'Мурат, 9 лет', 0, 200, 46, '#3a3a5a', 'center', '400', 'MS');
}
export function bigGem(g, T, a = 1) { // кулон во весь кадр: грани живут, внутри огонёк
  glow(g, 0, 0, 560, '#2affa0', .55 * a); gem(g, 0, 0, 7); clipTo(g, 'M0 -210 C70 -112 147 14 147 98 C140 210 56 252 0 252 C-56 252 -140 210 -147 98 C-147 14 -70 -112 0 -210 Z', () => { for (let i = 0; i < 7; i++) { const w = Math.sin(T * 3 + i * 1.9); path(g, `M${-150 + i * 46} -220 L${-120 + i * 46 + w * 30} 260 L${-96 + i * 46 + w * 30} 260 Z`, i % 2 ? '#d8ffee3c' : '#02382455'); } }); for (const [x, y, p] of [[-70, -60, 0], [60, 30, 2], [-10, 160, 4]]) { const k = Math.max(0, Math.sin(T * 4 + p)) ** 5; glow(g, x, y, 150, '#ffffff', k * .9 * a); }
}
export function point(g, P = FA, S = sleeve.lace, { paint = 0 } = {}) { // указательный палец вверх, начало — кончик пальца
  const c = skin(P); tube(g, 'M250 900 C230 640 150 520 118 400', 140, S); cap(g, [60, 210], [130, 300], 120, c); for (let i = 0; i < 3; i++) cap(g, [104 + i * 34, 178 + i * 18], [84 + i * 40, 262 + i * 14], 46, c); cap(g, [46, 214], [0, 26], 46, c); cap(g, [8, 300], [42, 216], 48, c); path(g, 'M-16 22 C-18 -2 14 -6 18 14 C16 34 -8 40 -16 22 Z', '#f8b8b4', '#8a4a4c', 3); if (paint) { path(g, `M-24 26 C-30 -22 26 -26 26 14 C30 50 22 66 12 60 C4 ${90 + paint * 60} -2 ${90 + paint * 60} -4 58 C-16 62 -22 50 -24 26 Z`, lg(g, -20, -10, 20, 80, '#e8605a', '#a82430'), '#4a0c14', 4); el(g, -6, 6, 6, 9, '#ffffffbb'); }
}
export function clock(g, a, b) { // маятниковые часы, a и b — углы стрелок
  box(g, -330, -470, 660, 1300, lg(g, -330, 0, 330, 0, '#6a3424', '#9a5a38', '#3a1a18'), 30, INK, 9); path(g, 'M-370 -440 C-300 -640 -120 -560 0 -680 C120 -560 300 -640 370 -440 Z', lg(g, 0, -680, 0, -440, '#a8683e', '#5a2c20'), INK, 9); el(g, 0, -110, 296, 296, lg(g, -280, -380, 280, 180, '#fff0b0', '#c8883a', '#6a3a1c'), 0, INK, 9); el(g, 0, -110, 258, 258, lg(g, 0, -360, 0, 150, '#fffaf0', '#e8d8bc'), 0, INK, 6); ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { const q = i * .5236; at(g, Math.sin(q) * 208, -110 - Math.cos(q) * 208, () => text(g, s, 0, 0, i ? 44 : 60, i ? '#3a2420' : '#c8202e'), q); }); for (const [q, l, w] of [[a, 128, 17], [b, 190, 11]]) line(g, [[0, -110], [Math.sin(q) * l, -110 - Math.cos(q) * l]], '#1a1018', w); el(g, 0, -110, 19, 19, '#c8883a', 0, INK, 5);
}
export function pendulum(g, t) { box(g, -170, 240, 340, 560, '#1a0c10', 12, INK, 8); at(g, 0, 200, () => { line(g, [[0, 0], [0, 390]], '#e8b85a', 10); el(g, 0, 410, 74, 74, lg(g, -60, 350, 60, 480, '#fff0b0', '#d89a3a', '#7a441c'), 0, INK, 6); }, Math.sin(t * 6.283) * .2); }
export function tray(g, t) { // поднос летит, стаканчики вразлёт, на полу осколки и чай; начало — точка удара
  const hit = .3, u = t - hit; if (u < 0) { const y = -760 * (1 - (t / hit) ** 2); at(g, 0, y, () => { path(g, 'M-330 0 Q0 90 330 0 Q0 -70 -330 0 Z', lg(g, -330, 0, 330, 0, '#fff', '#8a94a8', '#e8eef8'), INK, 7); for (let i = 0; i < 4; i++) tulip(g, -210 + i * 140, -40 - Math.abs(i - 1.5) * 30 - t * 200, 1.5, (i - 1.5) * .3 + t * 2); }, -.35 + t); return; }
  el(g, 0, 40, 520 * clamp(u / .25), 90 * clamp(u / .25), '#8a2c14cc'); el(g, -60, 30, 300 * clamp(u / .25), 50 * clamp(u / .25), '#d8642acc'); at(g, 120, -10 - Math.abs(Math.sin(u * 14)) * 90 * Math.max(0, 1 - u * 1.8), () => path(g, 'M-330 0 Q0 90 330 0 Q0 -70 -330 0 Z', lg(g, -330, 0, 330, 0, '#fff', '#8a94a8', '#e8eef8'), INK, 7), .12 + Math.sin(u * 18) * .1 * Math.max(0, 1 - u * 1.6));
  const r = rng(12); for (let i = 0; i < 46; i++) { const a = -Math.PI * r(), v = 500 + r() * 1300, x = Math.cos(a) * v * u, y = Math.min(60 * r() + 20, Math.sin(a) * v * u + 2300 * u * u), s = 12 + r() * 34; at(g, x, y, () => path(g, `M0 ${-s} L${s * .7} ${s * .4} L${-s * .5} ${s * .6} Z`, i % 3 ? '#e8f8ffdd' : '#ff9a4add', INK, 3), r() * 6 + u * 9); if (i % 2) el(g, Math.cos(a + .1) * v * u * .8, Math.min(50, Math.sin(a) * v * u * .9 + 2300 * u * u), 8, 10, '#e8742a', 0, '#7a2a10', 2.5); }
}
export const shadeSide = (g, x, dir, c = '#0a0618') => { g.save(); g.fillStyle = lg(g, x, 0, x + dir * 220, 0, c, c + '00'); g.fillRect(Math.min(x, x + dir * 220), -50, 220, 2020); g.fillStyle = c; dir > 0 ? g.fillRect(-60, -50, x + 61, 2020) : g.fillRect(x - 1, -50, 1200 - x, 2020); g.restore(); };
