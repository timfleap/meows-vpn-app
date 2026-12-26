// Ночная улица: ломбард, вывеска мигает, синяя машина, клиент идёт к двери.
import { g, at, draw, rect, oval, poly, line, limb, INK, sin, abs, rnd, ease, lerp } from './pen.js';
import { rain, splashes } from './rain.js';
import { clientHead, jacket } from './client.js';
export const signOn = t => { const q = t % 1.7; return q > .5 && q < .56 || q > .62 && q < .7 || q > 1.32 && q < 1.36 ? .15 : 1; };
const win = (x, y, w, h, c) => { draw(rect(x, y, w, h, 4), c, 9); line(`M${x + w / 2} ${y}V${y + h}M${x} ${y + h * .4}H${x + w}`, 7); };
export function car(x, y, s = 1, zoya = true) {   // вид сбоку
  at(x, y, () => {
    draw(oval(360, 214, 400, 34), '#04060a99', 0);
    draw('M-20 150C-30 70 20 30 110 20L210 -86C240 -112 500 -116 540 -84L640 16C730 26 770 60 764 150C764 176 740 186 700 186H30C0 186 -16 176 -20 150Z', '#2f5fa8', 14, () => { g.fillStyle = '#1d3f78'; g.fillRect(-40, 104, 840, 100); line('M-10 60H760', 9, '#6f9ae0'); });
    draw('M236 10L300 -70Q306 -80 320 -80H366V10Z', '#0e1a2a', 11); draw('M392 10V-80H498Q516 -80 526 -68L592 10Z', '#0e1a2a', 11, () => { if (!zoya) return; at(474, -14, () => { draw('M-34 50C-46 -40 -30 -56 0 -56C30 -56 46 -40 34 50Z', '#1c1a2a', 5); draw(oval(0, -6, 21, 28), '#7f93a8', 5); line('M-28 -34Q-34 0 -30 34', 7, '#dfe8ee'); }); line('M400 -70L460 10', 9, '#6fa0c0', .5); });
    line('M379 -78V180M250 40V180', 8); line('M400 52h40M270 52h40', 10); draw(oval(752, 78, 20, 26), '#ffe09a', 9); draw(rect(-26, 66, 24, 46, 8), '#e0433a', 9);
    for (const X of [138, 606]) { draw(oval(X, 178, 70), '#12141a', 12); draw(oval(X, 178, 34), '#8a98a6', 9); draw(oval(X, 178, 9), INK, 0); }
  }, { s });
}
function walker(t, k) {   // бумажная кукла: качается с ноги на ногу
  const p = t * 9.5, sw = sin(p) * (k < 1), hop = abs(sin(p)) * 16 * (k < 1);
  draw(oval(0, 1300, 330, 40), '#04060a88', 0);
  at(0, -hop, () => {
    for (const s of [-1, 1]) { const f = Math.max(0, s * sw); limb(`M${s * 110} 840L${s * 120 + sw * 60} ${1060 - 40 * f}L${s * 130 + sw * 40} ${1240 - 90 * f}`, 118, '#2b3a55', 22); draw(`M${s * 130 + sw * 40 - 80} ${1250 - 90 * f}h160q50 60 -20 70h-150q-50 -10 10 -70Z`, '#0f1218', 22); }
    at(0, 0, () => { for (const s of [-1, 1]) limb(`M${s * 330} 480Q${s * 440 + sw * 60} 660 ${s * 390 + sw * 130} 860`, 130, '#1a1d25', 22); g.save(); g.beginPath(); g.rect(-500, 100, 1000, 800); g.clip(); at(0, 0, () => jacket(t), { sx: .92 }); g.restore(); line('M-392 896H392', 24); }, { r: sw * .04 });
    at(0, 0, () => clientHead(t, { m: { o: 0, w: .5, r: 0 }, smile: .3, look: [.6, 0], blinks: [1.2, 2.3] }), { s: 1.25, r: -sw * .07 });
  });
}
export function street(t) {
  g.fillStyle = '#0b2530'; g.fillRect(0, 0, 1080, 1920); draw(oval(170, 230, 330, 200), '#123643', 0); draw(oval(640, 130, 420, 130), '#103240', 0);
  for (let i = 0; i < 7; i++) { const x = -40 + i * 170, h = 380 + 260 * rnd(i + 3); draw(rect(x, 900 - h, 180, 700), '#0f303c', 8); for (let j = 0; j < 10; j++) if (rnd(i * 13 + j) > .6) draw(rect(x + 26 + (j % 3) * 46, 940 - h + Math.floor(j / 3) * 84, 26, 40), '#c98a2e', 5); }
  // дом
  draw(rect(250, 330, 900, 1080), '#6b3a2c', 15, () => { g.fillStyle = '#4c2620'; g.fillRect(250, 330, 90, 1100); for (let j = 0; j < 26; j++) for (let i = 0; i < 9; i++) if (rnd(i * 31 + j * 7) > .55) line(`M${270 + i * 100 + (j % 2) * 50} ${360 + j * 42}h54`, 6, '#4a241c', .8); });
  draw(rect(222, 300, 900, 56, 6), '#3c2a2a', 13); win(330, 420, 150, 190, '#173f4a'); win(590, 420, 150, 190, '#e9a640'); draw('M600 604q60 -120 130 0Z', '#7a4a1c', 0); win(850, 420, 150, 190, '#173f4a');
  const on = signOn(t);
  draw(rect(290, 860, 460, 380, 8), '#f0b24a', 14, () => { g.fillStyle = '#d98f2e'; g.fillRect(290, 1100, 460, 150); draw('M330 1240V1120h70v-60h50v60h70v120Z', '#8a4a20', 9); draw(oval(610, 1110, 54), '#e8d8a8', 9); line('M610 1110V1074M610 1110l24 16', 8); draw(rect(560, 1168, 110, 80), '#5c3218', 9); });
  for (let i = 0; i < 6; i++) line(`M${340 + i * 74} 860V1240`, 9); line('M290 980H750M290 1120H750', 9);
  draw(rect(800, 850, 220, 520, 6), '#20474a', 14, () => { draw(rect(832, 890, 156, 230, 6), '#f0b24a', 11); g.fillStyle = '#17363a'; g.fillRect(980, 850, 50, 530); }); draw(oval(838, 1190, 14), '#d9a22c', 8); draw(rect(780, 1366, 260, 44), '#4a5560', 12);
  draw(rect(262, 676, 800, 146, 14), '#1a1216', 15); draw(rect(282, 696, 760, 106, 10), null, 7);
  g.font = '900 104px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (on > .5) { g.save(); g.shadowColor = '#ffb02e'; g.shadowBlur = 60; g.fillStyle = '#ffc24a'; g.fillText('ЛОМБАРД', 662, 754); g.restore(); } g.fillStyle = on > .5 ? '#ffd777' : '#5a3d22'; g.fillText('ЛОМБАРД', 662, 754);
  // тротуар, дорога, отражения
  draw(rect(-20, 1400, 1120, 130), '#39525a', 13, () => { for (let i = 0; i < 7; i++) line(`M${i * 190 - 30} 1400l-60 140`, 7, '#223a42'); }); draw(rect(-20, 1520, 1120, 420), '#16313b', 13, () => { g.save(); g.globalAlpha = .5 * on; for (let i = 0; i < 9; i++) draw(oval(660 + 26 * sin(t * 5 + i), 1560 + i * 44, 330 - i * 26, 10), '#d98f2e', 0); g.restore(); for (let i = 0; i < 6; i++) draw(oval(230 + 20 * sin(t * 4 + i), 1640 + i * 44, 190 - i * 18, 7), '#2f5fa8', 0); });
  // фонарь
  g.save(); g.globalAlpha = .16; draw(poly([96, 560], [176, 560], [430, 1530], [-190, 1530]), '#ffcf6a', 0); g.restore(); limb('M58 1500V560Q58 500 130 500', 20, '#2a3a40', 10); draw('M84 556Q136 480 188 556Z', '#2a3a40', 11); draw(oval(136, 562, 44, 14), '#ffe6a0', 8);
  const k = ease(t, .1, 2.75), w = () => at(lerp(520, 872, k), lerp(1080, 1010, k), () => walker(t, k), { s: lerp(.3, .272, k) }); car(-250, 1420, .98); w();
  rain(t, { n: 90, a: .35, len: 70, w: 4 }); splashes(t, 1430, 1900, 40); rain(t, { n: 70, a: .55, len: 150, w: 7, v: 3400, seed: 500 });
  if (on > .5) { g.save(); g.globalCompositeOperation = 'screen'; const q = g.createRadialGradient(662, 750, 60, 662, 750, 700); q.addColorStop(0, '#ff9a2e44'); q.addColorStop(1, '#0000'); g.fillStyle = q; g.fillRect(0, 0, 1080, 1920); g.restore(); }
}
