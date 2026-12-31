// Проба «плавные рыбки», 12 с: Пых плывёт, малёк пугает его, он раздувается, сдувается и улыбается.
import { H, W, clamp, ease, el, pop, lerp } from '../../04-zero-gravity/src/kit.js';
import { keys, stage } from '../../soft3d/ink.js';
import { fish } from '../../soft3d/fish.js';
import { bubbles, coral, pill, sand, water, weed, INK } from './reef.js';
const c = document.getElementById('c'), g = c.getContext('2d'); c.width = W; c.height = H; const S = stage(W, H), HPI = Math.PI / 2;
const A = fish(S.scene, { back: '#f08a24', side: '#ffb638', belly: '#fff0cc', spot: '#c4541f', fin: '#ffd66e', fin2: '#f08a2c', spikes: 110 });
const B = fish(S.scene, { back: '#4a5ad8', side: '#7a86f4', belly: '#d8e2ff', spot: '#ffe066', fin: '#ff9ec4', fin2: '#d8548c', stripes: 1, long: 1.4, eye: .42 });
const BU = 4.0, DE = 7.35; // испуг, сдувание
const puff = t => t < BU + .12 ? 0 : t < DE ? 1 + Math.exp(-(t - BU - .12) * 4.5) * -Math.cos((t - BU - .12) * 15) : 1 - ease(t, DE, DE + 1.25);
const blink = (t, L) => Math.max(0, ...L.map(b => 1 - Math.abs(t - b) / .09));
function pufferPose(t) {
  const fly = clamp((t - DE) / 1.45), w = fly > 0 && fly < 1 ? 1 : 0, a = fly * Math.PI * 4, s = Math.sin(Math.PI * fly);
  const x = keys([[0, -260], [1.5, 420], [2.5, 560], [3.9, 530], [BU + .2, 560], [6, 520], [DE, 540], [DE + 1.5, 540], [12, 540]], t) + w * Math.sin(a) * 250 * s, y = keys([[0, 640], [1.2, 900], [2.4, 830], [3.4, 880], [BU + .3, 800], [5.6, 660], [DE, 720], [DE + 1.5, 860], [10, 830], [12, 870]], t) - w * (1 - Math.cos(a)) * 170 * s + Math.sin(t * 2) * 10;
  const yaw = keys([[0, 0], [1.1, -.1], [2, -.9], [2.7, -HPI], [3.3, -HPI - .5], [3.9, -HPI - .15], [BU + .15, -.95], [5.4, -HPI + .25], [6.6, -HPI - .3], [DE, -HPI], [DE + .35, 0]], t) , back = keys([[DE + .35, 0], [DE + 1.2, -.2], [DE + 2, -HPI], [10.4, -HPI + .45], [12, -HPI]], t), P = puff(t), k = clamp((t - BU) / .1);
  const pant = t > DE + 1.6 && t < DE + 2.7;
  return { x, y, t, puff: P, size: keys([[0, 165], [2.4, 205], [BU, 205], [DE, 205], [12, 235]], t), yaw: t < DE + .35 ? yaw : back, pitch: (t < 2.2 ? keys([[0, -.35], [.8, -.3], [1.4, .2], [2.2, 0]], t) : 0) + w * Math.cos(a) * .7 * s + (P > .5 ? Math.sin(t * 3.4) * .1 : 0), swim: t < 2.2 || w ? 9 : 5, amp: keys([[0, .2], [2, .16], [3, .08], [DE, .08], [DE + .4, .24], [DE + 1.6, .1], [12, .08]], t),
    mouth: t > BU && t < BU + 1 ? .95 * k : P > .5 && t < DE ? .28 : w ? .5 : pant ? .35 + .3 * Math.sin(t * 22) : t > 10.2 ? ease(t, 10.2, 10.4) * .75 : 0, smile: t > BU && t < 9.9 ? (P > .4 ? -.8 : 0) : 1, look: [keys([[2.4, 0], [3, -.5], [3.5, .4], [3.9, .7], [BU + .3, -.4], [5.4, -.6], [6.4, .5], [DE, 0], [12, 0]], t), P > .6 ? -.25 : .05], shut: Math.max(blink(t, [1.3, 2.75, 3.15, 5.7, 6.3, 9.6]), pant ? .38 : 0, t > 10.7 && t < 11.3 ? .0 : 0), wide: t > BU && t < DE ? 1 : 0, lift: t > BU && t < DE ? 1 : .2, pup: t > BU && t < 5.1 ? .3 : .62, brow: t > BU && t < DE ? -.8 : pant ? -.7 : -.1, joy: t > 10.45 && t < 11.35 ? 1 : 0, sx: 1 + (P > .5 ? Math.sin(t * 7) * .012 : 0), sy: 1 - (P > .5 ? Math.sin(t * 7) * .012 : 0) };
}
function smallPose(t) {
  const x = keys([[3.1, 1230], [BU - .25, 985], [BU, 880], [BU + .35, 950], [5.4, 850], [6.6, 900], [DE, 880], [DE + .5, 900], [9.2, 850], [10.4, 880], [12, 850]], t), y = keys([[3.1, 1180], [BU - .25, 1110], [BU, 1010], [BU + .35, 1130], [5.4, 1180], [6.6, 1120], [DE, 1160], [9.2, 1130], [12, 1170]], t) + Math.sin(t * 3 + 1) * 9, laugh = t > 5.3 && t < DE;
  return { x, y, t: t + 3, size: 108, yaw: keys([[3.1, -Math.PI + .25], [BU, -Math.PI + .5], [5, -Math.PI + .55], [5.6, -HPI - .5], [6.4, -Math.PI + .5], [7.2, -HPI - .7], [DE + .6, -Math.PI + .4], [9.6, -Math.PI + .5], [10.4, -HPI], [12, -HPI - .25]], t), pitch: laugh ? Math.sin(t * 13) * .1 : 0, swim: 9, amp: .16, mouth: t > BU - .08 && t < BU + .5 ? .95 : t > BU + .5 && t < 5.2 ? .45 : laugh ? .55 + .3 * Math.sin(t * 20) : t > 10.3 ? .6 : 0, smile: 1, joy: laugh || (t > 10.7 && t < 11.5) ? 1 : 0, shut: Math.max(0, blink(t, [3.7, 8.1, 9.9])), wide: t > BU && t < 5.2 ? .7 : 0, look: [0, t > 5 && t < 9 ? .35 : .1], pup: .62, lift: .3 };
}
window.seek = T => {
  const p = pufferPose(T), q = smallPose(T), j = T > BU && T < BU + .5 ? (1 - (T - BU) / .5) ** 2 * 22 : 0, z = keys([[0, 1.0], [2.2, 1.04], [3.6, 1.1], [BU, 1.12], [BU + .25, 1], [DE, 1.05], [DE + 1.4, 1], [12, 1.12]], T), ox = Math.sin(T * 93) * j, oy = Math.cos(T * 81) * j; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.save(); g.translate(540 + ox, 880 + oy); g.scale(z, z); g.translate(-540, -880);
  water(g, T); weed(g, 110, 1440, 520, T, ['#8fdc6a', '#3a9a58']); coral(g, 330, 1430, .8, '#ff9a8a', '#d84a72'); coral(g, 700, 1420, .62, '#c79af0', '#7a4ac0'); sand(g, T);
  for (const [f, s] of [[p, p.size * (1 + p.puff * .6)], [q, q.size]]) { g.save(); g.globalAlpha = .26; el(g, f.x + 20, 1560, s * 1.15, s * .22, '#5a2c40'); g.restore(); }
  bubbles(g, T, 200, 1450, 0, 9, 3); bubbles(g, T, 900, 1450, 2.4, 9, 3); bubbles(g, T, 540, 900, BU + .1, 26, 1.7, 300);
  A.pose(p); B.pose(q); B.root.position.z = 600; S.draw(g);
  for (let i = 0; i < 16; i++) { const t0 = DE + .1 + i * .085, o = pufferPose(t0); bubbles(g, T, o.x + i * .01, o.y, t0 - .3, 3, 1.1, 34); }
  if (T > BU && T < BU + .55) { const k = (T - BU) / .55; g.save(); g.globalAlpha = 1 - k; g.lineCap = 'round'; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = 400 + k * 260; g.beginPath(); g.moveTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); g.lineTo(p.x + Math.cos(a) * (r + 90), p.y + Math.sin(a) * (r + 90)); g.strokeStyle = INK; g.lineWidth = 22; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 11; g.stroke(); } g.restore(); }
  weed(g, 1010, 1640, 620, T + 2, ['#6cd08c', '#2a8a64'], 3); g.restore();
  const P = (s, a, b, x, y, c, r, z) => T > a && T < b && pill(g, s, x, y, c, pop(T - a, .3) * clamp((b - T) / .12), r, z); P('плыву...', .6, 2.1, 540, 330, '#3f8cf0', -.04); P('БУ!', BU - .06, BU + .4, 860, 760, '#ff5a5a', .08, 96); P('ПУФ!', BU + .4, 5.6, 540, 250, '#ff8f3a', -.06, 120); P('хи-хи', 5.9, DE - .1, 830, 1370, '#8a63f0', .05); P('пф-ф-ф-ф', DE + .1, DE + 1.35, 540, 1330, '#3f8cf0', -.05); P('фух...', DE + 1.7, 10.1, 540, 390, '#3bb56a', .03);
};
document.fonts.load('900 90px MB', 'БУ').then(() => { seek(0); window.ready = 1; });
