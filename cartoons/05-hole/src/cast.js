// Валера, седой Валера, телефон, планшет.
import { TAU, at, box, clamp, el, glow, lerp, lg, line, path, rng, W, H } from '../../04-zero-gravity/src/kit.js';
import { MAN, person, hand } from '../../04-zero-gravity/src/person.js';
import { mix } from './yard.js';
export const VAL = { ...MAN, top: '#f4f8fc', topD: '#c4d2de' };
export const OLD = { ...MAN, hair: '#e6e9f0', skin: '#cf9478', skinD: '#a86d55', top: '#a79c8c', topD: '#857a6c', legs: '#7a4652', legsD: '#5f3642', shoe: '#6b5a4c' };
export const val = (g, p) => person(g, VAL, { s: .95, ...p });
export const aged = k => ({ ...OLD, hair: mix(VAL.hair, OLD.hair, k), top: mix(VAL.top, OLD.top, k), skin: mix(VAL.skin, OLD.skin, k) });
export function old(g, p, C = OLD, k = 1) { // борода и морщины поверх лица
  person(g, C, { s: .95, wide: 1, brow: .8, ...p, after: () => { const h = p.head || [0, 0, 0]; at(g, h[0] + (p.side ? 8 : 0), -258 + h[1], () => { const x = p.side ? 12 : 0; g.globalAlpha *= clamp(k * 1.5); path(g, `M${x - 46} 14 Q${x - 44} 34 ${x - 24} 30 Q${x} 22 ${x + 24} 30 Q${x + 44} 34 ${x + 46} 14 Q${x + 48} 76 ${x + 14} 96 L${x + 2} ${112 + Math.sin((p.t || 0) * 7) * 4} L${x - 12} 94 Q${x - 48} 76 ${x - 46} 14 Z`, C.hair); el(g, x, 44, 13, p.talk ? 5 + 7 * Math.abs(Math.sin((p.t || 0) * 15)) : 4, '#5a1f28'); for (const s of [-1, 1]) line(g, [[x + s * 20, 18], [x + s * 34, 24]], C.skinD, 4); }, h[2]); p.after?.(); } });
}
export function phone(g, t, o = {}) { // задней стороной к нам: камера и фонарик
  if (o.beam) { const q = g.createRadialGradient(60, -150, 0, 60, -150, 900 * o.beam); q.addColorStop(0, '#fffbe0cc'); q.addColorStop(.3, '#ffe9a833'); q.addColorStop(1, '#ffe9a800'); g.fillStyle = q; g.fillRect(-1200, -1200, 2400, 2400); } line(g, [[0, -2600], [0, -190]], '#7d6a45', 26); line(g, [[0, -2600], [0, -190]], '#f2e2b8', 16); line(g, [[0, -2600], [0, -190]], '#b89d68', 4, [[10, 18]]);
  box(g, -118, -214, 236, 428, '#1b2036', 40, '#4a5578', 7); line(g, [[-118, -90], [118, -90]], '#f2e2b8', 15); line(g, [[0, -214], [0, -90]], '#f2e2b8', 15); line(g, [[-26, -112], [26, -68]], '#d9c08a', 13); line(g, [[26, -112], [-26, -68]], '#d9c08a', 13); box(g, 8, -196, 96, 92, '#0c0f1e', 22); el(g, 40, -150, 25, 25, '#2b3a66', 0, '#8fa3d8', 5); el(g, 34, -157, 7, 7, '#dff'); el(g, 82, -150, 11, 11, '#fffbe0'); if (o.beam) glow(g, 82, -150, 150, '#fffbe0', .9); at(g, 0, 70, () => { path(g, 'M-34 10 Q-34 -26 0 -26 Q34 -26 34 10 Q34 40 0 40 Q-34 40 -34 10', '#e9a983'); path(g, 'M-30 8 Q0 -10 30 8 Q14 24 0 14 Q-14 24 -30 8', '#2c2430'); }); box(g, -60, 140, 120, 20, '#ffffff22', 10);
}
export function tablet(g, fn, t) { // экран 700x930, центр в нуле
  for (const s of [-1, 1]) line(g, [[s * 520, 900], [s * 430, 420]], VAL.skin, 150); box(g, -404, -520, 808, 1040, '#10142a', 60, '#3a4568', 8); g.save(); g.beginPath(); g.roundRect(-354, -468, 708, 936, 24); g.clip(); fn(); for (let y = -468 + (t * 120) % 60; y < 468; y += 60) box(g, -354, y, 708, 2, '#0000001c'); g.restore(); el(g, -300, -424, 13, 13, t % 1 < .5 ? '#ff4f5e' : '#0000'); g.font = '34px PM'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('REC', -276, -423); for (const s of [-1, 1]) { at(g, s * 398, 330, () => { for (let i = 0; i < 1; i++) line(g, [[s * 30, 60], [-s * 44, -40]], VAL.skin, 66); }); }
}
export function eyes(g, R, t, k, n = 26) { // глаза в темноте открываются один за другим; форма — как у Валеры
  for (let i = 0; i < n; i++) { const r = rng(i * 13 + 2), a = r() * TAU, d = Math.sqrt(r()) * R * .72, q = clamp(k * 3.2 - r() * 2.1), s = R * (.035 + r() * .045), X = Math.cos(a) * d, Y = Math.sin(a) * d, b = Math.sin(t * 1.3 + i * 4) > .97 ? .1 : 1; if (q > .2) for (const e of [-1, 1]) { el(g, X + e * s * 1.25, Y, s, s * 1.08 * q * b, '#fdf6e6'); if (q * b > .4) { el(g, X + e * s * 1.25 + Math.sin(t * .8 + i) * s * .2, Y + s * .25, s * .42, s * .46, '#2a1a1c'); } } }
}
export function fingers(g, R, t, k) { // чужие руки хватаются за край дыры изнутри
  const n = 9; for (let i = 0; i < n; i++) { const a = i / n * TAU + .25 + (i % 3) * .09, q = clamp(k * 2.4 - (i * 4 % n) / n * 1.3); if (q <= 0) continue; at(g, 0, 0, () => { const e = R * lerp(.5, .9, q), w = R * .1; for (const [c, d] of [['#05030a', 16], ['#3a2b52', 0]]) { line(g, [[R * .35, 0], [e, Math.sin(t * 7 + i) * 4]], c, w * 1.3 + d); el(g, e, 0, w + d / 2, w * 1.05 + d / 2, c); for (let f = 0; f < 4; f++) { const y = (f - 1.5) * w * .56, l = [.21, .27, .26, .19][f] * R * q; line(g, [[e, y], [e + l * .6, y * 1.35], [e + l, y * 1.45 + Math.sin(t * 8 + f + i) * 3]], c, w * .44 + d); } line(g, [[e - w * .3, w * .8], [e + w * .6, w * 1.9]], c, w * .46 + d); } for (let f = 0; f < 4; f++) el(g, e + [.21, .27, .26, .19][f] * R * q, (f - 1.5) * w * .56 * 1.45, w * .13, w * .16, '#a795c4'); }, a); }
}
export { hand };
