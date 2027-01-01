// Общее берём у «Второго ключа»: камера, свет, задник, руки. Здесь только своё: подпись-плашка и синхронные ноты.
export * from '../../40-second-key-1/src/kit.js';
import { box, el, glow, line, out, path, text } from '../../40-second-key-1/src/kit.js';
export const NOTES = [], useNotes = n => NOTES.splice(0, NOTES.length, ...n); // ноты серии кладёт main.js: рояль и героев берёт и следующая серия
export const down = (T, m) => { let k = 0; for (const [q, n] of NOTES) if (n === m && T > q - .05 && T < q + .42) k = Math.max(k, Math.min(1, (T - q + .05) / .05) * Math.min(1, (q + .42 - T) / .12)); return k; }; // насколько клавиша нажата
export const ring = (T, m) => { let k = 0; for (const [q, n] of NOTES) if (n === m && T >= q) k = Math.max(k, Math.exp(-(T - q) * 1.6)); return k; };
export const plate = (g, s, t, y = 300, w = 620, c = '#ffd23e', z = 84) => { const k = out(t, 0, .3); if (k <= 0) return; g.save(); g.translate(540, y); g.scale(1.25 - .25 * k, 1.25 - .25 * k); box(g, -w / 2, -66, w, 132, '#14101cd9', 16, c, 6); text(g, s, 0, 5, z, c); g.restore(); };
