// Синяя машина спереди: мокрое стекло, дворники, молния показывает Зою.
import { g, at, draw, rect, oval, line, limb, INK, sin, cos, ease, clamp, PI } from './pen.js';
import { rain, drops } from './rain.js';
import { zoya } from './zoya.js';
export const FLASH = [11.95, 12.13, 12.95];
export const flash = t => Math.max(0, ...FLASH.map((q, i) => t < q ? 0 : Math.exp(-(t - q) * [16, 7, 9][i]) * [1, .95, .5][i]));
export function windshield(t) {
  const f = flash(t), lit = t < FLASH[0] ? .03 : Math.max(f, .74), a = .5 - .5 * cos((t - 11) * 3.6), glass = new Path2D('M150 470Q540 420 930 470Q1040 860 1110 1290Q540 1350 -30 1290Q40 860 150 470Z');
  g.fillStyle = f > .3 ? '#9fc4d0' : '#0b2530'; g.fillRect(-60, -60, 1200, 2040); for (let i = 0; i < 6; i++) draw(rect(-20 + i * 200, 60 + 50 * sin(i * 7), 170, 700), f > .3 ? '#4a7482' : '#0f303c', 9);
  draw('M60 1300Q-20 800 110 440Q150 340 300 320Q540 296 780 320Q930 340 970 440Q1100 800 1020 1300Z', '#2f5fa8', 16, () => { g.fillStyle = '#1d3f78'; g.fillRect(860, 300, 260, 1100); line('M220 372Q540 330 840 372', 16, '#7fa8ea'); });
  draw(glass, '#0a1016', 16, () => {
    draw(rect(60, 640, 340, 800, 90), '#1a2430', 11); draw(rect(660, 640, 360, 800, 90), '#1a2430', 11);
    at(500, 850, () => zoya(t, { look: [0, 0], blinks: [], finger: ease(t, 12.35, 13.1), tilt: -.03 + .05 * ease(t, 12.3, 13.4) }), { s: 1.16 });
    g.save(); g.globalAlpha = 1 - lit; g.fillStyle = '#03060a'; g.fillRect(-60, 300, 1200, 1100); g.restore(); if (f > .02) { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = f * .4; g.fillStyle = '#cfeaff'; g.fillRect(-60, 300, 1200, 1100); g.restore(); }
    g.save(); g.globalAlpha = .1 + .3 * f; g.fillStyle = '#bfe6f0'; g.fill(new Path2D('M260 420L520 420L240 1340L-20 1340Z')); g.fill(new Path2D('M580 420L640 420L390 1340H310Z')); g.restore();
    draw(rect(430, 440, 220, 66, 24), '#12161c', 11); drops(t, 40, 460, 1000, 800, 44, .8); limb('M1000 1360A190 120 0 0 0 640 1330', 34, '#12161c', 9);
  });
  for (const [x, l] of [[210, 620], [650, 600]]) { const th = -.12 - 1.32 * a, X = x + l * cos(th), Y = 1318 + l * sin(th); limb(`M${x} 1318L${x + l * .5 * cos(th)} ${1318 + l * .5 * sin(th)}`, 16, '#1a1e24', 8); line(`M${x + l * .2 * cos(th - .04)} ${1318 + l * .2 * sin(th - .04)}L${X} ${Y}`, 20); draw(oval(x, 1318, 20), '#1a1e24', 9); }
  draw('M-60 1330Q540 1390 1140 1330L1180 1980H-100Z', '#2f5fa8', 16, () => { g.fillStyle = '#3f74c4'; g.fill(new Path2D('M200 1360Q540 1400 880 1360L800 1720H280Z')); g.fillStyle = '#1d3f78'; g.fillRect(-60, 1730, 1240, 300); line('M250 1400L330 1720M830 1400L750 1720', 11); });
  for (const s of [-1, 1]) { draw(oval(540 + s * 400, 1760, 118, 100), '#c9d4dc', 15); draw(oval(540 + s * 400, 1760, 80, 66), '#ffe09a', 9); } for (let i = 0; i < 5; i++) line(`M330 ${1770 + i * 34}H750`, 14, '#0c1420');
  drops(t + 3, 0, 1360, 1080, 380, 40, .7); rain(t, { n: 100, a: .5, len: 130, w: 6, v: 3200 }); if (f > .02) { g.save(); g.globalAlpha = f * .34; g.fillStyle = '#e6f6ff'; g.fillRect(-60, -60, 1200, 2040); g.restore(); }
}
