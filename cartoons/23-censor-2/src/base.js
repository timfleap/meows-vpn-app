// Общее для планов серии: герои у камеры, письмо под линейкой, телефон, наезд. Герои и декорации — из серии 1.
import { H, W, at, box, clamp, ease, el, glow, lerp, line, rg } from '../../04-zero-gravity/src/kit.js';
import { layer } from '../../06-last-call/src/atmo.js';
import { SKIN, TONE, head } from '../../warm/src/head.js';
import { arm, grip } from '../../warm/src/body.js';
import { rim, warm } from '../../warm/src/light.js';
import { robe } from '../../warm/src/wear.js';
import { FAIR, OL, guest, handset, kolya } from '../../22-censor-1/src/people.js';
import { HX, letter, ruler } from '../../22-censor-1/src/paper.js';
import { felt, office } from '../../22-censor-1/src/set.js';
export const LAMP = { x: 900, y: 700, amb: '#a288ae' };
export const push = (g, e, x = 540, y = 860) => { g.translate(x, y); g.scale(e, e); g.translate(-x, -y); };
export function top(g, T, fn, o = {}) { felt(g); warm(g, T, { x: 860, y: 260, amb: '#a894b0', a: .75, ...o }); fn(); }
export const near = (g, T, fn, { x = 540, y = 900, s = 2.05, amb, day = 0, blur = 14, r = 0 } = {}) => { office(g, { day, blur }); warm(g, T, { ...LAMP, ...(amb ? { amb } : {}) }); rim(g, q => at(q, x, y, () => fn(q), r, s)); };
export const covered = (g, L, k, hi, o) => { letter(g, L, { dim: k, hi, ...o }); at(g, lerp(760, HX + 82, k), 0, () => ruler(g), lerp(.5, 0, k)); };
export const talkArm = (q, c, P = SKIN.warm) => { at(q, 152, 55, () => handset(q), .12, 1.02); arm(q, [420, 900], [470, 520], [250, 190], 145, c); at(q, 190, 90, () => grip(q, P), -.15, .95); };
export const phoneTalk = (g, T, o, s = 1.5, amb = '#6a70b0') => near(g, T, q => { kolya(q, { dir: -1, ...o }); talkArm(q, OL); }, { s, x: 500, y: 820, amb });
export function fore(g, fn, blur = 5, br = .62) { const A = layer('fore'), a = A.getContext('2d'); a.reset(); fn(a); g.save(); g.filter = `blur(${blur}px) brightness(${br})`; g.drawImage(A, 0, 0); g.restore(); } // размытый передний план
export const guestFore = (g, x, y, s) => fore(g, a => at(a, x, y, () => guest(a), 0, s));
export const serezha = (g, o = {}) => { if (o.body !== false) robe(g, ''); head(g, { L: FAIR, kind: 'crop', tone: TONE.brown, iris: ['#dff2ff', '#7fb4d8', '#2c4a66'], ...o }); }; // глаза отцовские
export function candle(g, x, y, t, s = 1) { const f = 1 + .08 * Math.sin(t * 17) + .05 * Math.sin(t * 29); at(g, x, y, () => { el(g, 0, 8, 70, 18, '#c8a878', 0, '#1d1420', 6); box(g, -26, -130, 52, 140, '#fff2d8', 8, '#1d1420', 6); line(g, [[0, -130], [0, -146]], '#1d1420', 6); g.fillStyle = rg(g, 0, -168, 44, '#fff8d8', '#ffc850', '#ff8a30'); g.beginPath(); g.moveTo(0, -226 * (.9 + .1 * f)); g.quadraticCurveTo(34, -168, 0, -142); g.quadraticCurveTo(-34, -168, 0, -226 * (.9 + .1 * f)); g.fill(); }, 0, s); glow(g, x, y - 175 * s, 620 * s * f, '#ffc060', .55); glow(g, x, y - 175 * s, 160 * s, '#fff0c0', .7); }
export const byCandle = (g, T, x, y, a = .8) => warm(g, T, { x, y, amb: '#4a4888', a });
export function dark(g, k = .55, c = '#0e1236') { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = k; g.globalCompositeOperation = 'multiply'; g.fillStyle = c; g.fillRect(-10, -10, W + 20, H + 20); g.restore(); }
export { H, W, clamp, ease };
