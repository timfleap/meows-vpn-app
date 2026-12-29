// Семья Эмира и Лейла до свадьбы. Лица — из ../../warm/src/head.js, Лейла и Эмир — из ../../29-veil/src/people.js.
import { at, box, el, glow, lg, line, path, rng } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN, TONE, head } from '../../warm/src/head.js';
import { clipTo, suit } from '../../warm/src/body.js';
import { stache } from '../../warm/src/extras.js';
import { FA, HR, TAN, backHair, curls, lashes } from '../../29-veil/src/people.js';
import { gem, laced } from '../../29-veil/src/fabric.js';
export const OLD = { ...SKIN.warm, hi: '#fbdcbc', base: '#e6b592', mid: '#bf8b72', dark: '#7a4850', blush: '#d8585a' };
const B = 'M-60 206 C-150 246 -230 262 -272 350 C-300 450 -290 700 -310 1000 L310 1000 C290 700 300 450 272 350 C230 262 150 246 70 206 Z';
const SILVER = ['#8e8a94', '#5c5866', '#37333f', '#24212b', '#e4e0ea'];
const pearls = (g, y, w, d, n, r) => { for (let i = 0; i <= n; i++) { const k = i / n * 2 - 1; el(g, 4 + k * w, y + (1 - k * k) * d, r, r, lg(g, 4 + k * w - r, y, 4 + k * w + r, y + 2 * r, '#fff', '#e8dcd0', '#a89498'), 0, '#6a5058', 2.4); } };
export function velvet(g) { // бордовый бархат, чёрное кружево на плечах, три нити жемчуга, брошь
  path(g, B, lg(g, -280, 220, 280, 760, '#a82a48', '#6e1630', '#430c1e', '#2a0714'), INK, 7); clipTo(g, B, () => { for (let i = -5; i < 6; i++) path(g, `M${i * 40} 260 C${i * 58} 460 ${i * 50} 740 ${i * 66} 1000`, null, i % 2 ? '#e05a7a33' : '#1c040c88', 20); });
  const S = 'M-60 206 C-150 246 -230 262 -272 350 C-286 420 -290 500 -292 560 C-200 520 -120 470 0 480 C120 470 200 520 292 560 C290 500 286 420 272 350 C230 262 150 246 70 206 C40 250 -30 250 -60 206 Z'; laced(g, S, '#14060cb8', .32, .9); path(g, S, null, INK, 5);
  pearls(g, 236, 74, 34, 13, 10); pearls(g, 258, 96, 62, 17, 10.5); pearls(g, 280, 116, 92, 20, 11);
  at(g, 0, 486, () => { for (let i = 0; i < 12; i++) at(g, 0, 0, () => path(g, 'M0 -20 C10 -32 8 -46 0 -52 C-8 -46 -10 -32 0 -20 Z', lg(g, 0, -50, 0, -20, '#fff0b0', '#c8883a'), INK, 3), i * .5236); el(g, 0, 0, 24, 24, lg(g, -20, -20, 20, 20, '#ff8a9a', '#a8142e', '#4a0414'), 0, INK, 4); el(g, -8, -8, 6, 5, '#ffffffcc'); });
}
const bun = g => { path(g, 'M-90 -250 C-110 -350 -10 -392 50 -380 C130 -366 160 -300 130 -240 Z', lg(g, -90, -380, 130, -240, ...SILVER.slice(0, 3)), INK, 7); for (let i = 0; i < 7; i++) path(g, `M${-70 + i * 28} -256 C${-90 + i * 30} -330 ${-20 + i * 22} -372 ${40 + i * 8} -372`, null, i % 2 ? SILVER[4] + '88' : SILVER[3], 4); };
const drops = g => { for (const [x, y] of [[-128, 60], [142, 56]]) { line(g, [[x, y - 20], [x, y]], '#ffd87a', 4); el(g, x, y + 18, 13, 20, lg(g, x - 12, y, x + 12, y + 36, '#ff9aa8', '#b81a34', '#4a0414'), 0, INK, 4); el(g, x, y - 4, 8, 8, '#ffe49a', 0, INK, 3); } };
export function nermin(g, { body = true, ...o } = {}) { // мать Эмира: седой пучок, рубины, тяжёлый взгляд
  if (body) velvet(g); head(g, { L: OLD, kind: 'slick', tone: SILVER, brow: '#2c2630', fem: 1, age: 1, dir: -1, rage: .18, iris: ['#b8c8d8', '#5a6e88', '#1c2432'], under: bun, ...o, mid: q => { for (const [x, w] of [[-70, 31], [28, 38]]) path(q, `M${x - w} -30 Q${x} -64 ${x + w + 8} -36 Q${x} -46 ${x - w} -30 Z`, '#6a2a5a88'); o.mid?.(q); }, over: q => { path(q, 'M128 -60 C150 -64 156 20 146 44 C136 40 128 0 128 -60 Z', lg(q, 126, -60, 156, 40, OLD.base, OLD.mid), INK, 5); lashes(q); drops(q); } });
}
const scarf = g => { // белый платок, по краю вязаные цветы
  const O = 'M-150 60 C-190 -110 -160 -290 0 -298 C168 -294 200 -120 172 70 C186 170 230 240 270 330 C120 400 -110 400 -240 326 C-206 240 -166 170 -150 60 Z', I = 'M-122 -50 C-116 -140 -50 -168 14 -168 C90 -166 134 -130 138 -50 C142 50 136 120 90 178 C46 212 -58 212 -100 162 C-128 104 -128 14 -122 -50 Z'; const p = new Path2D(O); p.addPath(new Path2D(I)); g.save(); g.clip(p, 'evenodd'); g.fillStyle = lg(g, -180, -280, 200, 320, '#ffffff', '#e4e0ea', '#a8a0b8'); g.fillRect(-300, -320, 620, 760); for (let i = -6; i < 7; i++) path(g, `M${i * 26} -300 C${i * 38} -100 ${i * 34} 120 ${i * 44} 400`, null, i % 2 ? '#8a80a044' : '#ffffffaa', 8); g.restore(); path(g, O, null, INK, 7); path(g, I, null, INK, 6);
  const q = new Path2D(I); for (const [x, y] of [[-122, -50], [-112, -104], [-74, -148], [-16, -168], [44, -164], [100, -138], [134, -84], [139, -20], [138, 46], [124, 112], [-124, 10], [-120, 70], [-108, 128]]) { for (let k = 0; k < 5; k++) el(g, x + Math.cos(k * 1.257) * 8, y + Math.sin(k * 1.257) * 8, 6, 6, '#e8485a', 0, '#7a1a2a', 1.6); el(g, x, y, 4.5, 4.5, '#ffd86a'); } };
export function ayshe(g, { body = true, ...o } = {}) { // старая служанка
  if (body) { path(g, B, lg(g, -280, 220, 280, 760, '#5a6a8a', '#3a4668', '#242c48'), INK, 7); const A = 'M-130 400 L-100 250 L-60 250 L-40 380 H50 L70 250 L110 250 L140 400 C170 600 180 800 190 1000 H-180 C-170 800 -160 600 -130 400 Z'; path(g, A, lg(g, -180, 300, 190, 900, '#ffffff', '#e0dce6', '#a8a2b8'), INK, 6); }
  head(g, { L: { ...OLD, base: '#e0a884', mid: '#b88068' }, kind: 'bob', tone: TONE.grey, brow: '#6a605e', fem: 1, age: 1, tired: 1, sad: .7, dir: 1, iris: ['#d8a868', '#7a4a28', '#2c1a14'], over: scarf, ...o });
}
export const uncle = (g, o = {}) => { suit(g); head(g, { L: { ...OLD, base: '#d8a07a', mid: '#b07a60' }, kind: 'crop', tone: TONE.grey, brow: '#4a4448', age: 1, iris: ['#c89868', '#5a3a20', '#20120c'], over: stache(['#8a8488', '#5c565e', '#3a363e', '#2a262e', '#d8d2d8']), ...o }); };
export function aunt(g, o = {}) { path(g, B, lg(g, -280, 220, 280, 760, '#3a8a86', '#1c5a5c', '#0c3238'), INK, 7); pearls(g, 246, 84, 60, 12, 12); head(g, { L: OLD, kind: 'bob', tone: TONE.red, brow: '#5a2c1c', fem: 1, age: 1, dir: 1, iris: ['#c89868', '#6a4424', '#20120c'], over: q => { lashes(q); for (const x of [-134, 150]) { el(q, x, 74, 15, 15, null, 0, INK, 9); el(q, x, 74, 15, 15, null, 0, '#ffd87a', 5); } }, ...o }); }
export function maid(g, { body = true, ...o } = {}) { // Лейла утром: синий фартук, мокрые рукава, кулон на верёвочке
  if (body) { backHair(g); path(g, B, lg(g, -260, 220, 260, 760, '#f0e4d4', '#cdb8a8', '#947c80'), INK, 7); path(g, 'M-60 206 C-40 270 50 270 70 206 L52 180 L-44 180 Z', lg(g, -60, 200, 70, 270, FA.hi, FA.base, FA.mid), INK, 5); const A = 'M-150 470 L-126 290 L-92 286 L-84 440 H92 L100 286 L134 290 L160 470 C180 640 196 820 210 1000 H-200 C-186 820 -170 640 -150 470 Z'; path(g, A, lg(g, -200, 300, 210, 900, '#4a86b8', '#2a5a8a', '#17345c'), INK, 7); clipTo(g, A, () => { const r = rng(6); for (let i = 0; i < 16; i++) el(g, r() * 380 - 190, 480 + r() * 460, 8 + r() * 20, 8 + r() * 16, '#0e2444aa'); }); for (const s of [-1, 1]) line(g, [[s * 60, 214], [s * 8, 356]], '#3a2620', 4); gem(g, 2, 372, .9); }
  head(g, { L: FA, kind: 'part', tone: HR, brow: '#2c1a18', fem: 1, dir: 1, iris: ['#b8f0a0', '#3f9a5a', '#123a24'], under: body ? undefined : backHair, over: q => { lashes(q); curls(q); }, ...o });
}
export { TAN, FA };
