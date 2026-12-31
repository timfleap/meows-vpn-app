// Проба камеры «Долга»: 8,8 с, звук серии 1 с 14,667 по 23,467.
import { finish } from '../../06-last-call/src/atmo.js';
import subs from '../../33-unsinkable/src/subs.js';
import D from '../../38-debt-1/out/timing.js';
import { W, H, clamp, ease, lerp, out, place, smear } from './cam.js';
import { actor } from './actor.js';
import { crowd, gates, grade, snow, yard } from './world.js';
await Promise.all(['900 40px MB', '800 40px MB'].map(f => document.fonts.load(f, 'Привет 19')));
const OFF = 14.667, g = document.getElementById('c').getContext('2d', { willReadFrequently: true }), sub = subs(g, D.lines);
const shake = (T, a) => [Math.sin(T * 7.3) * a + Math.sin(T * 12.1) * a * .5, Math.sin(T * 8.9 + 1) * a + Math.cos(T * 13.7) * a * .5];
const cam = (T, o, a = 4) => { const [x, y] = shake(T, a); return { roll: 0, ...o, x: o.x + x, y: o.y + y }; };
// 1. за спиной -> облёт -> лицо: фон при повороте пролетает мимо
function orbit(g, T) { const k = ease(T, 1.0, 1.62), pan = k * 3600, c = cam(T, { x: 540 + lerp(-150, 0, ease(T, 0, 1.2)), y: lerp(1010, 830, ease(T, 0, 1.3)), z: lerp(-.32, .1, out(T, 0, 2.6)), roll: lerp(-.03, 0, k) + Math.sin(k * Math.PI) * .05, focus: lerp(2.5, 1, ease(T, .55, 1)) });
  if (k < .5) { const q = { ...c, x: c.x + pan }; yard(g, q, T, 0, Math.PI / 2 + Math.sin(T * 1.7) * .5); crowd(g, q, T, 'back'); } else { const q = { ...c, x: c.x - 3600 + pan }; gates(g, q); crowd(g, q, T, 'front'); }
  snow(g, c, T); place(g, c, 540 + Math.sin(k * Math.PI) * 90, 1690, 1, g => actor(g, T, { turn: k, s: 1.18, blink: T > 2.12 && T < 2.24 })); snow(g, c, T, 1); grade(g);
  const b = (T - 1.7) / .8; if (b > 0 && b < 1) { const x = lerp(-500, 1580, b), q = g.createLinearGradient(x - 430, 0, x + 430, 0); q.addColorStop(0, '#fff0c000'); q.addColorStop(.5, '#fff0c066'); q.addColorStop(1, '#fff0c000'); g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = q; g.fillRect(0, 0, W, H); g.restore(); } }
// 2. профиль у самой камеры, фокус уходит с лица на башню, она краснеет
function rack(g, T, t) { const k = ease(t, .55, .95), red = t > .95, c = cam(T, { x: lerp(480, 620, t / 1.5), y: 860, z: lerp(.0, .12, t / 1.5), roll: lerp(.015, -.02, t / 1.5), focus: lerp(.95, 2.5, k) }); yard(g, c, T, red, Math.PI / 2 + (red ? Math.sin(t * 5) * .5 : .3)); crowd(g, c, T, 'back'); snow(g, c, T); place(g, c, 265, 1720, .95, g => actor(g, T, { view: 'side', s: 1.3 })); snow(g, c, T, 1); grade(g, { red }); }
// 3. красный луч идёт по рядам, люди падают; камера отъезжает назад за спину
function drop(g, T, t) { const c = cam(T, { x: 540 + Math.sin(t * 1.5) * 60, y: lerp(700, 620, out(t, 0, 1.6)), z: lerp(.5, .0, out(t, 0, 1.6)), roll: lerp(-.045, .01, out(t, 0, 1.6)), focus: 1.6 }, 9), a = Math.PI / 2 + lerp(.62, -.62, clamp(t / 1.35)); yard(g, c, T, 1, a); crowd(g, c, T, 'back', p => p.i % 5 !== 2 ? clamp((t - .12 - (p.x + 800) / 2700 * .75 - p.r * .15) / .42) : 0, 1); snow(g, c, T); place(g, c, 540, 1800, .92, g => actor(g, T, { view: 'back', s: .95 }), { blur: .4 }); snow(g, c, T, 1); grade(g, { red: 1 }); }
// 4. рывок в испуганное лицо
function face(g, T, t) { const c = cam(T, { x: 540, y: lerp(900, 700, out(t, 0, .22)), z: lerp(-.1, .47, out(t, 0, .22)) + t * .05, roll: lerp(.08, .02, out(t, 0, .25)), focus: 1 }, 6); gates(g, c); snow(g, c, T); place(g, c, 540, 1690, 1, g => actor(g, T, { face: 'fear', s: 1.18, nod: Math.sin(T * 38) * 1.2 })); snow(g, c, T, 1); grade(g, { red: Math.sin(t * 9) > 0, dark: .95 }); }
function title(g, T, t) { g.fillStyle = '#05060c'; g.fillRect(0, 0, W, H); const c = { x: 540, y: 900, z: t * .05, roll: 0, focus: 1 }, on = t > .1 && (t > .45 || Math.sin(t * 90) > 0); snow(g, c, T); if (on) place(g, c, 540, 850, 1, g => { g.font = '900 290px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#ff3a1c'; g.shadowBlur = 70; g.fillStyle = '#ff4a2c'; g.fillText('ДОЛГ', 0, 0); g.shadowBlur = 0; g.font = '900 70px MB'; g.fillStyle = '#d8dcec'; g.globalAlpha = clamp((t - .8) / .4); g.fillText('ТИШЕ ЕДЕШЬ', 0, 250); }); snow(g, c, T, 1); }
const CUT = [[0, orbit], [2.6, rack], [4.1, drop], [5.72, face], [6.32, title]], FAST = [[.98, 1.66], [4.1, 4.35], [5.72, 5.95]];
window.seek = T => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.fillStyle = '#05060e'; g.fillRect(0, 0, W, H); const [s, f] = CUT.findLast(c => T >= c[0] - 1e-6), n = FAST.some(([a, b]) => T >= a && T < b) ? (T < 2 ? 12 : 7) : 1; g.save(); smear(g, n, (g, d) => { const q = Math.max(s, T + d * .9); f(g, q, q - s); }); g.restore(); finish(g, Math.round(T * 30), .2, .1); if (T < 6.3) sub(T + OFF, 1420); };
seek(0); window.ready = true;
