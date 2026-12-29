// Новые лица серий 2–5: Селин (мать Лейлы), дети, Мурат, молодая Нермин, вдова-Нермин, полицейский, гости.
import { at, box, el, glow, lg, line, path, rng } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN, TONE, head } from '../../warm/src/head.js';
import { clipTo, suit, tube } from '../../warm/src/body.js';
import { peaked, stache } from '../../warm/src/extras.js';
import { BK, FA, HR, T0, TAN, backHair, collar, curls, emir, gown, lashes, leyla } from '../../29-veil/src/people.js';
import { gem, laced, veil, veilBack } from '../../29-veil/src/fabric.js';
import { OLD, ayshe, aunt, maid, nermin, uncle } from '../../30-veil-1/src/cast.js';
export const GREEN = ['#b8f0a0', '#3f9a5a', '#123a24'], SF = { ...FA, hi: '#fbe0c4', base: '#ecbd9a', mid: '#c98f78', dark: '#8a525a', blush: '#d8646a' }, SH = ['#a89488', '#75605a', '#4a3c3c', '#372d2e', '#f0e6de'];
const B = 'M-60 206 C-150 246 -230 262 -272 350 C-300 450 -290 700 -310 1000 L310 1000 C290 700 300 450 272 350 C230 262 150 246 70 206 Z';
const dyed = (c, fn) => { const o = [...HR]; HR.splice(0, 5, ...c); fn(); HR.splice(0, 5, ...o); }; // волосы из people.js в другом цвете
const flowers = g => { for (let i = -5; i < 6; i++) { const x = i * 24, y = -238 + i * i * 3.4; for (let k = 0; k < 5; k++) el(g, x + Math.cos(k * 1.257 + i) * 10, y + Math.sin(k * 1.257 + i) * 10, 8, 8, i % 2 ? '#e8d0a8' : '#d8b0a0', 0, '#7a5a50', 2); el(g, x, y, 5, 5, '#b8803a'); } }; // засохший венок
export function selin(g, { T = 0, veilK = 0, back = true, ...o } = {}) { // лицо Лейлы через 25 лет, платье пожелтело
  dyed(SH, () => { if (back) veilBack(g); backHair(g); gown(g); g.save(); g.globalCompositeOperation = 'multiply'; path(g, T0, '#f0cf98'); g.restore(); collar(g); at(g, 0, 0, () => head(g, { L: SF, kind: 'part', tone: SH, brow: '#5a4640', fem: 1, dir: 1, age: .7, tired: 1, iris: GREEN, over: q => { lashes(q); curls(q); flowers(q); }, ...o }), 0, .93, 1); });
  if (veilK > .01) { veil(g, veilK, T); g.save(); g.globalAlpha *= .3 * veilK; el(g, 0, 40, 176, 262, '#f0d8a8'); g.restore(); }
}
const braid = (g, s) => { for (let i = 0; i < 7; i++) el(g, s * (138 + i * 5), 110 + i * 42, 25 - i, 28, lg(g, s * 110, 0, s * 170, 0, HR[0], HR[1], HR[2]), s * .35 * (i % 2 ? 1 : -1), INK, 4.5); el(g, s * 172, 404, 15, 24, HR[1], 0, INK, 4); }, bow = (g, x, y, c, s = 1) => at(g, x, y, () => { for (const k of [-1, 1]) path(g, `M0 0 C${k * 16} -34 ${k * 60} -36 ${k * 58} 0 C${k * 60} 34 ${k * 16} 30 0 0 Z`, c, INK, 5); el(g, 0, 0, 12, 13, c, 0, INK, 4); }, 0, s);
export function girl(g, age, { body = true, ...o } = {}) { // Лейла в год, пять, десять и двадцать лет
  const H0 = { L: FA, tone: HR, brow: '#3a2420', fem: 1, dir: 1, iris: GREEN, smile: .35, ...o };
  if (body) { const c = { 1: ['#ffffff', '#f0e4e8', '#c8b4c4'], 5: ['#f0606a', '#c03348', '#7a1a30'], 10: ['#5a8ad0', '#33589c', '#1c3262'], 20: ['#a8c898', '#6f9a70', '#3d5e4a'] }[age] ?? ['#a8c898', '#6f9a70', '#3d5e4a'], w = age < 6 ? .86 : 1; if (age > 14) backHair(g); at(g, 0, 0, () => { path(g, B, lg(g, -260, 220, 260, 760, ...c), INK, 7); path(g, 'M-84 214 C-140 260 -120 316 -34 306 L4 262 L44 306 C130 316 150 260 92 214 C50 252 -40 252 -84 214 Z', '#fffaf2', INK, 6); }, 0, w, 1); }
  if (age < 3) return baby(g);
  if (age === 10) { braid(g, -1); braid(g, 1); }
  at(g, 0, 0, () => head(g, { ...H0, kind: age < 3 ? 'short' : age < 8 ? 'bob' : 'part', over: q => { lashes(q); if (age > 14) curls(q); if (age === 10) for (const s of [-1, 1]) bow(q, s * 142 + 6, 96, '#d8344a', .7); if (age === 5) { bow(q, 118, -220, '#ffd24a', 1); } } }), 0, age < 14 ? 1.06 : 1, age < 3 ? .86 : age < 8 ? .9 : age < 14 ? .95 : 1);
}
function baby(g) { // год: круглые щёки, чепчик с рюшами, большие зелёные глаза
  path(g, 'M-190 -40 C-200 -260 -90 -330 0 -330 C90 -330 200 -260 190 -40 C190 90 110 190 0 196 C-110 190 -190 90 -190 -40 Z', lg(g, -180, -320, 180, 180, '#ffffff', '#f4e0e8', '#c8a8bc'), INK, 7); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; el(g, Math.cos(a) * 160, -40 + Math.sin(a) * 178, 26, 26, '#fff', 0, '#c8a8bc', 4); }
  el(g, 0, -20, 146, 156, lg(g, -130, -160, 130, 130, '#ffeedd', '#f8d0b4', '#e0a68c'), 0, INK, 6); path(g, 'M0 -172 C-30 -150 -20 -120 6 -122 C22 -124 20 -142 8 -140', null, '#5a3a2a', 11);
  for (const s of [-1, 1]) { el(g, s * 60, -20, 36, 42, '#fff', 0, INK, 5.5); el(g, s * 60 + 5, -16, 25, 29, lg(g, 0, -44, 0, 14, '#3f9a5a', '#8ad87a'), 0, '#123a24', 3); el(g, s * 60 + 6, -16, 12, 14, '#140c12'); el(g, s * 60 - 3, -28, 9, 10, '#fff'); path(g, `M${s * 60 - 34} -84 q34 -18 68 0`, null, '#6b4632', 7); el(g, s * 96, 44, 32, 22, '#e8787866'); }
  path(g, 'M-10 34 Q0 44 12 34', null, '#a8604c', 6); path(g, 'M-40 66 Q0 112 42 64 Q0 80 -40 66 Z', '#8a2438', INK, 5); box(g, -9, 70, 19, 14, '#fff', 4, INK, 2);
}
const KID = { ...SKIN.warm, hi: '#ffe8d4', base: '#f4cdb0', mid: '#dba488' };
export function boy(g, { shirt = ['#ffd25a', '#e8982e', '#a85a22'], hair = TONE.brown, kind = 'short', body = true, L = KID, iris = ['#b8d8f0', '#4a7ab0', '#1c3052'], ...o } = {}) { if (body) at(g, 0, 0, () => { path(g, B, lg(g, -260, 220, 260, 760, ...shirt), INK, 7); path(g, 'M-62 206 C-44 262 50 262 72 206 L64 196 L-56 196 Z', L.mid, INK, 5); }, 0, .84, 1); at(g, 0, 0, () => head(g, { L, kind, tone: hair, dir: 1, iris, ...o }), 0, 1.05, .93); }
export const murat = (g, o = {}) => boy(g, { iris: GREEN, smile: .9, ...o });
export const boyEmir = (g, o = {}) => boy(g, { L: TAN, hair: BK, kind: 'slick', shirt: ['#5a6078', '#33384a', '#1a1d28'], iris: ['#d8a868', '#6e4320', '#24130a'], ...o });
const TONES = [KID, TAN, { ...KID, hi: '#e8b88a', base: '#c88e62', mid: '#a06a4a' }, FA], HAIRS = [TONE.brown, BK, TONE.red, HR, TONE.black], SH2 = [['#ff8a6a', '#d8503a', '#8a2a24'], ['#7ac8f0', '#3a88c0', '#1c4a78'], ['#a8e08a', '#5aa858', '#2c6038'], ['#ffd25a', '#e8982e', '#a85a22'], ['#c8a0f0', '#8a5ac0', '#4a2c78'], ['#ff9ac0', '#d8508a', '#8a2a5a']];
export function kid(g, i, o = {}) { const r = rng(i * 7 + 3), f = i % 2, c = { shirt: SH2[i % 6], hair: HAIRS[r() * 5 | 0], L: TONES[r() * 4 | 0], kind: f ? (i % 4 === 1 ? 'bob' : 'part') : ['short', 'crop', 'messy'][i % 3], fem: f, smile: .8, ...o }; boy(g, { ...c, over: f ? q => { lashes(q); bow(q, 118, -214, SH2[(i + 2) % 6][1], .9); } : undefined }); }
export function maidNermin(g, { body = true, ...o } = {}) { // Нермин 25 лет назад: служанка в сером, чёрные волосы
  if (body) { path(g, B, lg(g, -280, 220, 280, 760, '#8a8a98', '#5a5868', '#35323f'), INK, 7); const A = 'M-130 400 L-100 250 L-60 250 L-40 380 H50 L70 250 L110 250 L140 400 C170 600 180 800 190 1000 H-180 C-170 800 -160 600 -130 400 Z'; path(g, A, lg(g, -180, 300, 190, 900, '#ffffff', '#dcd8e2', '#a09ab0'), INK, 6); }
  nermin(g, { body: false, L: { ...FA, base: '#e8b894', mid: '#c48c72' }, tone: ['#4a4450', '#2c2833', '#1a171f', '#121017', '#7a7486'], age: 0, brow: '#1a171f', ...o });
}
export function widow(g, { gemOn = 1, ...o } = {}) { // Нермин в трауре: чёрное кружево и чужой изумруд
  const K = 'M-20 -336 C-200 -330 -224 -120 -236 80 C-262 260 -330 420 -372 660 H400 C350 420 280 260 250 80 C240 -120 190 -336 -20 -336 Z'; laced(g, K, '#0c0a14ee', .3, .9); path(g, K, null, INK, 6); path(g, B, lg(g, -280, 220, 280, 760, '#4a4558', '#25212e', '#100d18'), INK, 7); laced(g, B, '#0c0a1444', .22, .8);
  nermin(g, { body: false, ...o }); const S = 'M-150 -10 C-176 -190 -110 -330 14 -338 C150 -330 206 -190 184 0 C214 170 270 330 330 520 C262 420 210 330 176 210 C190 60 182 -110 110 -190 C40 -240 -60 -238 -112 -170 C-150 -110 -140 -50 -150 -10 Z'; laced(g, S, '#14101ed8', .42, .8); path(g, S, null, INK, 5);
  if (gemOn) { for (const s of [-1, 1]) line(g, [[s * 92, 250], [s * 60, 340], [2, 386]], '#e8d8a8', 5); gem(g, 2, 408, 1.25); }
}
export function officer(g, o = {}) { suit(g); for (const s of [-1, 1]) { path(g, `M${s * 150} 252 L${s * 290} 312 L${s * 276} 356 L${s * 140} 292 Z`, '#1c2a52', INK, 5.5); line(g, [[s * 156, 270], [s * 278, 328]], '#ffd24a', 6); } at(g, -120, 470, () => { for (let i = 0; i < 8; i++) at(g, 0, 0, () => path(g, 'M0 -34 L9 -10 L-9 -10 Z', '#ffd24a', INK, 3), i * .785); el(g, 0, 0, 17, 17, '#ffe08a', 0, INK, 4); }); head(g, { L: { ...OLD, base: '#d8a07a', mid: '#b07a60' }, kind: 'crop', tone: TONE.black, over: q => { stache(['#4a4448', '#2c262e', '#1a161e', '#120e16', '#8a828a'])(q); peaked({ crown: ['#3a4a7a', '#22305a', '#141c38'], band: '#0c1226' })(q); }, ...o }); }
export { BK, FA, HR, OLD, TAN, ayshe, aunt, emir, leyla, maid, nermin, uncle, tube };
