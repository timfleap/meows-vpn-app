// Проигрыватель сериала: план -> туман и зерно -> субтитры (2–4 слова, текущее подсвечено, важные красные).
import { W, H, clamp, shake } from '../../04-zero-gravity/src/kit.js';
import { finish } from '../../06-last-call/src/atmo.js';
import { speak } from './mouth.js';
const SIZE = 76, FONT = `800 ${SIZE}px MB`, GAP = 20, Y = 1330;
function pages(g, ln) { // экраны по 2–4 слова: предложения не рвём без нужды, длинные делим поровну, слово-одиночка — только если звучит дольше 0,45 с
  if (ln.pg) return ln.pg; g.font = FONT; const S = [[]], out = []; for (const w of ln.words) { w.p = g.measureText(w.w).width; S.at(-1).push(w); if (/[.!?…]$/.test(w.w)) S.push([]); } if (!S.at(-1).length) S.pop();
  for (let i = 0; i < S.length; i++) { const c = S[i], n = S[i + 1]; if (n && (c.length + n.length <= 4 || c.length === 1 && n[0].t - c[0].t < .45)) { S[i + 1] = [...c, ...n]; continue; } const k = Math.ceil(c.length / 4); for (let j = 0; j < k; j++) out.push(c.slice(Math.ceil(j * c.length / k), Math.ceil((j + 1) * c.length / k))); } return ln.pg = out;
}
function sub(g, ln, T) {
  const P = pages(g, ln), i = Math.max(0, P.findLastIndex(p => T >= p[0].t - .08)), row = P[i], end = P[i + 1] ? P[i + 1][0].t - .08 : ln.end + .3, a = clamp((T - row[0].t + .08) / .1) * clamp((end - T) / .1), lines = [[]]; let c = 0; for (const w of row) { if (c && c + w.p > 880) { lines.push([]); c = 0; } lines.at(-1).push(w); c += w.p + GAP; }
  g.save(); g.font = FONT; g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round'; lines.forEach((L, j) => { let x = W / 2 - L.reduce((s, w) => s + w.p + GAP, -GAP) / 2; const y = Y + (j - (lines.length - 1) / 2) * 90; for (const w of L) { const on = T >= w.t - .04 && T < w.e + .06, past = T >= w.t - .04; g.globalAlpha = a * (past ? 1 : .55); g.shadowColor = '#000000cc'; g.shadowBlur = 22; g.strokeStyle = '#05060cdd'; g.lineWidth = 13; g.strokeText(w.w, x, y + 3); g.shadowBlur = 0; g.fillStyle = w.c === 'r' ? '#f2352d' : on ? '#ffd27a' : '#fff'; g.fillText(w.w, x, y); x += w.p + GAP; } }); g.restore();
}
export async function play({ film, timing }) {
  await Promise.all(['900 40px MB', '800 40px MB'].flatMap(f => [document.fonts.load(f, 'Привет'), document.fonts.load(f, 'Hi 09')])); const g = document.getElementById('c').getContext('2d'), list = timing.shots.map((s, i, a) => ({ ...s, end: a[i + 1]?.start ?? timing.total }));
  window.seek = T => {
    const s = list[list.findLastIndex(q => T >= q.start - 1e-6)], t = T - s.start, d = s.end - s.start, shot = film[s.id], own = timing.lines.filter(l => l.shot === s.id), live = own.findLast(l => T >= l.start - .06 && T < l.end + .3);
    const x = { T, t, d, A: n => (own[n]?.start ?? s.end) - s.start, Z: n => (own[n]?.end ?? s.end) - s.start, word: (n, w) => (own[n]?.words[w]?.t ?? s.end) - s.start, say: (who, k = 1) => speak(live?.who === who ? live : null, T, k) };
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#070b14'; g.fillRect(0, 0, W, H); if (!shot) throw Error('нет плана ' + s.id); g.save(); const q = shot.fear?.(x) || 0; if (q) g.translate(Math.sin(T * 13) * 3 * q, Math.cos(T * 11) * 3 * q); shot.draw(g, x); g.restore();
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; finish(g, Math.round(T * 30), shot.vig ?? .5, shot.low ?? .6); const cut = clamp(1 - t / .07) * .35; if (cut && !shot.hard) { g.fillStyle = `rgba(4,5,10,${cut})`; g.fillRect(0, 0, W, H); }
    if (live) sub(g, live, T);
  }; seek(0); window.ready = true;
}
