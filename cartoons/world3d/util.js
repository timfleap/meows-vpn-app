// Числа, время и случайность. Всё зависит только от t, поэтому кадры можно рисовать в любом порядке.
import * as THREE from '../soft3d/lib/three.module.min.js';
export { THREE };
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), A = a => a.isVector3 ? a.clone() : V(...a);
export const lerp = (a, b, k) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k;
export const sat = x => Math.min(1, Math.max(0, x)), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const ease = (t, a, b) => { const k = sat((t - a) / (b - a)); return k * k * (3 - 2 * k); };          // плавно 0 → 1
export const out = (t, a, b) => 1 - (1 - sat((t - a) / (b - a))) ** 3, inn = (t, a, b) => sat((t - a) / (b - a)) ** 3;
export const back = (t, a, b) => { const k = sat((t - a) / (b - a)) - 1; return 1 + 2.7 * k ** 3 + 1.7 * k * k; }; // с перелётом
export const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const wob = (t, s = 0) => Math.sin(t * 1.3 + s) * .5 + Math.sin(t * 2.17 + s * 2.3) * .3 + Math.sin(t * 3.71 + s * 1.1) * .2;
// три вспышки фонарика с началом в t0: яркость 0…1
export const flash3 = (t, t0, { on = .2, step = .42 } = {}) => { let b = 0; for (let i = 0; i < 3; i++) { const d = t - t0 - i * step; if (d > 0 && d < on + .14) b = Math.max(b, sat(d / .03) * sat((on + .14 - d) / .14)); } return b; };
export const rng = seed => { let s = seed * 7919 + 13; return () => { s = (s * 16807 + 7) % 2147483647; return s / 2147483647; }; };
