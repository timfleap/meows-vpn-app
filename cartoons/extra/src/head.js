// Голова целиком. Порядок: hairBack -> тело -> head.
import { at, clamp } from '../../04-zero-gravity/src/kit.js';
import { CAST } from './cast.js';
import { face, geo } from './face.js';
import * as hair from './hair.js';
export const hairBack = (g, id, s = {}, t = 0) => hair.back(g, CAST[id], geo(CAST[id], s), t);
export function head(g, id, s = {}, t = 0) { const c = CAST[id], G = face(g, c, s); hair.extras(g, c, G); hair.front(g, c, G, t); return G; }
// Естественное моргание: промежутки 2–5 с, у каждого свой seed. Возвращает 0..1 открытости.
export function lids(t, seed = 1) { let a = -(seed * 1.37 % 2.6), n = 0; while (a < t + 1) { const gap = 2 + ((Math.sin(seed * 12.9 + n * 78.2) * 43758.5 % 1 + 1) % 1) * 3; a += gap; n++; const u = t - a; if (u > -.01 && u < .2) return clamp(Math.abs(u - .09) / .09); } return 1; }
export const breathe = (t, seed = 0, period = 3.4) => Math.sin((t + seed) * 6.283 / period);
