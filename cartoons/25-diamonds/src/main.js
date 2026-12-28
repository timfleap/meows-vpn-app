import { g, W, H, IMG, cl } from './lib.js';
import { captions } from './captions.js';
import { over } from './shots.js';
const load = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('нет ' + u)); i.src = u; });
window.seek = async t => {
  const k = T.shots.findLastIndex(s => t >= s.start - 1e-6), s = T.shots[k], end = T.shots[k + 1]?.start ?? T.total, q = t - s.start, f = Math.round(t * 25);
  const bg = await load(`out/bg/${String(f).padStart(4, '0')}.jpg`); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const z = 1 + .09 * cl(1 - q / .18) ** 2; g.drawImage(bg, W / 2 * (1 - z), H / 2 * (1 - z), W * z, H * z);   // короткий «наезд» на склейке
  over[s.id]?.(q, end - s.start, t);
  const v = g.createLinearGradient(0, 1050, 0, 1500); v.addColorStop(0, 'rgba(4,8,20,0)'); v.addColorStop(.5, 'rgba(4,8,20,.5)'); v.addColorStop(1, 'rgba(4,8,20,0)'); g.fillStyle = v; g.fillRect(0, 1050, W, 450);
  captions(t); if (k && q < .12) { g.fillStyle = `rgba(255,240,215,${.35 * (1 - q / .12)})`; g.fillRect(0, 0, W, H); }
  const fin = cl((T.total - t) / .35); if (fin < 1) { g.fillStyle = `rgba(0,0,0,${1 - fin})`; g.fillRect(0, 0, W, H); }
};
(async () => { await Promise.all(['vault', 'bread', 'city', 'door', 'trader', 'gang', 'boxes', 'road', 'bag', 'lab', 'cell', 'gems'].map(async n => { IMG[n] = await load(`out/img/${n}.jpg`); })); await Promise.all([document.fonts.load('900 40px M', 'Абв'), document.fonts.load('900 40px M', 'abc123$'), document.fonts.load('800 40px M', 'Абв'), document.fonts.load('800 40px M', 'a1')]); window.ready = 1; })();
