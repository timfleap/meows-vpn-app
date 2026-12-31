// Проба камеры «Долга»: 8,8 с, звук серии 1 с 14,667 по 23,467.
import { finish } from '../../06-last-call/src/atmo.js';
import subs from '../../33-unsinkable/src/subs.js';
import D from '../../38-debt-1/out/timing.js';
import { W, H, clamp, ease, lerp, out, place, smear } from './cam.js';
import { SHUT, actor } from './actor.js';
import { setShut, volumeFull } from './volume.js';
import { crowd, gates, grade, snow, yard } from './world.js';
await Promise.all(['900 40px MB', '800 40px MB'].map(f => document.fonts.load(f, 'Привет 19')));
setShut(SHUT);
const OFF = 14.667, g = document.getElementById('c').getContext('2d', { willReadFrequently: true }), sub = subs(g, D.lines);
const shake = (T, a) => [Math.sin(T * 7.3) * a + Math.sin(T * 12.1) * a * .5, Math.sin(T * 8.9 + 1) * a + Math.cos(T * 13.7) * a * .5];
const cam = (T, o, a = 4) => { const [x, y] = shake(T, a); return { roll: 0, ...o, x: o.x + x, y: o.y + y }; };
// 1. за спиной -> облёт вокруг объёмной головы -> взгляд идёт за лучом
function orbit(g, T) { const k = ease(T, .85, 1.75), pan = k * 3600, b = clamp((T - 1.55) / 1.0), yaw = Math.PI * (1 - k) - .42 * ease(T, 1.6, 2.6), c = cam(T, { x: 540 + lerp(-150, 0, ease(T, 0, 1.2)), y: lerp(1010, 790, ease(T, 0, 1.5)), z: lerp(-.32, .2, out(T, 0, 2.6)), roll: lerp(-.03, 0, k) + Math.sin(k * Math.PI) * .05, focus: lerp(2.5, 1, ease(T, .4, .85)) });
  if (k < .5) { const q = { ...c, x: c.x + pan }; yard(g, q, T, 0, Math.PI / 2 + Math.sin(T * 1.7) * .5); crowd(g, q, T, 'back'); } else { const q = { ...c, x: c.x - 3600 + pan + 260 * ease(T, 1.6, 2.6) }; gates(g, q); crowd(g, q, T, 'front'); }
  const lx = lerp(-1.6, 1.6, b), on = T > 1.5 ? Math.sin(b * Math.PI) : 0; snow(g, c, T); place(g, c, 540, 1690, 1, g => volumeFull(g, T, { yaw, hy: T > 1.5 ? lerp(-.3, .55, ease(T, 1.75, 2.5)) * ease(T, 1.5, 1.75) : 0, s: 1.18, blink: T > 2.02 && T < 2.12, key: [lerp(-.6, lx, on), .45, .6], kc: on > .05 ? '#fff0cc' : '#dfe8ff', ka: .62 + on * .5 })); snow(g, c, T, 1); grade(g, { dark: .7 }); }
// 2. крупно: камера обходит лицо, сбоку вспыхивает красный
function rack(g, T, t) { const red = t > .95, r = clamp((t - .95) / .12), k = ease(t, 0, 1.5), c = cam(T, { x: 540 + lerp(-40, 40, k), y: lerp(700, 660, k), z: lerp(.38, .5, k), roll: lerp(.03, -.03, k), focus: 1 }), q = { ...c, x: c.x + lerp(-420, 420, k) }; gates(g, q); crowd(g, q, T, 'front'); snow(g, c, T); place(g, c, 540, 1690, 1, g => volumeFull(g, T, { yaw: lerp(.62, -.45, k), hy: red ? -.12 * r : 0, s: 1.18, face: red && t > 1.1 ? 'fear' : '', blink: t > .5 && t < .6, key: red ? [1.0, .25, .35] : [-.7, .6, .5], kc: red ? '#ff5a3c' : '#dfe8ff', ka: red ? 1 : .8, rim: red ? '#ff4a2c' : '#ff9a50' })); snow(g, c, T, 1); grade(g, { dark: .75 }); }
// 3. красный луч идёт по рядам, люди падают; камера отъезжает назад за спину
function drop(g, T, t) { const c = cam(T, { x: 540 + Math.sin(t * 1.5) * 60, y: lerp(700, 620, out(t, 0, 1.6)), z: lerp(.5, .0, out(t, 0, 1.6)), roll: lerp(-.045, .01, out(t, 0, 1.6)), focus: 1.6 }, 9), a = Math.PI / 2 + lerp(.62, -.62, clamp(t / 1.35)); yard(g, c, T, 1, a); crowd(g, c, T, 'back', p => p.i % 5 !== 2 ? clamp((t - .12 - (p.x + 800) / 2700 * .75 - p.r * .15) / .42) : 0, 1); snow(g, c, T); place(g, c, 540, 1800, .92, g => actor(g, T, { view: 'back', s: .95 }), { blur: .4 }); snow(g, c, T, 1); grade(g, { red: 1 }); }
// 4. рывок в испуганное лицо
function face(g, T, t) { const c = cam(T, { x: 540, y: lerp(900, 700, out(t, 0, .22)), z: lerp(-.1, .47, out(t, 0, .22)) + t * .05, roll: lerp(.08, .02, out(t, 0, .25)), focus: 1 }, 6); gates(g, c); snow(g, c, T); place(g, c, 540, 1690, 1, g => volumeFull(g, T, { face: 'fear', s: 1.18, yaw: lerp(.55, -.12, out(t, 0, .5)), tilt: Math.sin(T * 38) * .006, key: [Math.sin(t * 9) * 1.2, .3, .5], kc: '#ff7050', ka: .95 })); snow(g, c, T, 1); grade(g, { red: Math.sin(t * 9) > 0, dark: .95 }); }
function title(g, T, t) { g.fillStyle = '#05060c'; g.fillRect(0, 0, W, H); const c = { x: 540, y: 900, z: t * .05, roll: 0, focus: 1 }, on = t > .1 && (t > .45 || Math.sin(t * 90) > 0); snow(g, c, T); if (on) place(g, c, 540, 850, 1, g => { g.font = '900 290px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#ff3a1c'; g.shadowBlur = 70; g.fillStyle = '#ff4a2c'; g.fillText('ДОЛГ', 0, 0); g.shadowBlur = 0; g.font = '900 70px MB'; g.fillStyle = '#d8dcec'; g.globalAlpha = clamp((t - .8) / .4); g.fillText('ТИШЕ ЕДЕШЬ', 0, 250); }); snow(g, c, T, 1); }
const CUT = [[0, orbit], [2.6, rack], [4.1, drop], [5.72, face], [6.32, title]], FAST = [[.95, 1.7], [4.1, 4.35], [5.72, 5.95]];
window.seek = T => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.fillStyle = '#05060e'; g.fillRect(0, 0, W, H); const [s, f] = CUT.findLast(c => T >= c[0] - 1e-6), n = FAST.some(([a, b]) => T >= a && T < b) ? (T < 2 ? 6 : 5) : 1; g.save(); smear(g, n, (g, d) => { const q = Math.max(s, T + d * .9); f(g, q, q - s); }); g.restore(); finish(g, Math.round(T * 30), .2, .1); if (T < 6.3) sub(T + OFF, 1420); };
seek(0); window.ready = true;
