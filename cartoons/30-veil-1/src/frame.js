// Турецкая рама обложки: изникские изразцы, золотая арка, название золотом, лента и звезда с номером серии.
import { H, W, at, box, el, glow, lg, line, path, poly, text } from '../../04-zero-gravity/src/kit.js';
import { INK } from '../../warm/src/head.js';
import { lace } from '../../29-veil/src/fabric.js';
const GOLD = ['#fff6c8', '#f4c65a', '#b8772a', '#ffe08a', '#8a5220'], O = '#140a1c';
const ARCH = 'M78 2000 V760 C78 560 300 470 430 372 C500 318 530 262 540 170 C550 262 580 318 650 372 C780 470 1002 560 1002 760 V2000';
const petal = (g, d, c, w = 4) => path(g, d, c, '#f4ecd8', w);
function flower(g, a, red) { // тюльпан с двумя резными листьями
  at(g, 0, 0, () => {
    path(g, 'M0 74 C6 40 -4 20 0 -6', null, '#4fd0c8', 6); for (const s of [-1, 1]) { petal(g, `M0 62 C${s * 26} 52 ${s * 58} 22 ${s * 52} -18 C${s * 34} -4 ${s * 12} 20 0 62 Z`, '#1fa6a8', 3); path(g, `M${s * 6} 50 C${s * 24} 32 ${s * 38} 12 ${s * 46} -6`, null, '#0c5a70', 3); }
    const c = red ? '#e0342e' : '#f4ecd8', k = red ? '#8a1220' : '#2a6ac8'; path(g, 'M0 4 C-30 0 -34 -34 -24 -66 C-14 -56 -8 -50 0 -78 C8 -50 14 -56 24 -66 C34 -34 30 0 0 4 Z', c, red ? '#fff0d8' : '#8ac0ff', 4); path(g, 'M0 -8 C-10 -20 -10 -40 0 -58 C10 -40 10 -20 0 -8 Z', k);
  }, a);
}
function tile(g, x, y, i, j) { // одна плитка 156×156
  box(g, x, y, 156, 156, lg(g, x, y, x + 156, y + 156, '#2450b4', '#173a94', '#102a74'), 0, '#0a1a4c', 4); at(g, x + 78, y + 78, () => {
    for (let q = 0; q < 4; q++) at(g, 0, 0, () => { path(g, 'M-78 -78 h46 A46 46 0 0 1 -78 -32 Z', '#f4ecd8', '#0a1a4c', 3); path(g, 'M-78 -78 h28 A28 28 0 0 1 -78 -50 Z', '#e0342e', '#8a1220', 3); path(g, 'M-24 -78 Q0 -52 24 -78', null, '#5ad0d0', 5); }, q * Math.PI / 2); flower(g, (i + j) % 2 ? Math.PI : 0, (i + j) % 2 === 0);
  }); path(g, `M${x + 6} ${y + 150} V${y + 6} H${x + 150}`, null, '#ffffff44', 4);
}
export function frame(g) {
  const p = new Path2D(); p.rect(-10, -10, W + 20, H + 20); p.addPath(new Path2D(ARCH + ' Z')); g.save(); g.clip(p, 'evenodd');
  for (let j = 0; j < 13; j++) for (let i = 0; i < 7; i++) tile(g, i * 156 - 6, j * 156 - 20, i, j);
  g.fillStyle = lg(g, 0, 0, 0, H, '#0a081a99', '#0a081a4d', '#0a081a66', '#0a081ae0'); g.fillRect(0, 0, W, H); for (const [x, y] of [[190, 330], [890, 330]]) glow(g, x, y, 420, '#ffd080', .3); g.restore();
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; const a = new Path2D(ARCH), s = (c, w, d) => { g.setLineDash(d ?? []); g.strokeStyle = c; g.lineWidth = w; g.stroke(a); };
  g.save(); g.shadowColor = '#000c'; g.shadowBlur = 60; s(O, 50); g.restore(); s(lg(g, 0, 150, W, 1500, ...GOLD, ...GOLD), 38); s(O, 20); s('#c8202e', 14); s('#8a5220', 15, [0, 26]); s('#fff0b0', 10, [0, 26]); g.restore();
  at(g, 540, 150, () => { glow(g, 0, 0, 170, '#ffd070', .5); star(g, 58); el(g, 0, 0, 22, 22, lg(g, -20, -20, 20, 20, '#8affc8', '#128a58', '#054a30'), 0, INK, 5); el(g, -7, -8, 6, 5, '#ffffffdd'); });
}
export function star(g, r) { // восьмиконечная звезда
  const q = k => Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, l = i % 2 ? r * k * .765 : r * k; return [Math.sin(a) * l, -Math.cos(a) * l]; }); poly(g, q(1), lg(g, -r, -r, r, r, ...GOLD), O, r * .12); poly(g, q(.8), null, '#7a441c', r * .05);
}
export function title(g, n, name, z = 84) {
  g.fillStyle = lg(g, 0, 980, 0, H, '#0a081a00', '#0a081ad8', '#0a081aee', '#0a081a'); g.fillRect(0, 980, W, H - 980); at(g, 540, 1262, () => {
    glow(g, 0, 0, 640, '#ffb050', .28); g.font = '900 280px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.save(); g.shadowColor = '#000'; g.shadowBlur = 50; g.strokeStyle = O; g.lineWidth = 40; g.strokeText('ФАТА', 0, 0); g.restore(); g.strokeStyle = '#8a5220'; g.lineWidth = 16; g.strokeText('ФАТА', 0, 5);
    g.fillStyle = lg(g, 0, -110, 0, 110, '#fffbe0', '#ffe08a', '#e8a83a', '#ffd872', '#a8641e'); g.fillText('ФАТА', 0, 0); g.save(); g.globalAlpha = .28; g.fillStyle = lace(g); g.fillText('ФАТА', 0, 0); g.restore();
  }, 0, .94);
  at(g, 540, 1104, () => { box(g, -318, -37, 636, 74, lg(g, -318, -37, 318, 37, ...GOLD), 37, O, 7); box(g, -306, -26, 612, 52, null, 26, '#7a441c', 3); text(g, 'ТУРЕЦКИЙ СЕРИАЛ', 0, 3, 50, '#6a0c1a'); });
  at(g, 540, 1452, () => { for (const s of [-1, 1]) poly(g, [[s * 400, -38], [s * 500, -38], [s * 466, 16], [s * 500, 70], [s * 400, 70]], '#7a0f1e', O, 6); box(g, -440, -62, 880, 124, lg(g, 0, -62, 0, 62, '#f0384a', '#b8162a'), 10, O, 6); for (const y of [-48, 48]) line(g, [[-424, y], [424, y]], '#ffd87a', 4); text(g, name, 0, 5, z, '#fff'); });
  g.font = '900 88px MB'; text(g, 'СЕРИЯ', 478, 1592, 88, '#ffe08a'); at(g, 750, 1588, () => { glow(g, 0, 0, 150, '#ffd070', .4); star(g, 86); text(g, n, 0, 5, 96, '#8a0f20'); });
}
