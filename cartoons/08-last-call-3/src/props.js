// Места и предметы: отсчёт, телефон, больница снаружи, бегущая Линда, дверной глазок, Линда на стуле, дверь церкви.
import { W, H, at, box, clamp, el, glow, lerp, lg, line, path, poly, rg, text } from '../../04-zero-gravity/src/kit.js';
import { beam, lit } from '../../06-last-call/src/atmo.js';
import { chair, hall } from '../../06-last-call/src/church.js';
import { back, face, limb } from '../../06-last-call/src/emily.js';
import { wave } from '../../06-last-call/src/office.js';
import { body, human } from '../../06-last-call/src/people.js';
import { hat } from '../../07-last-call-2/src/sleuth.js';
export const mono = (g, s, x, y, z, c) => { g.font = `${z}px PM`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); };
export const mmss = s => [s / 60, s % 60].map(v => String(Math.floor(Math.max(0, v))).padStart(2, '0')).join(':');
export function timer(g, t, sec) { // плашка обратного отсчёта вверху кадра
  const hot = sec < 61, c = hot ? '#ff4552' : '#ffd24a'; g.save(); box(g, 300, 130, 480, 210, '#07090ee6', 26, c, 5); mono(g, 'МОЛЧАТЬ ЕЩЁ', 540, 178, 38, '#d9dee6'); g.shadowColor = c; g.shadowBlur = hot ? 40 + 20 * Math.sin(t * 7) : 20; mono(g, mmss(sec), 540, 268, 124, c); g.restore();
}
// Телефон крупно: draw(g) рисует экран 420x760 вокруг нуля
export function phone(g, x, y, s, a, draw, c = '#ff2a3a') { at(g, x, y, () => { box(g, -236, -420, 472, 840, '#05070b', 56, '#6f8ba0', 9); g.save(); g.beginPath(); g.roundRect(-212, -392, 424, 784, 36); g.clip(); g.fillStyle = lg(g, 0, -390, 0, 390, '#1c2536', '#160a10'); g.fillRect(-212, -392, 424, 784); draw(g); g.restore(); }, a, s); glow(g, x, y, 700 * s, c, .3); }
export function hospital(g, t) { // фасад больницы ночью
  box(g, -100, 180, 1280, 900, lg(g, 0, 180, 0, 1080, '#223044', '#141d2a')); for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) { const on = (i * 7 + j * 5) % 6 === 0; box(g, 10 + i * 136, 250 + j * 150, 86, 96, on ? '#ffd98a' : '#0c141f', 4, '#33445c', 4); if (on) glow(g, 53 + i * 136, 298 + j * 150, 130, '#ffc870', .4); }
  box(g, 380, 860, 320, 220, '#fff0cc'); line(g, [[540, 860], [540, 1080]], '#8a7a5a', 8); glow(g, 540, 970, 420, '#ffe0a0', .7); box(g, 330, 786, 420, 74, '#a01828', 8); text(g, 'БОЛЬНИЦА', 540, 825, 50, '#fff'); path(g, 'M-300 1080 L1380 1080 L1500 2100 L-420 2100 Z', lg(g, 0, 1080, 0, 1900, '#26323f', '#090d13')); path(g, 'M400 1080 L680 1080 L900 1900 L180 1900 Z', lg(g, 0, 1080, 0, 1800, '#ffe0a066', '#ffe0a000'));
}
export function runner(g, t) { // Линда бежит на нас босиком, ноль — земля, рост ~820
  const q = Math.sin(t * 13), r = Math.abs(q); for (const s of [-1, 1]) { const u = s * q; limb(g, [[s * 34, -300], [s * 40, -170 + u * 26], [s * 34, -30 + Math.max(0, u) * -90]], 44, u > 0 ? '#8f6257' : '#d3a189'); }
  for (const s of [-1, 1]) limb(g, [[s * 86, -590], [s * 150, -470], [s * (70 + 20 * s * q), -520 + s * q * 70]], 34, '#d3a189'); path(g, `M-88 -620 C-60 -650 60 -650 88 -620 L104 -420 L${132 + q * 14} -230 Q0 -196 ${-132 + q * 14} -230 L-104 -420 Z`, lg(g, -120, 0, 120, 0, '#c4dbe2', '#6f8b98')); at(g, q * 5, -725 + r * 8, () => human(g, { fem: true, fear: 1, mouth: .35, t, look: [Math.sin(t * 2) * .5, 0], sweat: true }), q * .04, .56);
}
export function peephole(g, t, k, { mouth = 0 } = {}) { // подъезд в дверной глазок; k 0..1 — она подходит вплотную
  g.fillStyle = '#030305'; g.fillRect(0, 0, W, H); const R = 500, Y = 780; g.save(); g.beginPath(); g.arc(540, Y, R, 0, 7); g.clip(); g.fillStyle = rg(g, 540, 700, 620, '#8a8f7a', '#4a5148', '#15181a'); g.fillRect(0, 0, W, H); for (let i = 0; i < 7; i++) { const u = (i - 3) / 3; path(g, `M${540 + u * 520} 240 Q${540 + u * 380} ${Y} ${540 + u * 560} 1330`, null, '#2c322e', 6); } path(g, 'M0 1060 Q540 960 1080 1060 L1080 1500 L0 1500 Z', '#2c2f2c'); for (const s of [-1, 1]) path(g, `M${540 + s * 230} 1010 Q${540 + s * 200} 720 ${540 + s * 236} 470 L${540 + s * 390} 440 Q${540 + s * 370} 720 ${540 + s * 410} 1050 Z`, '#3d2a22', '#1b1310', 6); box(g, 480, 330, 120, 20, '#fff6d8', 8); glow(g, 540, 350, 420, '#fff0b8', .6 + .3 * Math.sin(t * 31) * (Math.sin(t * 3) > .3 ? 1 : 0));
  if (k < .72) lit(g, c => at(c, 540, lerp(1120, 1420, k), () => { back(c, t, { turn: 1, mouth: .08 + mouth }); path(c, 'M84 -900 L112 -912 L128 -830 L100 -818 Z', '#0a0c12', '#7fb8ff', 4); }, 0, lerp(.62, 1.15, k)), { rim: '#fff0c0', dx: 0, dy: -7 }); else at(g, 540, Y - 10, () => face(g, { t, mouth: .1 + mouth, look: [0, 0] }), Math.sin(t) * .05, lerp(1.7, 3.1, clamp((k - .72) / .28)));
  g.fillStyle = rg(g, 540, Y, R, '#0000', '#0000', '#000000f2'); g.fillRect(0, 0, W, H); g.restore(); el(g, 540, Y, R, R, null, 0, '#5a4a30', 26); el(g, 540, Y, R + 20, R + 20, null, 0, '#1c1710', 18);
}
export function sitter(g, t, { hand = 1, z = .92, y = 1360, x = 540, rim = '#ffc27a' } = {}) { // Линда на том самом стуле, лицом к нам
  lit(g, c => at(c, x, y, () => { chair(c, t, { swing: .3 }); for (const s of [-1, 1]) limb(c, [[s * 50, -210], [s * 62, -90], [s * 54, 6]], 46, '#d3a189'); path(c, 'M-92 -200 C-110 -380 -96 -480 -62 -506 L62 -506 C96 -480 110 -380 92 -200 L122 -130 L-122 -130 Z', lg(c, -100, 0, 100, 0, '#c4dbe2', '#7f9ca8')); at(c, 0, -590, () => human(c, { fem: true, fear: .9, t, sweat: true }), 0, .5); limb(c, [[-82, -470], [-134, -330], [-50, -240]], 34, '#d3a189'); limb(c, [[82, -470], [150, -390], [hand ? 26 : 50, hand ? -556 : -240]], 34, '#d3a189'); if (hand) { el(c, 0, -552, 34, 19, '#e3b89f', -.15); for (let i = 0; i < 3; i++) line(c, [[14, -560 + i * 10], [-34, -562 + i * 11]], i % 2 ? '#c08d78' : '#e3b89f', 9); } }, 0, z), { rim, dx: -6, dy: -5 });
}
export function door(g, t, k, { hatOn = 1 } = {}) { // двери церкви распахнулись, на пороге человек в шляпе
  hall(g, t, { warm: 0, moon: .15 }); const w = 150 * k; box(g, 390, 470, 300, 420, '#0a0c12'); box(g, 540 - w, 470, w * 2, 420, '#fffbe8'); glow(g, 540, 680, 1000 * k, '#ffe9b0', .95); poly(g, [[540 - w, 890], [540 + w, 890], [540 + w * 4.2, 1900], [540 - w * 4.2, 1900]], lg(g, 0, 890, 0, 1800, '#fff0c4aa', '#fff0c400')); for (const s of [-1, 0, 1]) beam(g, [540 + s * 80, 600, 540 + s * 520, 1800, 50, 220], '#ffeec0', .4 * k);
  if (k > .4) at(g, 540, 905, () => { body(g, 'coat', t, { arms: 'down' }); if (hatOn) at(g, 0, -852, () => hat(g, .56)); }, 0, .4); g.save(); if (k > .4) { g.globalAlpha = .8; at(g, 540, 905, () => { g.fillStyle = '#07090ecc'; g.beginPath(); g.roundRect(-104, -744, 208, 744, 50); g.fill(); el(g, 0, -836, 56, 70, '#07090ecc'); }, 0, .4); } g.restore();
}
export function record(g, y, name, c, t, k, amp = 40) { if (k <= 0) return; g.save(); g.globalAlpha = k; box(g, 90, y - 88, 900, 176, '#0c0e14', 24, c + '88', 4); path(g, `M136 ${y - 30} L190 ${y} L136 ${y + 30} Z`, c); text(g, name, 226, y, 54, '#fff', 'left', '800'); wave(g, 560, y, 390, amp, t, c, 5, .7); g.restore(); }
