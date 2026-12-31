// Камера: предметы стоят на разной глубине, отсюда параллакс, облёт и размытие вне фокуса.
export const W = 1080, H = 1920, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
export const ease = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
export const out = (t, a, b) => 1 - (1 - clamp((t - a) / (b - a))) ** 3;
export const layer = (w, h, f) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); f(c.getContext('2d')); return c; };
export const DUR = { ap: 46, min: 1 }; // сила размытия
const M = 80, A = layer(W + 170, H + 170, () => {}).getContext('2d'), B = layer(W + 170, H + 170, () => {}).getContext('2d');
// c: {x, y, z, roll, focus}; предмет на глубине z виден в масштабе 1/(z - c.z)
export function place(g, c, x, y, z, draw, { blur = 1, extra = 0, screen = 0 } = {}) {
  const d = z - c.z; if (d < .12) return; const k = 1 / d, b = Math.min(38, DUR.ap * blur * Math.abs(k - 1 / Math.max(.12, c.focus - c.z)) + extra);
  const go = q => { q.translate(540, 900); q.rotate(c.roll || 0); q.scale(k, k); q.translate(x - c.x, y - c.y); draw(q, k); };
  const n = Math.max(DUR.min, b < 2.5 ? 1 : Math.min(8, b / 1.6)); if (n === 1 && b <= .8) { g.save(); go(g); g.restore(); return; }
  // размытое считаем на уменьшенной копии: быстрее в n² раз, глазу не видно
  const w = Math.ceil((W + 2 * M) / n), h = Math.ceil((H + 2 * M) / n); for (const q of [A, B]) { q.setTransform(1, 0, 0, 1, 0, 0); q.filter = 'none'; q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w + 2, h + 2); }
  A.save(); A.scale(1 / n, 1 / n); A.translate(M, M); go(A); A.restore(); B.filter = b > .4 ? `blur(${(b / n).toFixed(2)}px)` : 'none'; B.drawImage(A.canvas, 0, 0, w, h, 0, 0, w, h); B.filter = 'none';
  g.save(); g.imageSmoothingQuality = 'high'; if (screen) g.globalCompositeOperation = 'screen'; g.drawImage(B.canvas, 0, 0, w, h, -M, -M, w * n, h * n); g.restore();
}
// смаз: несколько положений камеры за один кадр
const acc = document.createElement('canvas'); acc.width = W; acc.height = H; const ax = acc.getContext('2d');
export function smear(g, n, shot) { if (n < 2) return shot(g, 0); DUR.min = 2; ax.globalCompositeOperation = 'source-over'; for (let i = 0; i < n; i++) { g.save(); g.fillStyle = '#05060e'; g.fillRect(0, 0, W, H); shot(g, (i / n - .5) / 30); g.restore(); ax.globalAlpha = 1 / (i + 1); ax.drawImage(g.canvas, 0, 0); } ax.globalAlpha = 1; DUR.min = 1; g.drawImage(acc, 0, 0); }
