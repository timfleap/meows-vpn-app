// Движение: пружины, «на двойках», камера с глубиной и живой рукой, тряска.
import { H, TAU, W, clamp, lerp } from './pen.js';
export const twos = (t, fps = 12) => Math.floor(t * fps + 1e-6) / fps; // персонажи рисуются 12 раз в секунду, камера — каждый кадр
export const ease = (t, a = 0, b = 1) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
export const out = (t, a = 0, b = 1) => 1 - (1 - clamp((t - a) / (b - a))) ** 3, inn = (t, a = 0, b = 1) => clamp((t - a) / (b - a)) ** 3;
export const SPRING = { pop: [150, 9, 1], snap: [220, 20, 1], heavy: [80, 15, 2], slow: [30, 18, 3], rubber: [120, 5, .8] }; // жёсткость, затухание, масса
export function spring(t, [k, c, m] = SPRING.pop) { if (t <= 0) return 0; const w = Math.sqrt(k / m), z = c / (2 * Math.sqrt(k * m)); if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t); const d = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + z * w / d * Math.sin(d * t)); }
export const drift = (t, s = 0) => Math.sin(t * 1.1 + s) * .6 + Math.sin(t * 2.3 + s * 2.7) * .3 + Math.sin(t * 4.9 + s * 5) * .1; // дрожь руки оператора
export const hit = (t, amp = 30, d = .45) => t < 0 || t > d ? [0, 0] : [Math.sin(t * 95) * amp * (1 - t / d) ** 2, Math.cos(t * 71) * amp * (1 - t / d) ** 2];
// Камера: x, y — сдвиг, z — наезд, r — крен, hand — дрожь. depth(k, fn): k = 0 небо, 1 герой, 1.6 передний план
export function camera(g, t, { x = 0, y = 0, z = 1, r = 0, hand = 6, cx = W / 2, cy = 900, shake = [0, 0] } = {}) { const X = x + drift(t, 1) * hand + shake[0], Y = y + drift(t, 4) * hand + shake[1], R = r + drift(t, 8) * hand * .0009; return (k, fn) => { g.save(); g.translate(cx, cy); g.rotate(R * Math.min(1, k + .3)); const q = 1 + (z - 1) * k; g.scale(q, q); g.translate(-cx - X * k, -cy - Y * k); fn(g); g.restore(); }; }
export const keys = (t, ...K) => { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; const a = K[i], b = K[Math.min(i + 1, K.length - 1)]; if (a === b) return a[1]; return lerp(a[1], b[1], ease(t, a[0], b[0])); }; // ключи [время, значение]
export const talk = (t, words, seed = 0) => { const w = words.findLast(q => t >= q[0]); if (!w || t > w[1]) return 0; const u = t - w[0]; return .25 + .75 * Math.abs(Math.sin(u * 13 + seed)) * clamp((w[1] - t) * 12); }; // рот по словам [начало, конец]
export const blink = (t, ...at) => at.some(q => t >= q && t < q + .13); export { TAU, H };
