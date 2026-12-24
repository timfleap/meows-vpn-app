// Проигрыватель сериала: план -> туман -> виньетка и зерно -> титр -> субтитры «Последнего звонка» (кто говорит, слова с голосом, важные красные).
import { W, H, clamp, ease, lg, text } from '../../04-zero-gravity/src/kit.js';
import { finish, fog } from '../../06-last-call/src/atmo.js';
import { sub } from '../../06-last-call/src/player.js';
import { speak } from './mouth.js';
const WHO = { sergey: ['СЕРГЕЙ', '#ffe0ae'], lena: ['ЛЕНА', '#a9e4ff'], anya: ['АНЯ', '#ffffff'], kostya: ['КОСТЯ', '#ffffff'], misha: ['МИША', '#ffffff'], n: ['', '#ffffff'], w: ['???', '#ff4552'] };
export async function play({ film, timing }) {
  await Promise.all(['900 40px MB', '800 40px MB', '40px PM'].flatMap(f => [document.fonts.load(f, 'Привет'), document.fonts.load(f, 'Hi 09')])); const g = document.getElementById('c').getContext('2d'), list = timing.shots.map((s, i, a) => ({ ...s, end: a[i + 1]?.start ?? timing.total }));
  window.seek = T => {
    const s = list[list.findLastIndex(q => T >= q.start - 1e-6)], t = T - s.start, d = s.end - s.start, shot = film[s.id], own = timing.lines.filter(l => l.shot === s.id), live = own.findLast(l => T >= l.start - .06 && T < l.end + .3);
    const x = { T, t, d, A: n => (own[n]?.start ?? s.end) - s.start, Z: n => (own[n]?.end ?? s.end) - s.start, word: (n, w) => (own[n]?.words[w]?.t ?? s.end) - s.start, say: (who, k = 1) => speak(live?.who === who ? live : null, T, k) };
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#070b14'; g.fillRect(0, 0, W, H); if (!shot) throw Error('нет плана ' + s.id); g.save(); const q = shot.fear?.(x) || 0; if (q) g.translate(Math.sin(T * 13) * 3 * q, Math.cos(T * 11) * 3 * q); shot.draw(g, x); g.restore();
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; if (shot.fog !== 0) fog(g, T, shot.mist ?? '#8fb0d8', shot.fog ?? .22, 900, 1920, 3.2, 50); finish(g, Math.round(T * 30), shot.vig ?? 1, shot.low ?? .85); if (shot.big) { g.save(); g.globalAlpha = ease(t, .15, .5) * (1 - ease(t, d - .6, d - .25)) * .95; g.fillStyle = lg(g, 0, 0, 0, 720, '#04060af0', '#04060acc', '#04060a00'); g.fillRect(0, 0, W, 720); g.shadowColor = '#ff2a3a'; g.shadowBlur = 40; text(g, shot.big, W / 2, 330, 170, '#fff'); text(g, shot.tag, W / 2, 462, 54, '#ff6a74'); g.restore(); } const cut = clamp(1 - t / .1) * .6; if (cut && !shot.hard) { g.fillStyle = `rgba(4,5,10,${cut})`; g.fillRect(0, 0, W, H); }
    if (live) sub(g, live, T, ...WHO[live.who]);
  }; seek(0); window.ready = true;
}
