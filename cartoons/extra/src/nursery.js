// Детская: двухъярусная кровать слева, окно с широким подоконником, кроватка Миши у стены справа, ночник между ними.
import { at, box, el, glow, lerp, lg, light, line, path, poly, rg, rng } from '../../04-zero-gravity/src/kit.js';
import { decor, snow } from './stage.js';
import { curtain, window_ } from './kitchen.js';
import { recorder, slipper } from './furniture.js';
import { mug } from './props.js';
export const BOX = [-520, -420, 2160, 2920], WIN = [420, 300, 340, 470], NL = [742, 1052];
const paint = day => g => {
  g.fillStyle = lg(g, 0, 60, 0, 1560, '#9fb4c4', '#b4c6d0', '#8a9fb0'); g.fillRect(-520, 40, 2160, 1540); g.fillStyle = lg(g, 0, -420, 0, 50, '#6a6e78', '#c0c4c8'); g.fillRect(-520, -420, 2160, 470); box(g, -520, 40, 2160, 20, '#7a8896');
  for (let j = 0; j < 14; j++) for (let i = 0; i < 20; i++) { const x = -490 + i * 112 + (j % 2) * 56, y = 120 + j * 104; if ((i + j) % 3) at(g, x, y, () => path(g, 'M0 -15 l4 11 11 0 -9 7 4 12 -10 -8 -10 8 4 -12 -9 -7 11 0 Z', '#e8d9a077'), i); else path(g, `M${x + 10} ${y - 14} a16 16 0 1 0 6 24 a13 13 0 1 1 -6 -24 Z`, '#e8e4d077'); }
  g.fillStyle = lg(g, 0, 1560, 0, 2500, '#8a6440', '#63452e', '#2c1e1a'); g.fillRect(-520, 1560, 2160, 940); for (let i = -14; i < 26; i++) line(g, [[540 + (i - 6) * 74, 1560], [540 + (i - 6) * 190, 2500]], '#3f2a1f99', 5); box(g, -520, 1534, 2160, 30, '#e4dccd'); el(g, 600, 1800, 520, 130, '#5a3f5c'); el(g, 600, 1800, 480, 116, null, 0, '#c9a56a', 10); el(g, 600, 1800, 400, 92, null, 0, '#8fb0a0', 14); el(g, 600, 1800, 260, 56, '#c9a56a55');
  window_(g, WIN, day); curtain(g, 386, 250, 590, 1, ['#f2efe6', '#cfd2d6', '#8f97a5']); curtain(g, 794, 250, 590, -1, ['#f2efe6', '#cfd2d6', '#8f97a5']); line(g, [[350, 236], [830, 236]], '#5a4030', 10); box(g, 350, 770, 480, 36, lg(g, 0, 770, 0, 806, '#f4eee2', '#a9a09c')); for (const [x, y, s] of [[500, 420, 1], [650, 380, .8], [690, 520, 1.1]]) at(g, x, y, () => { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; line(g, [[0, 0], [Math.cos(a) * 30, Math.sin(a) * 30]], '#f4f8ffcc', 4); line(g, [[Math.cos(a + .25) * 24, Math.sin(a + .25) * 24], [Math.cos(a) * 17, Math.sin(a) * 17], [Math.cos(a - .25) * 24, Math.sin(a - .25) * 24]], '#f4f8ffaa', 3); } }, 0, s);
  // батарея
  for (let i = 0; i < 9; i++) box(g, 420 + i * 38, 860, 30, 240, lg(g, 420 + i * 38, 0, 450 + i * 38, 0, '#e9e4da', '#a9a4a4'), 12);
  bunk(g); cot(g);
  box(g, 672, 1130, 140, 430, lg(g, 672, 0, 812, 0, '#a5723f', '#6b4224'), 6); box(g, 684, 1170, 116, 100, '#8a5a34', 4); el(g, 742, 1220, 8, 8, '#e0c080'); box(g, 660, 1112, 164, 22, '#b9854c', 6); at(g, 702, 1112, () => mug(g, .5));
};
export function bunk(g) { // Аня сверху (жёлтое), Костя снизу (синее)
  const W = ['#c58f52', '#a06c38', '#5f3a20']; for (const [y, c, p] of [[720, ['#f0cf6a', '#d3a63e', '#8f6a22'], '#fff6de'], [1210, ['#6f9fd0', '#3f73ac', '#1f4470'], '#eef3f8']]) { box(g, -330, y + 74, 610, 44, lg(g, 0, y + 74, 0, y + 118, ...W), 6); box(g, -316, y + 20, 582, 60, '#e4ddd4', 14); path(g, `M-300 ${y + 26} C-310 ${y - 34} -200 ${y - 44} -170 ${y - 10} L-160 ${y + 30} Z`, p); path(g, `M-180 ${y + 78} C-190 ${y - 20} -120 ${y - 34} 0 ${y - 22} C120 ${y - 40} 250 ${y - 20} 262 ${y + 78} Z`, lg(g, 0, y - 40, 0, y + 80, ...c)); for (let i = 0; i < 4; i++) path(g, `M${-130 + i * 100} ${y - 20} q24 46 4 94`, null, c[2] + '88', 5); }
  for (const x of [-350, 262]) box(g, x, 560, 34, 1010, lg(g, x, 0, x + 34, 0, ...W), 8); box(g, -330, 640, 610, 26, W[1], 8); for (const x of [150, 236]) box(g, x, 640, 18, 920, W[0], 6); for (let i = 0; i < 6; i++) box(g, 150, 860 + i * 116, 104, 18, W[1], 6);
}
export function cot(g, blanket = 1) { const W = ['#efe6d6', '#cfc2ae', '#8f8274']; box(g, 860, 1270, 560, 70, '#e4ddd4', 16); if (blanket) { path(g, 'M884 1280 C880 1218 980 1210 1010 1250 L1016 1290 Z', '#fdf8ee'); path(g, 'M990 1340 C986 1236 1060 1226 1160 1240 C1260 1222 1390 1236 1410 1340 Z', lg(g, 0, 1230, 0, 1340, '#a9d0ea', '#7aa9cc', '#47708f')); } box(g, 850, 1330, 580, 60, lg(g, 0, 1330, 0, 1390, ...W), 8); for (const x of [840, 1410]) { box(g, x, 1090, 32, 470, lg(g, x, 0, x + 32, 0, ...W), 14); } for (let i = 0; i < 9; i++) box(g, 900 + i * 58, 1390, 12, 110, W[1], 5); box(g, 850, 1496, 580, 18, W[1], 6); }
export function back(g, t, soft = 0, day = 0) { decor(g, 'nursery' + day, BOX, paint(day), soft); snow(g, t, WIN, 40); }
export function things(g, t) { at(g, 540, 716, () => recorder(g, t), 0, .42); at(g, 930, 1606, () => slipper(g, .62), 0, 1, 1); at(g, 1040, 1622, () => slipper(g, .62), .06, 1, 1); }
export function moonlamp(g, t, on = 1) { at(g, NL[0] + 26, NL[1] + 60, () => { box(g, -10, -34, 20, 34, '#efe6dc', 4); path(g, 'M-52 -34 C-50 -92 50 -92 52 -34 Q0 -20 -52 -34 Z', on ? rg(g, 0, -44, 60, '#fff3c8', '#ffcf7a', '#e0903a') : '#8a7a6a'); for (const [x, y] of [[-24, -58], [12, -68], [28, -46]]) el(g, x, y, 7, 6, '#fff8e8'); }); if (on) glow(g, NL[0] + 26, NL[1], 330, '#ffb765', .65 * on); }
export const day = g => light(g, '#7f8796', [{ x: 590, y: 520, r: 900, c: '#a9b8cc' }, { x: 640, y: 1500, r: 800, c: '#6a6660' }]);
export const night = (g, on = 1) => light(g, on ? '#2a3552' : '#1f2c48', [{ x: 590, y: 520, r: 560, c: '#33507a' }, { x: 590, y: 1500, r: 420, c: '#22385a' }, ...(on ? [{ x: 768, y: 1060, r: 640, c: '#e08c44' }, { x: 768, y: 1060, r: 260, c: '#8a5a30' }] : [])]);
