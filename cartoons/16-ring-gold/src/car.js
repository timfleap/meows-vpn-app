// Машина спереди: в стекле отражается закат, дворник стирает блик — и видно Зою.
import { W, H, at, box, clamp, el, glow, lerp, lg, line, path, rg, rng } from '../../04-zero-gravity/src/kit.js';
import { beam, lit } from '../../06-last-call/src/atmo.js';
import { zoya } from './cast.js';
import { INK } from './face.js';
import { leaves, shower, sunset } from './street.js';
const GLASS = 'M150 330 C300 280 780 280 930 330 L1040 1120 C800 1170 280 1170 40 1120 Z';
export function carFront(g, t, { glare = 0, fl = 0, ...o } = {}) { // glare 1 — стекло слепит, 0 — прозрачное
  sunset(g, fl, [860, 170]); path(g, 'M70 400 C110 250 190 200 540 196 C890 200 970 250 1010 400 L1130 1150 L1240 2100 L-160 2100 L-50 1150 Z', lg(g, 0, 200, 0, 1900, '#7cc0de', '#4a9ac4', '#2f6f98'), INK, 9); path(g, 'M180 258 C330 218 750 218 900 258', null, '#f2fdffcc', 14);
  g.save(); g.clip(new Path2D(GLASS)); g.fillStyle = lg(g, 0, 300, 0, 1150, '#6f9a94', '#3f6a68'); g.fillRect(0, 200, W, 1000); for (const x of [150, 620]) box(g, x, 740, 310, 460, '#8a5a40', 60, INK, 6); glow(g, 640, 560, 620, '#ffe2a0', .6);
  lit(g, c => at(c, 540, 690, () => zoya(c, t, o), Math.sin(t * .9) * .014, 1.62), { rim: '#fff0c0', dx: 8, dy: -5, a: .7 }); path(g, 'M760 1190 C760 960 1010 960 1010 1190', null, INK, 42); path(g, 'M760 1190 C760 960 1010 960 1010 1190', null, '#6a4a3c', 30);
  if (glare > 0) { g.save(); g.globalAlpha = glare; g.fillStyle = lg(g, 0, 300, 0, 1150, '#8fbccb', '#ffd592', '#ffb46a'); g.fillRect(0, 200, W, 1000); const r = rng(4); for (let i = 0; i < 9; i++) box(g, i * 130 - 40, 1150 - (120 + r() * 260), 112, 500, '#c9825a99'); glow(g, 730, 520, 560, '#fffbe0', 1); el(g, 730, 520, 60, 60, '#fffdf0'); g.restore(); }
  beam(g, [250, 280, 60, 1150, 60, 130], '#ffffff', .4); beam(g, [420, 280, 300, 1150, 20, 40], '#ffffff', .3); const r = rng(21); for (let i = 0; i < 90; i++) { const x = 60 + r() * 960, y = 290 + (r() * 860 + t * (r() > .8 ? 120 : 10)) % 860, s = 3 + r() * 6; if (((x - 540) / 215) ** 2 + ((y - 690) / 300) ** 2 < 1) continue; el(g, x, y, s, s * 1.3, '#ffffff66', 0, '#3f6a6866', 1.5); el(g, x - s * .3, y - s * .4, s * .45, s * .45, '#fff'); } g.restore();
  path(g, GLASS, null, INK, 16); const w = Math.sin(((t + .05) % .873) / .873 * Math.PI) ** 2; for (const X of [330, 800]) { const a = -.12 - (t > 12.3 ? .1 : 1.1) * w; line(g, [[X, 1152], [X + Math.cos(a) * 440, 1152 + Math.sin(a) * 440]], INK, 13); el(g, X, 1154, 18, 18, '#5a6a6c', 0, INK, 4); }
  path(g, 'M60 1180 C300 1230 780 1230 1020 1180 L1000 1250 C760 1290 320 1290 80 1250 Z', '#e8fbff77'); for (const s of [-1, 1]) line(g, [[540 + s * 300, 1270], [540 + s * 360, 1700]], '#2f6f98', 9); for (const x of [90, 990]) { el(g, x, 1500, 116, 108, rg(g, x - 20, 1480, 130, '#ffffff', '#fff0b8', '#e8c878'), 0, INK, 9); glow(g, x, 1500, 420, '#fff2b8', .6); } box(g, 270, 1600, 540, 150, '#3a4f5c', 20, INK, 8); for (let i = 0; i < 6; i++) line(g, [[290, 1622 + i * 22], [790, 1622 + i * 22]], '#c8d8dc', 7); leaves(g, t, 9); shower(g, t, 90, .5);
}
