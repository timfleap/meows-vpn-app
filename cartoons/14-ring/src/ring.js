// Крупно: рука клиента двигает обручальное кольцо по прилавку к нам.
import { g, at, draw, rect, oval, line, limb, INK, ease, rnd, sin, PI, lerp } from './pen.js';
import { skin, sh, coat, chi, cd } from './client.js';
export function ring(x, y, s = 1) { at(x, y, () => {
  draw(oval(14, 40, 170, 104), '#2a120988', 0);
  const p = new Path2D(); p.ellipse(0, 0, 156, 104, 0, 0, 2 * PI); p.ellipse(0, -6, 108, 64, 0, 0, 2 * PI, true); const low = new Path2D('M-156 0A156 104 0 0 0 156 0V26A156 104 0 0 1 -156 26Z');
  draw(low, '#a86a10', 13); draw(p, '#f0b52e', 13, () => { g.fillStyle = '#ffe28a'; g.fill(new Path2D('M-170 -20Q-120 -120 10 -110L4 -76Q-90 -76 -122 0Z')); g.fillStyle = '#c9861a'; g.fill(new Path2D('M60 110Q160 70 170 -40L110 -20Q100 50 30 70Z')); }); line('M-112 -8A112 66 0 0 1 112 -8', 8, '#8a5410');
}, { s }); }
export function star(x, y, k) { if (k <= 0) return; at(x, y, () => { draw('M0 -150C8 -30 30 -8 150 0C30 8 8 30 0 150C-8 30 -30 8 -150 0C-30 -8 -8 -30 0 -150Z', '#fffbe6', 9); }, { s: k, r: (1 - k) * .8 }); }
export function counterTop(t) {
  const k = ease(t, 3.12, 4.15), y = lerp(620, 1130, k), off = ease(t, 4.2, 4.75);
  g.fillStyle = '#9a5724'; g.fillRect(-60, -60, 1200, 2040);
  for (let i = 0; i < 6; i++) { const x0 = 540 + (i - 3) * 170, x1 = 540 + (i - 3) * 330; line(`M${x0} -60L${x1} 1980`, 12, '#4a2410'); for (let j = 0; j < 5; j++) { const q = rnd(i * 9 + j), yy = 60 + j * 400 + 200 * q, c = lerp(x0, x1, yy / 1980) + 60 + 60 * q; line(`M${c} ${yy}q${16 - 30 * q} 90 ${10} ${190}`, 7, '#6f3a16'); } }
  g.save(); g.globalAlpha = .3; draw(oval(540, 1000, 620, 700), '#ffb84a', 0); g.restore(); g.save(); g.globalAlpha = .45; g.fillStyle = '#1a0c10'; g.fillRect(-60, -60, 1200, 260); g.restore();
  g.save(); g.globalAlpha = .5; line(`M540 640V${y - 60}`, 40, '#7fa9ac', .35); for (let i = 0; i < 7; i++) draw(oval(380 + 330 * rnd(i), 560 + 300 * rnd(i + 9), 9 + 9 * rnd(i + 5), 8), '#bfe6ea', 5); g.restore();
  const hy = y - 520 * off * .9, s = sin(t * 40) * 2 * (k > 0 && k < 1);
  g.save(); g.globalAlpha = .4; draw(oval(600, hy - 220, 230, 330, .1), '#2a1209', 0); g.restore(); ring(540 + s, y, 1.12);
  at(560 + s, hy - 96, () => {   // кисть: указательный толкает кольцо
    limb('M60 -1300L40 -640', 330, coat, 16, chi); draw('M-150 -700H232L214 -600Q40 -560 -136 -600Z', cd, 15); line('M-120 -640H200', 8, chi);
    draw('M-104 -600C-150 -480 -168 -380 -120 -300C-60 -250 130 -240 178 -300C220 -400 200 -500 170 -600Z', skin, 15, () => { g.fillStyle = sh; g.fill(new Path2D('M110 -620C160 -480 160 -380 120 -240H260V-620Z')); });
    limb('M-104 -430L-206 -300L-196 -196', 66, skin, 14);
    for (const [x, l] of [[150, 96], [84, 128]]) { limb(`M${x} -320l8 ${l}`, 74, x > 100 ? sh : skin, 14); draw(oval(x + 8, -320 + l + 14, 20, 15), '#e9c8ae', 6); }
    limb('M6 -310L-6 -150L-18 10', 78, skin, 14); line('M-34 -160q24 14 52 4', 7, sh); draw(rect(-42, 2, 46, 48, 20), '#e9c8ae', 8); line('M-70 -330q30 -20 60 0M60 -330q24 -18 50 0', 8, sh);
  }, { s: 1.06 });
  const u = (t - 4.2) / .5; if (u > 0 && u < 1) star(430, y - 76, Math.sin(PI * u) * 1.15); const v = (t - 4.62) / .34; if (v > 0 && v < 1) star(680, y + 20, Math.sin(PI * v) * .5);
}
