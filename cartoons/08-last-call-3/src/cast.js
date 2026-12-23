// Герои третьей части: молчащая Линда, настоящий Громов (без шляпы!), двойник Линды, резкий испуг.
import { W, H, at, box, el, glow, lerp, lg, line, path, rg } from '../../04-zero-gravity/src/kit.js';
import { fog, lit, rain } from '../../06-last-call/src/atmo.js';
import { face } from '../../06-last-call/src/emily.js';
import { human } from '../../06-last-call/src/people.js';
const SKIN = ['#e3b89f', '#c08d78'];
const shoulders = (k, c) => path(k, 'M-250 420 C-230 250 -130 220 -56 200 L56 200 C130 220 230 250 250 420 L260 700 L-260 700 Z', c);
const solo = (k, o) => { k.save(); human(k, { fem: true, ...o }); k.restore(); }; // human() оставляет после волос прозрачность .6 — возвращаем
export function gownTop(k) { // больничная рубашка
  shoulders(k, '#a9c4cc'); for (let i = 0; i < 9; i++) el(k, -190 + i * 48, 400 + (i % 2) * 60, 7, 7, '#5f8794'); path(k, 'M-74 196 Q0 300 74 196', null, '#7f9ca6', 9);
}
export function hush(k, s = 1) { // ладонь, прижатая ко рту. s 0..1 — рука поднялась
  at(k, lerp(260, 0, s), lerp(420, 0, s), () => { path(k, 'M60 132 L128 96 L330 560 L190 640 Z', '#a9c4cc', '#7f9ca6', 4); path(k, 'M-14 66 C40 50 96 66 112 112 C104 156 60 172 22 156 Z', SKIN[0]); for (let i = 0; i < 4; i++) line(k, [[44, 66 + i * 23], [-10, 60 + i * 24], [-66 + i * 5, 58 + i * 25]], i % 2 ? SKIN[1] : SKIN[0], 23); line(k, [[60, 74], [46, 40], [54, 16]], SKIN[0], 21); });
}
// Линда анфас без фона. hand 0..1 — закрывает рот; o — параметры лица human()
export function silent(g, t, x, y, z, o = {}, { hand = 1, rim = '#ffc27a', a = 0 } = {}) {
  lit(g, k => at(k, x, y, () => { gownTop(k); solo(k, { t, fear: .8, tear: t * .25, sweat: true, ...o }); if (hand > 0) hush(k, hand); }, a + Math.sin(t * 11) * .004, z), { rim, dx: 8, dy: -4, a: .8 });
}
// Чужая улыбка поверх лица Линды: k 0..1. Координаты лица human()
export function mask(g, k, t) {
  if (k <= 0) return; g.save(); g.globalAlpha *= Math.min(1, k * 1.6); for (const s of [-1, 1]) { el(g, s * 47, -29, 31, 24, '#050308'); el(g, s * 47 + Math.sin(t * 2) * 3, -29, 4.5, 4.5, '#fff'); }
  const w = 36 + 50 * k, u = 70 * k; path(g, `M${-w} ${82 - u * .55} Q0 ${76 + 12 * k} ${w} ${82 - u * .55} Q${w * .5} ${96 + 36 * k} 0 ${98 + 38 * k} Q${-w * .5} ${96 + 36 * k} ${-w} ${82 - u * .55} Z`, '#12060a', '#7a2a3a', 4);
  for (let i = -6; i <= 6; i++) { const q = 1 - (i / 7) ** 2, x = i * w / 7, y = 80 - u * .55 * (i / 7) ** 2 + 7 * q * k; path(g, `M${x - 5} ${y - 3} L${x + 5} ${y - 3} L${x + 1.5} ${y + 7 + 20 * q * k} L${x - 2.5} ${y + 5 + 18 * q * k} Z`, '#e2dac0'); } g.restore();
}
export function twin(g, t, x, y, z, { mouth = 0, k = 1, a = 0 } = {}) { lit(g, c => at(c, x, y, () => { gownTop(c); solo(c, { t, fear: .1 }); mask(c, k * (1 + mouth * .25), t); }, a, z), { rim: '#ff5a66', dx: -8, dy: -4, a: .85 }); }
// Настоящий следователь у тёмной витрины: лицо открыто, в стекле отражается он сам
export function gromov(g, t, { mouth = 0, z = 2.15, y = 800, look = [.15, 0], finger = 0 } = {}) {
  g.fillStyle = lg(g, 0, 0, W, 0, '#1a2028', '#2c343c'); g.fillRect(-300, -300, W + 600, H + 600); box(g, 520, 60, 700, 1100, lg(g, 520, 0, W, 0, '#16283a', '#23405a'), 0, '#5f7788', 22); const coat = c => { shoulders(c, lg(c, -240, 0, 240, 0, '#5a5348', '#39352f')); path(c, 'M-60 190 L0 320 L60 190 L96 216 L22 400 L-22 400 L-96 216 Z', '#c9c3b6'); path(c, 'M-12 262 L12 262 L18 420 L-18 420 Z', '#5a2028'); };
  const man = (c, o) => { coat(c); human(c, { t, mouth, look, fear: .12, blink: t % 2.7 < .1, tone: '#85888d', fringe: false, ...o }); path(c, 'M-50 72 C-34 48 -12 50 0 58 C12 50 34 48 50 72 C30 66 14 70 0 68 C-14 70 -30 66 -50 72 Z', '#74777c'); for (const y of [-112, -96]) path(c, `M-44 ${y} Q0 ${y - 9} 44 ${y}`, null, '#7d575055', 3); for (const s of [-1, 1]) line(c, [[s * 30, 66], [s * 44, 88]], '#7d575066', 4); };
  g.save(); g.beginPath(); g.rect(531, 71, 678, 1078); g.clip(); g.globalAlpha = .42; at(g, 880, 620, () => { g.scale(-1, 1); man(g); }, 0, 1.25); g.globalAlpha = 1; rain(g, t, 50, .3); g.restore(); line(g, [[560, 90], [700, 90]], '#cfe6f555', 10); glow(g, 200, 300, 700, '#ffc27a', .35);
  lit(g, c => at(c, 420, y, () => { man(c); if (finger) { path(c, 'M40 150 L104 130 L240 560 L120 620 Z', '#4a443b'); path(c, 'M-16 104 C20 84 78 92 88 136 C84 176 30 186 2 164 Z', SKIN[0]); line(c, [[2, 124], [2, 34]], SKIN[0], 24); el(c, 2, 28, 8, 9, '#f0cdb8'); for (let i = 0; i < 3; i++) line(c, [[24 + i * 18, 104 + i * 7], [20 + i * 18, 148]], SKIN[1], 18); } }, Math.sin(t * .8) * .012, z), { rim: '#ffd9a0', dx: -8, dy: -4, a: .8 });
  fog(g, t, '#8fa9c0', .16, 900, 1900);
}
export function scare(g, t, k, z) { g.fillStyle = '#1a0508'; g.fillRect(0, 0, W, H); glow(g, 540, 700, 1100, '#ff2030', .8); at(g, 540 + Math.sin(t * 97) * 14, 720 + Math.cos(t * 83) * 14, () => face(g, { t: t * 5, mouth: k }), Math.sin(t * 71) * .05, z); }
