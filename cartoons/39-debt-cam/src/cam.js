// Камера: предметы стоят на разной глубине, отсюда параллакс, облёт и размытие вне фокуса.
export const W = 1080, H = 1920, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
export const ease = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
export const out = (t, a, b) => 1 - (1 - clamp((t - a) / (b - a))) ** 3;
export const layer = (w, h, f) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); f(c.getContext('2d')); return c; };
export const DUR = { ap: 46 }; // сила размытия
// c: {x, y, z, roll, focus}; предмет на глубине z виден в масштабе 1/(z - c.z)
export function place(g, c, x, y, z, draw, { blur = 1, extra = 0 } = {}) {
  const d = z - c.z; if (d < .12) return; const k = 1 / d, b = Math.min(38, DUR.ap * blur * Math.abs(k - 1 / Math.max(.12, c.focus - c.z)) + extra);
  g.save(); g.translate(540, 900); g.rotate(c.roll || 0); g.scale(k, k); g.translate(x - c.x, y - c.y); if (b > .8) g.filter = `blur(${b.toFixed(1)}px)`; draw(g, k); g.restore();
}
// смаз: несколько положений камеры за один кадр
const acc = document.createElement('canvas'); acc.width = W; acc.height = H; const ax = acc.getContext('2d');
export function smear(g, n, shot) { if (n < 2) return shot(g, 0); ax.globalCompositeOperation = 'source-over'; for (let i = 0; i < n; i++) { g.save(); g.fillStyle = '#05060e'; g.fillRect(0, 0, W, H); shot(g, (i / n - .5) / 30); g.restore(); ax.globalAlpha = 1 / (i + 1); ax.drawImage(g.canvas, 0, 0); } ax.globalAlpha = 1; g.drawImage(acc, 0, 0); }
