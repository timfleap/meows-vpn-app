// Тёмный вид: свет из черноты пятном, синева вместо красок; золотая струна дрожит на каждой ноте.
import { H, W, clamp, el, glow, out, path } from '../../04-zero-gravity/src/kit.js';
export const rings = (T, hits, k = 2.6) => hits.reduce((s, q) => T >= q ? Math.max(s, Math.exp(-(T - q) * k)) : s, 0);
export function grade(g, k, [x, y] = [540, 720], r = 1000, a = 0) { // k 0..1 — насколько кадр освещён, a — дрожь струны: она подсвечивает лица снизу
  g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = 'rgba(128,128,128,.38)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'soft-light'; g.fillStyle = '#ffffff66'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#b6bcf4'; g.fillRect(0, 0, W, H);
  const q = g.createRadialGradient(x, y, r * .1, x, y, r); q.addColorStop(0, '#ffffff'); q.addColorStop(.38, '#dcd6e6'); q.addColorStop(.66, '#4c4868'); q.addColorStop(1, '#04030a'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  const u = g.createLinearGradient(0, 1760, 0, 480); for (const [o, c] of [[0, '#000000'], [.285, '#d8a868'], [.5, '#6e5030'], [1, '#000000']]) u.addColorStop(o, c); g.fillStyle = u; g.globalCompositeOperation = 'color-dodge'; g.globalAlpha = .26 + .34 * a; g.fillRect(0, 480, W, 1280); g.globalCompositeOperation = 'screen'; g.globalAlpha = .1 + .16 * a; g.fillRect(0, 480, W, 1280);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1 - clamp(k); g.fillStyle = '#04030a'; g.fillRect(0, 0, W, H); g.restore();
}
export function string(g, T, hits, total, y = 1395) { // струна через весь кадр; искра бежит слева направо и показывает, сколько осталось
  const a = rings(T, hits), fade = clamp((T - .05) / .25) * clamp((total - T) / .35), last = hits.findLast(q => T >= q) ?? 0; if (fade <= 0) return; g.save(); g.globalAlpha = fade; const d = []; for (let x = -20; x <= W + 20; x += 12) { const u = x / W, s = Math.sin(Math.PI * clamp(u)) * (Math.sin(u * 9.4 - T * 30) * 20 + Math.sin(u * 22 + T * 47) * 8) * a; d.push(`${d.length ? 'L' : 'M'}${x} ${(y + s).toFixed(1)}`); }
  g.globalCompositeOperation = 'screen'; path(g, d.join(' '), null, `rgba(255,170,60,${.12 + .3 * a})`, 26); path(g, d.join(' '), null, `rgba(255,200,110,${.25 + .4 * a})`, 11); path(g, d.join(' '), null, '#fff0c8', 3.5 + 2 * a);
  const p = T / total * W, w = clamp((T - last) / .9); glow(g, p, y, 170, '#ffc870', .55 + .45 * a); el(g, p, y, 7 + 6 * a, 7 + 6 * a, '#fffaf0'); if (w < 1 && last) for (const s of [-1, 1]) glow(g, p + s * w * 700, y, 90, '#ffd890', .7 * (1 - w)); g.restore(); // от искры в обе стороны бегут волны
}
export function title(g, T) { // надпись в начале, тонкая и тихая
  const a = out(T, .1, .5) * (1 - out(T, 2.3, 2.85)); g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffe6b8'; g.shadowColor = '#ffb040'; g.shadowBlur = 34; g.letterSpacing = '9px'; g.font = '900 58px MB'; g.fillText('В ПРЕДЫДУЩЕЙ', 545, 300); g.fillText('СЕРИИ', 545, 376); g.restore();
}
