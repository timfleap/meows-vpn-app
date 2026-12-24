// Проигрыватель ролика: план -> виньетка и зерно -> субтитры. play() ставит window.seek(t), который рисует любой момент.
import { W, H, clamp, ease, shake, text } from '../../04-zero-gravity/src/kit.js';
import { finish } from './atmo.js';
const COL = { n: '#ffffff', h: '#ffe0ae', l: '#a9e4ff', d: '#ff4552', r: '#ffffff' };
export function sub(g, ln, T, name, col = COL[ln.who]) { // слова появляются с голосом, над ними — кто говорит
  g.save(); const rows = [[]]; let c = 0; g.font = '800 64px MB'; for (const w of ln.words) { const s = w.w.toUpperCase(), p = g.measureText(s).width; if (c && c + p > 930) { rows.push([]); c = 0; } rows.at(-1).push({ ...w, s, p }); c += p + 18; } let pg = 0; for (let i = 2; i < rows.length; i += 2) if (T >= rows[i][0].t - .05) pg = i; const v = rows.slice(pg, pg + 2), a = clamp((ln.end + .35 - T) / .12); g.globalAlpha = a; g.lineJoin = 'round'; g.textBaseline = 'middle'; if (name) { g.font = '34px PM'; g.textAlign = 'center'; g.strokeStyle = '#000c'; g.lineWidth = 10; const y = 1420 - (v.length - 1) * 39 - 74; g.strokeText(name, W / 2, y); g.fillStyle = col; g.fillText(name, W / 2, y); }
  g.font = '800 64px MB'; g.textAlign = 'center'; v.forEach((row, i) => { let x = W / 2 - row.reduce((s, w) => s + w.p + 18, -18) / 2; const y = 1420 + (i - (v.length - 1) / 2) * 78; for (const w of row) { const t = T - w.t + .05; if (t > 0) { const j = ln.who === 'd' ? Math.sin(T * 60 + x) * 3 : 0; g.globalAlpha = a * clamp(t / .16); g.strokeStyle = '#04060cee'; g.lineWidth = 15; g.strokeText(w.s, x + w.p / 2 + j, y + 4); g.fillStyle = w.c === 'r' ? '#ff4552' : w.c === 'y' ? '#ffd24a' : col; g.fillText(w.s, x + w.p / 2 + j, y); } x += w.p + 18; } }); g.restore();
}
// hard — планы без затемнения на стыке, bare — планы со слабой виньеткой
export async function play({ film, timing, names, hard = [], bare = [] }) {
  await Promise.all(['900 40px MB', '800 40px MB', '40px PM'].flatMap(f => [document.fonts.load(f, 'Привет'), document.fonts.load(f, 'Hi 09')]));
  const g = document.getElementById('c').getContext('2d'), list = timing.shots.map((s, i, a) => ({ ...s, end: a[i + 1]?.start ?? timing.total }));
  window.seek = T => {
    const i = list.findLastIndex(s => T >= s.start - 1e-6), s = list[i], t = T - s.start, d = s.end - s.start, shot = film[s.id], own = timing.lines.filter(l => l.shot === s.id), A = n => (own[n]?.start ?? s.end) - s.start, word = (n, w) => (own[n]?.words[w]?.t ?? s.end) - s.start, ctx = { T, t, d, at: A, word };
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#04060a'; g.fillRect(0, 0, W, H); g.save(); const [sx, sy] = shot.shake ? shake(t - shot.shake(ctx), .7, 42) : [0, 0]; g.translate(sx, sy); shot.draw(g, ctx); g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; finish(g, Math.round(T * 30), bare.includes(s.id) ? .3 : 1);
    const big = shot.big?.(ctx); if (big) { g.save(); g.globalAlpha = ease(t, .2, .7) * .95; g.shadowColor = '#ff2a3a'; g.shadowBlur = 40; text(g, big, W / 2, 330, 190, '#fff'); if (shot.tag) text(g, shot.tag, W / 2, 470, 54, '#ff6a74'); g.restore(); } const cut = clamp(1 - t / .1) * .6; if (cut > 0 && !hard.includes(s.id)) { g.fillStyle = `rgba(0,0,0,${cut})`; g.fillRect(0, 0, W, H); }
    const ln = timing.lines.findLast(l => T >= l.start - .06 && T < l.end + .35); if (ln && !(ln.words.length === 1 && ln.who === 'h') && !shot.nosub) sub(g, ln, T, ln.name ?? names[ln.who]);
  };
  seek(0); window.ready = true;
}
