// Общее: камера, свет сцены, мягкий передний план, моргание.
import { H, W, at, clamp, ease, el, glow, lerp, lg, line, out } from '../../04-zero-gravity/src/kit.js';
import { rim, warm } from '../../warm/src/light.js';
import { fore } from '../../23-censor-2/src/base.js';
export * from '../../04-zero-gravity/src/kit.js';
export { back, bokeh, flare, rim, warm } from '../../warm/src/light.js';
export { dark, fore } from '../../23-censor-2/src/base.js';
export { arm, cap as limb, clipTo, fist, grip, palm, tube } from '../../warm/src/body.js';
export const FULL = [-200, -200, W + 400, H + 400];
export const push = (g, e, x = 540, y = 860) => { g.translate(x, y); g.scale(e, e); g.translate(-x, -y); };
export const jolt = (t, a = 16, d = .35) => t > 0 && t < d ? Math.sin(t * 85) * a * (1 - t / d) : 0;
export const red = (g, a = .22, x = 60, y = 1000) => glow(g, x, y, 950, '#ff3a3a', a);
export const blink = (T, s = 0) => (T * 1.0 + s * 1.7) % 3.3 < .11;
export const breath = (T, s = 0) => Math.sin(T * 1.9 + s) * 5;
export const NIGHT = { x: 860, y: 170, amb: '#8a7aa4' }, TENSE = { x: 860, y: 200, amb: '#5c5a94', a: .7 };
export function scene(g, T, t, bg, fn, { z = .04, z0 = 1.02, cx = 540, cy = 860, dx = 0, light = NIGHT, rm, post } = {}) { // задник -> герои с кантом -> передний план
  g.save(); g.translate(Math.sin(T * .7) * 6 + dx * t, Math.cos(T * .9) * 4); push(g, z0 + t * z, cx, cy); bg(g, T); if (light) warm(g, T, light); rim(g, fn, rm); post?.(g); g.restore();
}
export const one = (g, T, t, bg, who, { x = 540, y = 880, s = 1.9, r = 0, seed = 0, ...o } = {}) => scene(g, T, t, bg, q => at(q, x, y + breath(T, seed), () => who(q), r + Math.sin(T * .8 + seed) * .008, s), o);
export { rim as lit0 };
