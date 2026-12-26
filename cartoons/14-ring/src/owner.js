// Хозяин ломбарда: лысый, рыжая борода, лупа на лбу, горчичный кардиган. Начало координат — центр лица.
import { g, at, draw, oval, rect, line, INK, sin, blinkAt, lerp } from './pen.js';
import { eye, mouth } from './face.js';
const skin = '#d99a72', sh = '#b5714f', beard = '#c4581c', bsh = '#8f3a12', mus = '#d96a22', wool = '#c28a1e', wsh = '#8d5f12';
export function ownerEyes(t, { fear = 0, look = [0, 0], blink = 0, shake = 0 }) {
  const j = shake * sin(t * 71) * 5, k = shake * sin(t * 57) * .09, up = -26 * fear;
  for (const s of [-1, 1]) {
    line(`M${s * 38} ${62}Q${s * 92} ${98 + 6 * fear} ${s * 150} ${58}`, 7, sh); line(`M${s * 52} ${86}Q${s * 95} ${112} ${s * 138} ${84}`, 5, sh);
    eye(s * 92 + j, 8, 62 + 5 * fear, lerp(44, 66, fear), { iris: '#5f8a86', look: [look[0] + k, look[1]], lid: Math.max(blink, lerp(.36, .02, fear)), low: lerp(.14, 0, fear), skin, dark: sh, ir: lerp(.56, .4, fear), pupil: lerp(.52, .36, fear) });
    at(s * 94, -64 + up + j * .5, () => draw(`M${-s * 66} ${14 - 20 * fear}Q${-s * 10} ${-34} ${s * 72} ${8 + 10 * fear}Q${s * 40} ${22} ${s * 8} ${12}Q${-s * 30} ${8} ${-s * 58} ${36 - 20 * fear}Z`, beard, 11), { r: s * (.02 + .1 * fear) });
  }
}
export function sweat(x, y, s = 1) { at(x, y, () => draw('M0 -30C12 -6 20 4 20 17A20 20 0 0 1 -20 17C-20 4 -12 -6 0 -30Z', '#9fd8e6', 8, () => draw(oval(-6, 16, 5, 9), '#fff', 0)), { s }); }
export function owner(t, { m, fear = 0, look = [0, 0], blinks = [], tilt = 0, drop = -1, shake = 0 }) {
  const br = sin(t * 2.4) * 5;
  // плечи и кардиган
  at(0, br, () => {
    draw('M-560 900C-560 560 -470 440 -300 380L-120 320H120L300 380C470 440 560 560 560 900Z', wool, 15, () => { g.fillStyle = wsh; g.fill(new Path2D('M130 300L330 380C520 450 580 600 580 920H300C340 700 300 480 130 300Z')); for (let i = -6; i < 7; i++) line(`M${i * 92} 380q${i * 5} 260 ${i * 8} 560`, 5, wsh, .7); });
    draw('M-150 320L0 640L150 320Z', '#1f4a4e', 13, () => { g.fillStyle = '#163538'; g.fill(new Path2D('M30 300L160 300L0 660Z')); });
    for (const s of [-1, 1]) draw(`M${s * 150} 300L${s * 236} 352L${s * 40} 920H${-s * 8}L${s * 4} 630Z`, '#a8741a', 13); draw(oval(6, 770, 17), '#4a2c10', 8);
  });
  at(0, 0, () => {
    for (const s of [-1, 1]) draw(oval(s * 206, 22, 40, 60, s * .15), s > 0 ? sh : skin, 13, () => line(`M${s * 200} -10q${s * 26} 24 ${s * 4} 60`, 7, sh));
    draw('M-200 60C-226 -170 -140 -330 0 -330C140 -330 226 -170 200 60C190 190 90 250 0 250C-90 250 -190 190 -200 60Z', skin, 14, () => { g.fillStyle = sh; g.fill(new Path2D('M120 -330C190 -200 180 60 120 260H260V-330Z')); draw(oval(-88, -262, 44, 20, -.5), '#efb890', 0); });
    for (const [y, w] of [[-98, 60], [-122, 44]]) line(`M${-w} ${y - 18 * fear}Q0 ${y - 16 - 22 * fear} ${w} ${y - 18 * fear}`, 7, sh);
    // ремешок и лупа на лбу
    draw('M-212 -132Q0 -218 212 -132L208 -178Q0 -262 -208 -178Z', '#4a2f1c', 11);
    at(62, -208, () => { draw(rect(-66, -20, 132, 40, 10), '#7a5a1c', 11); draw(oval(0, 0, 60), '#d9a22c', 13); draw(oval(0, 0, 41), '#4fb0ac', 10, () => { line('M-34 22L22 -34', 13, '#bff0ea'); line('M-10 34L34 -10', 7, '#bff0ea'); }); }, { r: .1 });
    // борода
    draw('M-204 28C-262 90 -286 210 -246 318C-226 350 -214 340 -206 372C-180 440 -132 430 -112 470C-74 520 -30 498 0 540C30 498 74 520 112 470C132 430 180 440 206 372C214 340 226 350 246 318C286 210 262 90 204 28C196 92 176 120 138 128C90 132 60 104 0 104C-60 104 -90 132 -138 128C-176 120 -196 92 -204 28Z', beard, 14, () => {
      g.fillStyle = bsh; g.fill(new Path2D('M150 60C210 200 120 420 20 560H320V40Z')); for (const [x, y, l] of [[-196, 170, 120], [-150, 260, 130], [-90, 330, 120], [-20, 370, 120], [70, 330, 120], [140, 240, 130], [196, 160, 120]]) line(`M${x} ${y}q${-x * .12 + 14} ${l * .5} ${-x * .06} ${l}`, 8, INK, .55); });
    mouth(0, 204 + 10 * m.o, m, { W: 66, H: 66, lip: 0 });
    draw('M0 128C-36 104 -96 122 -128 160C-148 186 -176 182 -190 168C-186 214 -132 232 -84 214C-46 202 -20 188 0 178C20 188 46 202 84 214C132 232 186 214 190 168C176 182 148 186 128 160C96 122 36 104 0 128Z', mus, 12, () => { g.fillStyle = beard; g.fill(new Path2D('M0 176C60 150 120 200 190 168V260H0Z')); });
    draw('M-40 34C-66 74 -66 126 -30 130C-10 144 10 144 30 130C66 126 66 74 40 34', skin, 12, () => { g.fillStyle = '#c9795a'; g.fill(oval(0, 118, 60, 26)); }); line('M-26 112q8 -9 16 0M10 112q8 -9 16 0', 8);
    ownerEyes(t, { fear, look, blink: blinkAt(t, blinks), shake }); if (drop >= 0) sweat(-172 - 14 * sin(drop * 3), -120 + 260 * drop, .9);
  }, { r: tilt });
}
