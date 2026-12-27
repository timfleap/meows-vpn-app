// Герои: Коля (цензор), Граф, Вера, начальник, охранник, гостья. Головы и одежда — из ../warm/src.
import { at, box, el, lg, line, path } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN, TONE, head } from '../../warm/src/head.js';
import { back, beard, glasses, peaked, stache } from '../../warm/src/extras.js';
import { CLOTH, robe, sweater, uniform } from '../../warm/src/wear.js';
export const S = [SKIN.warm.hi, SKIN.warm.base, SKIN.warm.mid, SKIN.warm.dark], OL = CLOTH.olive, BL = CLOTH.black, MU = CLOTH.mustard;
export const PALE = { hi: '#f4dcc4', base: '#dcb898', mid: '#b89480', dark: '#7c5a5c', blush: '#b86a62', line: '#96685e' }, FAIR = { ...SKIN.warm, hi: '#ffe4c6', base: '#f8cba4', mid: '#e2a684' };
const all = (...f) => g => f.forEach(q => q(g));
export const kolya = (g, o = {}) => { if (o.body !== false) uniform(g); head(g, { kind: 'short', tone: TONE.grey, brow: '#5a5252', age: 1, tired: 1, stubble: .5, sad: .3, iris: ['#c8a878', '#8a6238', '#3a2418'], over: all(stache(TONE.grey), glasses()), ...o }); };
export const graf = (g, o = {}) => { if (o.body !== false) robe(g, 'ОРЛОВ'); head(g, { L: PALE, kind: 'crop', tone: TONE.white, brow: '#a8a6a4', age: 1, tired: 1, mid: beard(TONE.white), iris: ['#dff2ff', '#7fb4d8', '#2c4a66'], ...o }); };
export const vera = (g, o = {}) => { if (o.body !== false) sweater(g, MU); head(g, { L: FAIR, kind: 'bob', tone: TONE.red, brow: '#6b3424', fem: 1, under: back(TONE.red), iris: ['#a8d890', '#4f8a4a', '#1f3a22'], ...o }); };
export const boss = (g, o = {}) => { uniform(g, { vest: 0 }); at(g, 0, 0, () => head(g, { kind: 'short', tone: TONE.brown, age: 1, smile: .6, over: all(stache(TONE.brown), peaked()), ...o }), 0, 1.12, 1); };
export const guard = (g, o = {}) => { uniform(g, { vest: 0 }); head(g, { kind: 'crop', tone: TONE.brown, over: peaked(), ...o }); };
export const lad = (g, o = {}) => head(g, { kind: 'crop', tone: TONE.brown, smile: 1, iris: ['#a8d0f0', '#4a80b8', '#1c3050'], ...o }); // чужой парень с фото
export function guest(g) { // гостья со спины: пуховый платок, пальто. Лица не видно
  path(g, 'M-90 190 C-190 250 -300 280 -340 400 C-370 560 -360 760 -366 1100 L366 1100 C360 760 370 560 340 400 C300 280 190 250 90 190 Z', lg(g, -340, 200, 340, 800, ...CLOTH.coat), INK, 7); for (const s of [-1, 1]) path(g, `M${s * 110} 330 C${s * 130} 560 ${s * 120} 800 ${s * 140} 1100`, null, '#26223388', 7);
  const D = 'M-166 40 C-196 -120 -160 -290 0 -298 C160 -290 196 -120 166 40 C190 160 230 220 262 330 C140 430 -140 430 -262 330 C-230 220 -190 160 -166 40 Z'; path(g, D, lg(g, -180, -280, 200, 320, '#e8e0dc', '#bdb2b6', '#857a88'), INK, 7); g.save(); g.clip(new Path2D(D)); for (let i = -7; i < 8; i++) { path(g, `M${i * 40} -320 C${i * 34} -100 ${i * 30} 100 ${i * 46} 440`, null, '#6a607044', 5); path(g, `M-300 ${i * 50 + 60} Q0 ${i * 50 + 110} 300 ${i * 50 + 60}`, null, '#ffffff33', 5); } g.restore(); for (let i = -8; i < 9; i++) line(g, [[i * 31, 392 - Math.abs(i) * 7], [i * 32, 428 - Math.abs(i) * 7]], '#bdb2b6', 6);
}
export function handset(g) { // телефонная трубка вдоль щеки; начало — середина ручки
  path(g, 'M-26 -150 C-58 -146 -66 -100 -40 -86 L-14 -78 C6 -40 6 40 -14 78 L-40 86 C-66 100 -58 146 -26 150 C40 140 70 60 70 0 C70 -60 40 -140 -26 -150 Z', lg(g, -50, -140, 70, 140, '#5a4a52', '#2e242c', '#17121a'), INK, 6.5); path(g, 'M36 -84 C56 -40 56 20 44 60', null, '#ffffff44', 7);
}
export function legs(g, step, c = BL) { for (const s of [-1, 1]) { const k = Math.sin(step + (s > 0 ? Math.PI : 0)), y = 1560 - Math.max(0, k) * 110; path(g, `M${s * 20} 900 L${s * 250} 900 L${s * 200} ${y} L${s * 56} ${y} Z`, lg(g, -220, 900, 220, 1500, c[1], c[2], c[3]), INK, 7); path(g, `M${s * 40} ${y - 10} H${s * 214} C${s * 236} ${y + 60} ${s * 220} ${y + 86} ${s * 190} ${y + 88} H${s * 62} C${s * 36} ${y + 80} ${s * 34} ${y + 30} ${s * 40} ${y - 10} Z`, '#1a161e', INK, 6); } }
