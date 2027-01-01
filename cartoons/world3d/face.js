// Лицо рисуется кистью на холсте и ложится на объёмную голову. Центр холста — середина лица, край — контур головы.
import { THREE, sat, lerp } from './util.js';
const INK = '#26151f', N = 640, H = N / 2, X = x => H + x * H, Y = y => H - y * H;
const el = (g, x, y, a, b, c, r = 0) => { g.beginPath(); g.ellipse(X(x), Y(y), Math.max(0, a * H), Math.max(0, b * H), r, 0, 7); g.fillStyle = c; g.fill(); };
const soft = (g, x, y, r, c, a) => { const q = g.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), r * H); q.addColorStop(0, c); q.addColorStop(1, c + '00'); g.globalAlpha = a; g.fillStyle = q; g.fillRect(0, 0, N, N); g.globalAlpha = 1; };
const line = (g, p, w, c = INK) => { g.beginPath(); g.moveTo(X(p[0]), Y(p[1])); p.length > 4 ? g.quadraticCurveTo(X(p[2]), Y(p[3]), X(p[4]), Y(p[5])) : g.lineTo(X(p[2]), Y(p[3])); g.lineWidth = w * H; g.strokeStyle = c; g.lineCap = 'round'; g.stroke(); };
export function face(o) {
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; let last = '';
  tx.draw = (p = {}) => {
    const { look = [0, 0], lid = 0, joy = 0, brow = 0, angle = 0, mouth = 0, smile = .2, wide = 0, tear = 0, teeth = 1, red = 0, wm = 1 } = p, key = [...look, lid, joy, brow, angle, mouth, smile, wide, tear, red, wm].map(v => v.toFixed(3)).join(); if (key === last) return; last = key;
    g.fillStyle = o.skin; g.fillRect(0, 0, N, N); soft(g, 0, .35, .8, o.lite ?? '#ffe9d6', .35); soft(g, 0, -1, .75, o.dark, .55); for (const s of [-1, 1]) { soft(g, s * .55, -.24, .27, '#f0604e', .42 * (o.blush ?? 1) + red * .3); soft(g, s * .33, .06, .27, o.dark, .5 + red * .3); }
    if (o.old) for (const s of [-1, 1]) { const w = o.dark2; line(g, [s * .5, .1, s * .6, .13, s * .66, .2], .016, w); line(g, [s * .5, .03, s * .6, .02, s * .68, .05], .016, w); line(g, [s * .17, -.12, s * .34, -.2, s * .5, -.09], .016, w); line(g, [s * .2, -.22, s * .36, -.3, s * .38, -.46], .02, w); line(g, [s * .05, .47, s * .22, .52, s * .42, .46], .016, w); line(g, [s * .05, .58, s * .2, .62, s * .36, .57], .014, w); }
    if (o.freckles) for (let i = 0; i < 9; i++) for (const s of [-1, 1]) el(g, s * (.3 + (i * .137 % .34)), -.14 - (i * .219 % .17), .014, .012, '#b0603c88');
    for (const s of [-1, 1]) {
      const ex = s * .31, ey = .05, a = .125 * (1 + wide * .12), b = .165 * (1 + wide * .2), up = lerp(1, -1, sat(lid)), lo = lerp(-1, -.1, sat(joy)); g.save(); g.beginPath();
      if (up - lo > .08) {
        const yy = k => ey + b * k; g.moveTo(X(ex - a), Y(lerp(ey, yy(lo), .15))); g.bezierCurveTo(X(ex - a * .8), Y(yy(up * 1.28)), X(ex + a * .8), Y(yy(up * 1.28)), X(ex + a), Y(lerp(ey, yy(lo), .15))); g.bezierCurveTo(X(ex + a * .8), Y(yy(lo * 1.28)), X(ex - a * .8), Y(yy(lo * 1.28)), X(ex - a), Y(lerp(ey, yy(lo), .15))); g.save(); g.clip(); g.fillStyle = '#fffaf2'; g.fillRect(0, 0, N, N); g.fillStyle = '#7a6a8a55'; g.fillRect(0, Y(ey + b * 1.3), N, b * H * .62);
        const ix = ex + look[0] * .055 - s * .014, iy = ey + look[1] * .06, r = .083; el(g, ix, iy, r, r * 1.12, INK); el(g, ix, iy, r * .84, r * .95, o.iris ?? '#5a3a24'); el(g, ix, iy - r * .35, r * .6, r * .5, (o.iris2 ?? '#9a6a3c') + 'bb'); el(g, ix, iy, r * .48, r * .54, '#120a12'); el(g, ix + .03, iy + .042, .028, .03, '#fff'); el(g, ix - .03, iy - .04, .013, .013, '#ffffffbb'); if (tear) { g.globalAlpha = tear * .8; el(g, ex, ey - b * .92, a, b * .3, '#dff2ff'); g.globalAlpha = 1; } g.beginPath(); g.restore();
        g.lineWidth = .016 * H; g.strokeStyle = INK + '99'; g.stroke(); g.beginPath(); g.moveTo(X(ex - a * 1.06), Y(lerp(ey, yy(lo), .15))); g.bezierCurveTo(X(ex - a * .8), Y(yy(up * 1.3)), X(ex + a * .8), Y(yy(up * 1.3)), X(ex + a * 1.06), Y(lerp(ey, yy(lo), .15))); g.lineWidth = .034 * H; g.strokeStyle = INK; g.lineCap = 'round'; g.stroke(); if (o.lash) line(g, [ex + s * a, ey + .02, ex + s * (a + .05), ey + .07], .028);
      } else line(g, [ex - a, ey - .01, ex, ey + (joy > .4 ? .13 : -.1), ex + a, ey - .01], .036);
      g.restore(); const by = .31 + brow * .08, bw = o.brow ?? .05; line(g, [ex - s * .13, by + angle * .07, ex + s * .02, by + .05, ex + s * .17, by - .02 - angle * .05], bw, o.browC ?? INK);
    }
    const my = -.45, w = (.16 + Math.max(0, smile) * .07) * wm; if (mouth > .06) { const h = .03 + mouth * .16, cu = smile * .08; const M = new Path2D(); M.moveTo(X(-w), Y(my + cu)); M.quadraticCurveTo(X(0), Y(my + cu * .2 + (smile > .5 ? -.012 : h * .7)), X(w), Y(my + cu)); M.bezierCurveTo(X(w * .9), Y(my - h * 1.5), X(-w * .9), Y(my - h * 1.5), X(-w), Y(my + cu)); M.closePath(); g.save(); g.fillStyle = '#4a1424'; g.fill(M); g.clip(M); el(g, 0, my - h * 1.15, w * .62, h * .5, '#e0636a'); if (teeth) { g.fillStyle = '#fffaf0'; g.fillRect(0, Y(my + .1), N, (.1 + h * .28) * H); } g.restore(); g.lineWidth = .026 * H; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(M); }
    else { line(g, [-w, my + smile * .07, 0, my - smile * .09, w, my + smile * .07], .03); line(g, [-.05, my - .1, 0, my - .115, .05, my - .1], .016, o.dark2); }
    tx.needsUpdate = true;
  };
  return tx;
}
