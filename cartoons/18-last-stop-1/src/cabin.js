// Салон такси: двойной план через лобовое, крупные планы, вид с заднего сиденья, зеркало, руль.
import { W, H, TAU, at, box, clamp, el, glow, lerp, lg, line, path, poly, rg, text } from '../../04-zero-gravity/src/kit.js';
import { beam, lit } from '../../06-last-call/src/atmo.js';
import { fist, guest, viktor } from './folk.js';
import { GOLD, bokeh, road, rush, snow } from './street.js';
const INK = '#141022', COLD = '#8fe3ff', WARM = '#ffc27a';
const hole = (g, d, c) => { g.fillStyle = c; g.fill(new Path2D(d), 'evenodd'); }; // корпус с вырезанным окном
const night = (g, city) => { g.fillStyle = lg(g, 0, 200, 0, 1000, city > .3 ? '#241c56' : '#16204a', city > .3 ? '#6a3f7e' : '#2c4478', city > .3 ? '#d9777a' : '#4d6ea6'); g.fillRect(-100, -100, W + 200, H + 200); };
function fir(g, t, x, y, s = 1) { at(g, x, y, () => { line(g, [[0, 0], [0, 90]], '#e9d7b0', 4); path(g, 'M0 80 L52 150 L28 150 L66 210 L36 210 L78 280 L-78 280 L-36 210 L-66 210 L-28 150 L-52 150 Z', lg(g, -70, 0, 70, 0, '#46c08c', '#1f7a62'), INK, 5); box(g, -12, 280, 24, 26, '#8a5230', 0, INK, 5); for (const [a, b, c] of [[-22, 190, 0], [24, 160, 2], [4, 240, 3], [38, 262, 0], [-42, 262, 4]]) el(g, a, b, 7, 7, GOLD[c]); }, Math.sin(t * 2.1) * .09, s); }
function seats(g, city, t) { // задний диван и заднее стекло
  night(g, city); bokeh(g, t, { y0: 330, y1: 780, k: .08 + city * .92, v: -120, r: 54, seed: 7 }); snow(g, t, { n: 40, v: 120, wind: -160, a: .6 });
  hole(g, 'M-100 -100 H1180 V1960 H-100 Z M190 372 C420 340 700 340 890 372 L960 760 C720 790 360 790 120 760 Z', lg(g, 0, 0, 0, 1500, '#2a2148', '#4a3567', '#2c2046'));
  path(g, 'M190 372 C420 340 700 340 890 372 L960 760 C720 790 360 790 120 760 Z', null, INK, 12); path(g, 'M20 900 C40 800 1040 800 1060 900 L1090 1960 L-10 1960 Z', lg(g, 0, 800, 0, 1500, '#6a4a6a', '#432f52', '#241a36'), INK, 8);
  for (let i = 1; i < 6; i++) line(g, [[20 + i * 174, 845], [16 + i * 176, 1900]], '#2a1c3c88', 6); for (const x of [250, 830]) box(g, x - 110, 700, 220, 150, '#5a3f60', 44, INK, 7);
}
// Двойной план через лобовое. Водитель — справа от зрителя (руль слева), пассажир — сзади слева
export function two(g, t, { city = 1, v = {}, p = {}, slide = 0, lean = 0 } = {}) {
  seats(g, city, t); const j = Math.sin(t * 13) * 2;
  lit(g, c => at(c, 318 - lean * 22 - slide * 620, 790 - lean * 130 + j * .6, () => guest(c, t, p), .02 - lean * .03, 1.42 + lean * .12), { rim: COLD, dx: 7, dy: -5, a: .85, shade: 'rgba(60,60,130,.07)' });
  glow(g, 210 - slide * 620, 960, 420, '#4fb8e8', .28);
  path(g, 'M560 1960 L590 860 C600 740 900 740 960 860 L1060 1960 Z', lg(g, 560, 0, 1060, 0, '#5a3f5c', '#33243f'), INK, 8); box(g, 660, 640, 250, 210, '#5d4260', 54, INK, 8);
  lit(g, c => at(c, 748, 960 + j, () => viktor(c, t, v), Math.sin(t * 1.1) * .012, 1.86), { rim: WARM, dx: -9, dy: -4, a: .85 });
  glow(g, 760, 1560, 620, '#ff9a4a', .42); wheelTop(g, t, 760, 1950, 430); frame(g, t);
}
function frame(g, t) { // стойки, крыша, зеркало сзади, ёлочка, снег на стекле
  path(g, 'M-20 -20 H1100 V150 C760 96 320 96 -20 150 Z', '#1a1433', INK, 6); path(g, 'M-20 120 L70 140 L-6 1960 L-20 1960 Z', '#1a1433'); path(g, 'M1100 120 L1010 140 L1086 1960 L1100 1960 Z', '#1a1433'); line(g, [[540, 110], [540, 200]], INK, 26); fir(g, t, 470, 270, .8); box(g, 360, 180, 360, 110, '#2a2148', 44, INK, 8); line(g, [[400, 200], [680, 200]], '#5a4a86', 7);
  beam(g, [140, 0, 420, 1500, 50, 150], '#ffe2b0', .1); beam(g, [980, 0, 700, 1500, 30, 90], '#ffb0c0', .08); snow(g, t, { n: 46, v: 420, wind: 120, a: .75, s: 1.5, seed: 11 });
}
function wheelTop(g, t, x, y, r) { g.save(); g.lineWidth = 74; g.strokeStyle = INK; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.lineWidth = 58; g.strokeStyle = lg(g, x - r, 0, x + r, 0, '#4a3a5a', '#2a2038'); g.stroke(); g.lineWidth = 8; g.strokeStyle = '#ffc27a66'; g.beginPath(); g.arc(x, y, r + 14, -2.4, -.8); g.stroke(); g.restore(); }
// Виктор крупно
export function closeV(g, t, o = {}, { city = 1, z = 2.4, y = 850, x = 540, panic = 0 } = {}) {
  night(g, city); bokeh(g, t, { y0: 260, y1: 900, k: .08 + city * .92, v: 260, r: 80, seed: 21 }); snow(g, t, { n: 50, v: 140, wind: 420, a: .7, s: 1.4 });
  path(g, 'M-100 -100 H1180 V230 C700 170 300 200 -100 330 Z', '#241b42', INK, 8); path(g, 'M-100 1010 C300 960 760 960 1180 1010 V2020 H-100 Z', '#2c2146', INK, 8); path(g, 'M820 -100 H1180 V2000 H900 C860 1300 800 600 820 -100 Z', lg(g, 800, 0, 1080, 0, '#3a2b58', '#1c1534'), INK, 8);
  path(g, 'M150 1960 L190 900 C210 760 870 760 890 900 L930 1960 Z', lg(g, 150, 0, 930, 0, '#6a4a66', '#33243f'), INK, 8); const j = Math.sin(t * 13) * 2 + panic * Math.sin(t * 41) * 3;
  lit(g, c => at(c, x + panic * Math.sin(t * 37) * 2, y + j, () => { viktor(c, t, { sweat: panic > .3, ...o }); path(c, 'M150 232 L196 262 L-40 900 L-120 900 Z', '#2a2f42', INK, 5); }, Math.sin(t * .9) * .014, z), { rim: WARM, dx: -9, dy: -5, a: .8 });
  glow(g, 480, 1620, 820, '#ff9a4a', .36); if (panic) glow(g, 540, 200, 1000, '#ff4a5a', .12 * panic);
}
// Пассажир крупно. phone — холодный свет экрана на лице
export function closeP(g, t, o = {}, { city = 1, z = 2.35, y = 830, x = 540, phone = .5 } = {}) {
  seats(g, city, t); lit(g, c => at(c, x, y + Math.sin(t * 12) * 1.6, () => { guest(c, t, o); path(c, 'M-176 246 L-128 220 L150 900 L70 900 Z', '#2c3148', INK, 5); }, Math.sin(t * .7) * .012, z), { rim: COLD, dx: 8, dy: -5, a: .8 });
  glow(g, 480, 1500, 860, '#58c4f0', .5 * phone); glow(g, 1000, 500, 600, '#ff9a5a', .18 * city);
}
// Зеркало заднего вида: в нём глаза who
export function mirror(g, t, who, o = {}, { city = 1, z = 1, phone = 0 } = {}) {
  road(g, t, { city, cy: 1010, low: 1960 }); rush(g, t, 540, 1010, { n: 50, a: .5 }); g.save(); g.globalAlpha = .35; g.fillStyle = '#1a1238'; g.fillRect(-100, -100, W + 200, H + 200); g.restore(); bokeh(g, t, { y0: 900, y1: 1240, n: 14, k: city, v: 60, r: 60, seed: 31 });
  path(g, 'M-100 -100 H1180 V300 C760 210 320 210 -100 300 Z', lg(g, 0, 0, 0, 300, '#241b42', '#46355f'), INK, 8); line(g, [[540, 230], [540, 520]], INK, 66); line(g, [[540, 230], [540, 520]], '#4a3a66', 48); fir(g, t, 320, 940, 1.25);
  at(g, 540, 720, () => { path(g, 'M-440 -236 C-200 -270 200 -270 440 -236 C500 -226 508 180 440 216 C200 256 -200 256 -440 216 C-508 180 -500 -226 -440 -236 Z', lg(g, 0, -260, 0, 240, '#5a4878', '#231a3e'), INK, 10); const P = 'M-420 -204 C-200 -236 200 -236 420 -204 C466 -194 470 158 420 186 C200 222 -200 222 -420 186 C-470 158 -466 -194 -420 -204 Z'; g.save(); g.clip(new Path2D(P)); at(g, -540, -720, () => { seats(g, city, t); });
    lit(g, c => at(c, Math.sin(t * 13) * 2, 74 + Math.sin(t * 11) * 2, () => (who === 'v' ? viktor : guest)(c, t, o), .015, 2.75 * z), { rim: who === 'v' ? WARM : COLD, dx: 7, dy: -4, a: .7 }); if (phone) glow(g, 0, 420, 600, '#58c4f0', phone); beam(g, [-380, -240, -160, 240, 40, 60], '#ffffff', .16); beam(g, [-250, -240, -60, 240, 14, 20], '#ffffff', .14); g.restore(); path(g, P, null, '#0e0a1c', 7); }, -.025);
}
// С заднего сиденья: дорога, приборы, затылок Виктора
export function back(g, t, { city = 1, eyes = {}, photo = 1, v = 1 } = {}) {
  road(g, t, { city, cx: 600, cy: 760, low: 1300, v }); rush(g, t, 600, 760, { n: 70, v: .55 * v }); beam(g, [330, 280, 120, 1200, 40, 100], '#fff0d0', .08);
  hole(g, 'M-100 -100 H1180 V2020 H-100 Z M110 300 C400 250 760 250 990 300 L1060 1120 C760 1080 360 1080 40 1120 Z', lg(g, 0, 0, 0, 1500, '#241b42', '#33264f', '#1c1532')); path(g, 'M110 300 C400 250 760 250 990 300 L1060 1120 C760 1080 360 1080 40 1120 Z', null, INK, 12); path(g, 'M-100 1110 C300 1060 800 1060 1180 1110 V1400 H-100 Z', lg(g, 0, 1070, 0, 1400, '#4a3860', '#231a3a'), INK, 8);
  at(g, 640, 390, () => { box(g, -190, -66, 380, 132, '#2a2148', 46, INK, 9); g.save(); g.beginPath(); g.roundRect(-174, -52, 348, 104, 36); g.clip(); night(g, city); lit(g, c => at(c, 0, 28, () => viktor(c, t, eyes), 0, .98), { rim: WARM, dx: -4, dy: -2, a: .6 }); g.restore(); }, -.03); fir(g, t, 560, 452, .72);
  at(g, 660, 1080, () => { box(g, -74, -150, 148, 260, '#0d0b1a', 20, '#5a4a80', 6); box(g, -62, -138, 124, 236, '#13324a', 12); line(g, [[-20, 80], [-20, 10], [30, -40], [26, -120]], '#4fd6ff', 13); el(g, -20, 60, 13, 13, '#fff'); glow(g, 0, 0, 260, '#4fb8e8', .5); }, .03); if (photo) at(g, 880, 1080, () => family(g, .34), .06);
  for (const x of [330, 420]) { el(g, x, 1200, 62, 62, '#1a1330', 0, '#ffb45a', 6); line(g, [[x, 1200], [x + 34, 1170]], '#ff5a4a', 7); } glow(g, 380, 1190, 330, '#ff9a4a', .7);
  wheelTop(g, t, 330, 1420, 250); at(g, 290, 1060, () => { path(g, 'M-330 900 C-320 420 -210 300 -70 262 L70 262 C210 300 320 420 330 900 Z', lg(g, -330, 0, 330, 0, '#35605f', '#1a2f36'), INK, 8); path(g, 'M-92 236 C-40 300 40 300 92 236 L112 300 C50 350 -50 350 -112 300 Z', '#f0dcc0', INK, 6); box(g, -60, 120, 120, 150, '#a87a66', 20, INK, 5); path(g, 'M-122 60 C-130 170 -60 206 0 206 C60 206 130 170 122 60 Z', '#2e2019', INK, 6); for (const s of [-1, 1]) el(g, s * 132, 66, 20, 38, '#c0907a', 0, INK, 5); path(g, 'M-140 70 C-160 -100 -80 -150 0 -152 C80 -150 160 -100 140 70 C60 96 -60 96 -140 70 Z', lg(g, -140, 0, 140, 0, '#c97e24', '#f2b544', '#a8621f'), INK, 7); for (let i = -4; i <= 4; i++) line(g, [[i * 27, -120 + Math.abs(i) * 9], [i * 31, 20]], '#8a4d1e88', 5); path(g, 'M-146 72 C-60 100 60 100 146 72 L142 26 C60 52 -60 52 -142 26 Z', '#ffc85c', INK, 6); }, Math.sin(t * 1.3) * .015, 1.05);
}
// Снимок на панели: Виктор и дочка. Подпись рукой ребёнка
export function family(g, s = 1) {
  at(g, 0, 0, () => { box(g, -330, -300, 660, 640, '#fff8ea', 14, INK, 8); g.save(); g.beginPath(); g.rect(-292, -262, 584, 440); g.clip(); g.fillStyle = lg(g, 0, -262, 0, 180, '#ffd98a', '#ff9f7a'); g.fillRect(-292, -262, 584, 440); for (let i = 0; i < 9; i++) el(g, -270 + i * 70, -210 + (i % 3) * 50, 24, 24, ['#fff3', '#fff5', '#ffe9a066'][i % 3]); at(g, -96, 40, () => viktor(g, 0, { look: [.2, .1] }), -.04, .98); at(g, 146, 66, () => kid(g), .06, .8); g.restore(); text(g, 'ПАПА ВИТЯ', -34, 256, 76, '#d2455a', 'center', 'italic 900'); path(g, 'M276 242 C258 216 234 238 276 280 C318 238 294 216 276 242 Z', '#ff5a6a'); }, 0, s);
}
function kid(g) { path(g, 'M-160 330 C-150 190 -70 150 0 150 C70 150 150 190 160 330 Z', '#e86a7a', INK, 6); el(g, 0, 20, 128, 134, '#f6d3b8', 0, INK, 6); path(g, 'M-136 0 C-150 -130 -70 -150 0 -152 C70 -150 150 -130 136 0 C90 -66 -60 -76 -136 0 Z', '#6b4326', INK, 6); for (const s of [-1, 1]) { el(g, s * 150, 30, 34, 60, '#6b4326', s * -.4, INK, 5); el(g, s * 136, -18, 18, 18, '#ffd24a', 0, INK, 4); el(g, s * 46, 22, 13, 17, '#20182a'); el(g, s * 46 - 4, 15, 5, 5, '#fff'); el(g, s * 76, 62, 22, 13, '#ff9a8a88'); } path(g, 'M-34 66 Q0 104 34 66 Z', '#a83a48', INK, 5); }
// Руль и побелевшие пальцы. squeeze 0..1
export function wheel(g, t, { city = 1, squeeze = 0 } = {}) {
  road(g, t, { city, cy: 420, low: 1000 }); rush(g, t, 540, 420, { n: 50 }); path(g, 'M-100 760 C300 690 780 690 1180 760 V2020 H-100 Z', lg(g, 0, 700, 0, 1700, '#5a4470', '#2c2046', '#171028'), INK, 10); for (const x of [410, 670]) { el(g, x, 890, 112, 112, '#161028', 0, '#ffb45a', 8); for (let i = 0; i < 9; i++) { const a = 2.5 + i * .52; line(g, [[x + Math.cos(a) * 84, 890 + Math.sin(a) * 84], [x + Math.cos(a) * 98, 890 + Math.sin(a) * 98]], '#ffe2b0', 5); } line(g, [[x, 890], [x + 62, 846 + Math.sin(t * 19) * 3]], '#ff5a4a', 8); } glow(g, 540, 880, 560, '#ff9a4a', .55);
  const s = Math.sin(t * 1.4) * .03 + squeeze * Math.sin(t * 43) * .004; at(g, 540, 1500, () => { path(g, 'M-400 -60 C-200 -110 200 -110 400 -60 L400 40 C200 10 120 120 110 420 L-110 420 C-120 120 -200 10 -400 40 Z', lg(g, 0, -100, 0, 400, '#4a3a5c', '#221833'), INK, 9); el(g, 0, 40, 132, 122, '#372a4a', 0, INK, 8); wheelTop(g, t, 0, 0, 440); fist(g, -372, -240, .42, 1.55, '#2d5256', squeeze); fist(g, 372, -240, -.42, 1.55, '#2d5256', squeeze); }, s); if (squeeze) glow(g, 540, 1240, 700, '#ff5a5a', .12 * squeeze);
}
