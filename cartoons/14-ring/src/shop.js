// Внутри ломбарда: стена с окном и машиной, полки, лампа, прилавок.
import { g, at, draw, rect, oval, poly, line, limb, INK, sin, rnd } from './pen.js';
import { rain, drops } from './rain.js';
import { car } from './street.js';
const wall = '#1c4a50', ws = '#143a40';
const clock = (x, y, r, a, b) => { draw(oval(x, y, r), '#8a5320', 12); draw(oval(x, y, r * .78), '#eadfb8', 8); line(`M${x} ${y}L${x + r * .5 * Math.cos(a)} ${y + r * .5 * Math.sin(a)}M${x} ${y}L${x + r * .62 * Math.cos(b)} ${y + r * .62 * Math.sin(b)}`, 8); };
function shelf(x, y, w) { draw(rect(x, y, w, 30, 4), '#7a4520', 12); }
const vase = (x, y, c) => draw(`M${x - 26} ${y}q-34 -70 8 -104v-26h36v26q42 34 8 104Z`, c, 11, () => line(`M${x + 24} ${y - 90}q20 40 4 90`, 14, '#0003'));
const camera = (x, y) => { draw(rect(x - 62, y - 80, 124, 80, 12), '#39434c', 11); draw(rect(x - 24, y - 102, 48, 26, 6), '#39434c', 10); draw(oval(x, y - 40, 32), '#1a2026', 10); draw(oval(x, y - 40, 15), '#4fb0ac', 6); };
const books = (x, y) => [['#9a3a2a', 120], ['#c28a1e', 104], ['#2f6a6a', 132], ['#6a2a40', 112]].forEach(([c, h], i) => draw(rect(x + i * 34, y - h, 34, h, 3), c, 9));
const guitar = (x, y) => at(x, y, () => { limb('M0 -60V-330', 26, '#5a3018', 10); draw(rect(-22, -386, 44, 70, 8), '#3a1e10', 10); draw('M0 -110C70 -110 66 -40 52 -14C90 20 84 130 0 130C-84 130 -90 20 -52 -14C-66 -40 -70 -110 0 -110Z', '#c26a24', 12, () => { g.fillStyle = '#8f4616'; g.fillRect(30, -120, 80, 280); }); draw(oval(0, -14, 24), '#2a120a', 8); line('M-6 70V-320M6 70V-320', 3, '#eadfb8'); }, { r: .12 });
function lamp(x, h, t) { const r = sin(t * 1.3) * .02; at(x, 0, () => { line(`M0 0V${h}`, 9); g.save(); g.globalAlpha = .13; draw(poly([-90, h + 90], [90, h + 90], [520, 1920], [-520, 1920]), '#ffcf6a', 0); g.restore(); draw(`M-110 ${h + 90}Q-90 ${h} 0 ${h - 10}Q90 ${h} 110 ${h + 90}Z`, '#b8741c', 13); draw(oval(0, h + 92, 60, 18), '#fff0b8', 8); }, { r }); }
export function room(t) {   // за спиной клиента: окно слева, полки справа
  g.fillStyle = wall; g.fillRect(-60, -60, 1200, 2040); for (let i = 0; i < 9; i++) { g.fillStyle = ws; g.fillRect(-20 + i * 140, -60, 62, 2040); }
  g.save(); g.beginPath(); g.rect(20, 400, 430, 560); g.clip(); g.fillStyle = '#0b2530'; g.fillRect(0, 380, 480, 600); for (let i = 0; i < 4; i++) { draw(rect(20 + i * 120, 520 - 60 * rnd(i), 110, 400), '#123643', 7); draw(rect(50 + i * 120, 580, 26, 36), '#c98a2e', 5); } g.fillStyle = '#16313b'; g.fillRect(0, 850, 480, 130); car(-26, 790, .62); rain(t, { n: 60, a: .5, len: 60, w: 4, y0: 380, y1: 980 }); drops(t, 20, 400, 430, 560, 24, .8); g.restore();
  draw(rect(20, 400, 430, 560, 6), null, 18); draw(rect(8, 388, 454, 584, 8), null, 12); line('M235 400V960M20 640H450', 14, '#7a4520'); line('M224 400V960M246 400V960', 5); draw(rect(-10, 956, 490, 40, 6), '#7a4520', 12);
  shelf(640, 620, 480); clock(750, 540, 70, -1, .6); vase(890, 620, '#2f8a86'); camera(1010, 620); shelf(660, 900, 460); books(690, 900); vase(890, 900, '#c4581c'); guitar(990, 1200); lamp(560, 120, t);
}
export function back(t) {   // за спиной хозяина: полки и часы
  g.fillStyle = '#163c42'; g.fillRect(-60, -60, 1200, 2040); for (let i = 0; i < 9; i++) { g.fillStyle = '#103036'; g.fillRect(-20 + i * 140, -60, 62, 2040); }
  shelf(-40, 420, 420); clock(90, 330, 78, 2.2, -1.2); vase(260, 420, '#8a3a2a'); shelf(740, 480, 400); camera(850, 480); books(940, 480); shelf(-40, 800, 330); books(0, 800); shelf(830, 860, 300); clock(960, 772, 72, .4, -2); shelf(-40, 1180, 300); vase(90, 1180, '#c28a1e'); g.save(); g.globalAlpha = .18; draw(oval(250, 500, 620, 760), '#ff9a2e', 0); g.restore();
}
export function counter(y) { draw(rect(-60, y, 1200, 2000 - y), '#8a4a20', 15, () => { g.fillStyle = '#b06a2c'; g.fillRect(-60, y, 1200, 54); for (let i = 0; i < 7; i++) line(`M${-40 + i * 190} ${y + 130 + 40 * rnd(i)}h${120 + 60 * rnd(i + 4)}`, 7, '#5c2e12'); }); line(`M-60 ${y + 56}H1140`, 11); }
