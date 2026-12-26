// Режиссура светлой версии. Тайминги и голоса — от первой «Кольца», субтитры — от «Последнего звонка».
import { W, H, at, cam, clamp, ease, el, glow, lerp, lg, line, out, path } from '../../04-zero-gravity/src/kit.js';
import { beam, dust, flash, lit } from '../../06-last-call/src/atmo.js';
import { sub } from '../../06-last-call/src/player.js';
import { spark, gold } from '../../15-ring-night/src/ring.js';
import { viseme } from '../../14-ring/src/face.js';
import timing from '../../15-ring-night/out/timing.js';
import { client, owner, portrait } from './cast.js';
import { carFront } from './car.js';
import { INK } from './face.js';
import { memory, slide } from './ring.js';
import { behind, desk, front } from './shop.js';
import { street, through } from './street.js';
const lips = (who, T) => clamp((viseme(timing.words[who], T).o ?? 0) * .95), wink = (T, ...q) => q.some(a => T >= a && T < a + .11), push = (g, k, a, b, x = 540, y = 800) => cam(g, x, y, lerp(a, b, k), 0, y);
const master = (g, t, o, z = 2.35, y = 850, x = 540) => { behind(g, t); lit(g, c => at(c, x, y, () => owner(c, t, { side: -1, ...o }), Math.sin(t * 1.3) * .015 + (o.lean ?? 0), z), { rim: '#fff0c0', dx: 7, dy: -5, a: .6 }); };
const guest = (g, t, o, z = 1.98) => { front(g, t); lit(g, c => at(c, 560, 850, () => client(c, t, o), Math.sin(t * 1.1) * .02 + (o.lean ?? 0), z), { rim: '#fff0c0', dx: -7, dy: -5, a: .6 }); desk(g, 1580); dust(g, t, 30, '#fff6dc', .6); };
const film = {
  lens(g, { t, k, T }) { push(g, k, 1, 1.12, 600, 800); behind(g, t); const o = { fear: .1 + .4 * ease(t, .5, .8), look: [.05, .3], blink: wink(T, .34), side: -1 }, f = (c, z, x, y) => at(c, x, y, () => owner(c, t, o), 0, z); lit(g, c => f(c, 3, 460, 900), { rim: '#fff0c0', dx: 7, dy: -5, a: .6 }); const X = 601, Y = 790, R = 290;
    g.save(); g.beginPath(); g.arc(X, Y, R, 0, 7); g.clip(); f(g, 6.2, X - 47 * 6.2, Y + 34 * 6.2); g.globalAlpha = .9; gold(g, X + 4, Y + 24, .3, .75); g.globalAlpha = 1; path(g, `M${X - 230} ${Y - 90} Q${X - 160} ${Y - 220} ${X - 30} ${Y - 252} L${X - 10} ${Y - 214} Q${X - 130} ${Y - 180} ${X - 194} ${Y - 76} Z`, '#ffffff88'); g.restore(); el(g, X, Y, R + 14, R + 14, null, 0, INK, 44); el(g, X, Y, R + 14, R + 14, null, 0, lg(g, X - R, Y - R, X + R, Y + R, '#fff0b0', '#e0a03c', '#a8682a', '#ffd070'), 30); line(g, [[X + 214, Y + 224], [X + 560, Y + 640]], INK, 74); line(g, [[X + 214, Y + 224], [X + 560, Y + 640]], '#b8683a', 58); },
  street(g, { t, d, k, T }) { push(g, k, 1.02, 1.18, 620, 960); street(g, T, { k: ease(t, -.3, d + .1) }); },
  slide(g, { t, k }) { push(g, k, 1, 1.12, 540, 1000); slide(g, t, ease(t, .08, .92)); dust(g, t, 40, '#fff6dc', .6); },
  coffin(g, { t, k }) { push(g, k, 1.02, 1.26, 470, 900); memory(g, t); const u = (t - .18) / .6; if (u > 0 && u < 1) spark(g, 250, 640, Math.sin(u * Math.PI) * .8); },
  ask(g, { t, k, T }) { push(g, k, 1, 1.07); guest(g, t, { mouth: lips('client', T), look: [0, .1], blink: wink(T, 5.12, 6.25), smile: .2 + .7 * ease(t, .75, 1), brow: ease(T, 5.6, 5.9), lean: -.03 * ease(t, .2, .5) }, 2.05); },
  fear(g, { t, k, T }) { const f = ease(T, 6.6, 6.9); push(g, k, 1, 1.13); master(g, t, { fear: .1 + .75 * f, mouth: lips('owner', T), look: [0, .5 * (1 - f)] }, 2.4); },
  wife(g, { t, k, T }) { const up = out(T, 8.08, 8.4) * (1 - ease(T, 9, 9.3)), p = out(T, 9.14, 9.5); push(g, k, 1, 1.08); guest(g, t, { mouth: lips('client', T), shrug: up, thumb: p, look: [lerp(0, -.75, p), .05], blink: wink(T, 8.6, 9.18), smile: .7, brow: up, lean: -.05 * p }); },
  window(g, { t, k }) { g.save(); push(g, k, 1.05, 1.75, 645, 1160); through(g, t, { k: .35 + .5 * ease(t, .4, 1) }); g.restore(); for (let i = 0; i < 40; i++) { const r = Math.abs(Math.sin(i * 91.7) * 9999 % 1), x = (i * 137) % 1080, y = ((i * 311) % 1920 + t * (i % 5 ? 12 : 300) * (.5 + r)) % 1920, s = 4 + r * 10; el(g, x, y, s, s * 1.25, '#ffffff55', 0, '#8a6a5055', 1.5); el(g, x - s * .3, y - s * .4, s * .45, s * .45, '#fff'); } for (const x of [-50, 1010]) { g.fillStyle = '#fff0d0'; g.fillRect(x, -50, 120, 2020); line(g, [[x < 0 ? 70 : 1010, -50], [x < 0 ? 70 : 1010, 1970]], INK, 7); } },
  car(g, { k, T }) { push(g, k, 1, 1.3, 540, 760); carFront(g, T, { glare: 1 - ease(T, 11.75, 12.15), fl: flash(T, 11.95) * .6, finger: out(T, 12.3, 12.75), smile: .25 + .6 * ease(T, 12.6, 13), wink: T > 12.98 && T < 13.24 ? 1 : 0, brow: .5 * ease(T, 12.8, 13), look: [0, 0] }); },
  eyes(g, { t, k, T }) { push(g, k, 1, 1.1, 540, 800); const u = ease(t, .5, .72); master(g, t, { fear: .35 + .6 * u, mouth: .28 * u, look: [lerp(-.5, 0, u), lerp(.9, 0, u)], blink: wink(T, 13.98), lean: lerp(-.05, 0, u) }, 2.3, 760, 590); lit(g, c => { portrait(c, 330, 1370, .84, t, -.1); for (let i = 0; i < 4; i++) { const p = [[560, 1370 + i * 52], [500, 1366 + i * 52]]; line(c, p, INK, 56); line(c, p, i % 2 ? '#f2b98c' : '#ffdcb4', 46); } path(c, 'M546 1330 C640 1320 700 1400 690 1500 L800 1980 L560 1980 L540 1560 Z', lg(c, 540, 0, 800, 0, '#f3e6cc', '#dcc49e'), INK, 6); }, { rim: '#fff0c0', dx: 6, dy: -5, a: .5 }); },
};
await Promise.all(['900 40px MB', '800 40px MB', '40px PM'].flatMap(f => [document.fonts.load(f, 'Привет'), document.fonts.load(f, 'Hi 09')]));
const g = document.getElementById('c').getContext('2d'), list = timing.shots.map((s, i, a) => ({ ...s, end: a[i + 1]?.start ?? timing.total })), names = { h: 'ХОЗЯИН', l: 'КЛИЕНТ' };
window.seek = T => {
  const s = list.findLast(q => T >= q.start - 1e-6); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); if (!film[s.id]) return;
  const t = T - s.start, d = s.end - s.start; g.save(); film[s.id](g, { T, t, d, k: t / d }); g.restore(); const v = g.createRadialGradient(540, 850, 640, 540, 900, 1300); v.addColorStop(0, '#5a2a1000'); v.addColorStop(1, '#5a2a1066'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  const ln = timing.lines.findLast(l => T >= l.start - .06 && T < l.end + .35); if (ln) sub(g, ln, T, names[ln.who], ln.who === 'h' ? '#fff3d6' : '#c8f2ff');
};
seek(0); window.ready = true;
