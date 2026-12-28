// Общее для планов серии 3: комната Тамары, крупные лица, кабинет начальника. Остальное — из серии 2.
import { H, W, at, clamp, ease, glow, lerp } from '../../04-zero-gravity/src/kit.js';
import { rim, warm } from '../../warm/src/light.js';
import { SKIN } from '../../warm/src/head.js';
import { push, top, covered, fore, dark } from '../../23-censor-2/src/base.js';
import { parlor, shade0 } from './tamara.js';
import { room } from './chief.js';
export const FA = { ...SKIN.warm, base: '#f8cba4', hi: '#ffe4c6', mid: '#e2a684' }, OLD = { ...SKIN.warm, hi: '#fbdcbc', base: '#e8b894', mid: '#c8957c', dark: '#8a5c60' }; // руки Веры и Тамары
export const inside = (g, T, blur = 8, o = {}) => { parlor(g, blur); shade0(g, 800, 0); warm(g, T, { x: 800, y: 210, amb: '#8f80a4', ...o }); };
export const face = (g, T, t, fn, { x = 540, y = 870, s = 1.9, z = .04, blur = 15, r = 0, amb, bg = inside, rm } = {}) => { g.save(); push(g, 1 + t * z, 540, 860); bg(g, T, blur, amb ? { amb } : {}); rim(g, q => at(q, x, y, () => fn(q), r, s), rm); g.restore(); };
export const office2 = (day = 1) => (g, T, blur = 9, o = {}) => { room(g, blur, day); warm(g, T, day ? { x: 860, y: 300, amb: '#a090ac', c: '#ffe8c8', ...o } : { x: 180, y: 900, amb: '#6a5a94', ...o }); };
export const jolt = (t, a = 16, d = .35) => t > 0 && t < d ? Math.sin(t * 85) * a * (1 - t / d) : 0;
export const red = (g, a = .22, x = 60, y = 1000) => glow(g, x, y, 950, '#ff3a3a', a);
export { H, W, clamp, ease, lerp, push, top, covered, fore, dark, warm, rim, at, glow };
