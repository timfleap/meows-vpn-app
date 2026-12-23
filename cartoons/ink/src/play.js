// Проигрыватель: план -> бумага и зерно -> субтитры. window.seek(t) рисует любой момент ролика.
import { C, H, W, clamp, fillAll, pen } from './pen.js';
import { hit, talk, twos } from './motion.js';
import { press } from './paper.js';
import { subtitle } from './type.js';
// plan: [[id, начало], ...], lines — реплики с временем слов, film — { id: { draw(g, ctx), shake, blur, vig, nosub } }
export async function play({ film, plan, total, lines, names = {} }) {
  await Promise.all(['900 40px SX', '40px RD'].flatMap(f => [document.fonts.load(f, 'Привет'), document.fonts.load(f, 'Hi 09')])); const cv = document.getElementById('c'), g = cv.getContext('2d'), buf = Object.assign(document.createElement('canvas'), { width: W, height: H }), b = buf.getContext('2d');
  const list = plan.map(([id, start], i) => ({ id, start, end: plan[i + 1]?.[1] ?? total })), all = lines.flatMap(l => l.words.map((w, i) => ({ who: l.who, w: [w.t, Math.min(l.words[i + 1]?.t - .05 || l.end, w.t + .7)] })));
  const paint = T => { const s = list.findLast(q => T >= q.start - 1e-6), t = T - s.start, shot = film[s.id], ctx = { T, t, d: s.end - s.start, p: twos(t), say: who => talk(twos(T), all.filter(q => q.who === who).map(q => q.w)), on: q => t - (q - s.start), shake: shot.shake ? hit(t - (shot.shake - s.start), shot.amp ?? 36) : [0, 0] }; pen.f = Math.floor(T * 8 + 1e-6); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; fillAll(g, C.ink); g.save(); shot.draw(g, ctx); g.restore(); return [s, shot]; };
  window.seek = T => {
    const s = list.findLast(q => T >= q.start - 1e-6), u = T - s.start, n = film[s.id].blur?.(u, s.end - s.start) ? 7 : 1; let shot;
    if (n > 1) { for (let i = 0; i < n; i++) { [, shot] = paint(Math.min(T + i / n / 45, s.end - .001)); b.globalAlpha = 1 / (i + 1); b.drawImage(cv, 0, 0); } g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(buf, 0, 0); } else [, shot] = paint(T); // смаз на быстрых наездах: среднее из 7 мгновений
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; press(g, shot.vig ?? 1); const ln = lines.findLast(l => T >= l.start - .06 && T < l.end + .3); if (ln && !shot.nosub) subtitle(g, ln, T, names[ln.who], shot.subY);
  };
  window.meta = { total, plan: list.map(s => [s.id, s.start, s.end]) }; seek(0); window.ready = true;
}
