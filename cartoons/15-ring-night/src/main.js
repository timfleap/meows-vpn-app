// Режиссура: десять планов на готовые голоса. Проигрыватель, туман и субтитры — от «Последнего звонка».
import { W, H, at, box, cam, clamp, ease, el, glow, lerp, lg, line, out, path, rg } from '../../04-zero-gravity/src/kit.js';
import { beam, dark, dust, flash, fog, glitch, lit, rain } from '../../06-last-call/src/atmo.js';
import { play } from '../../06-last-call/src/player.js';
import { viseme } from '../../14-ring/src/face.js';
import timing from '../out/timing.js';
import { client, owner, zoya } from './cast.js';
import { carFront } from './car.js';
import { coffin, gold, slide, spark } from './ring.js';
import { behind, desk, front } from './shop.js';
import { street, through } from './street.js';
const tint = (g, c, a = 1) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.globalAlpha = a; g.fillStyle = c; g.fillRect(0, 0, W, H); g.restore(); };
const lips = (who, T) => { const m = viseme(timing.words[who], T); return clamp(m.o ?? 0); }, wink = (T, ...q) => q.some(a => T >= a && T < a + .11), push = (g, t, d, a, b, x = 540, y = 800) => cam(g, x, y, lerp(a, b, t / d), 0, y);
const ownerShot = (g, t, T, o, z, y = 830) => { behind(g, t); lit(g, c => at(c, 540, y, () => owner(c, t, o), Math.sin(t * 1.3) * .015, z), { rim: '#ffc27a', dx: -8, dy: -5, a: .85 }); tint(g, '#cdb9b4'); glow(g, 540, 1500, 900, '#ff9a3a', .2); };
const clientShot = (g, t, o, z, fl = 0, y = 830) => { front(g, t, fl); lit(g, c => at(c, 560, y, () => client(c, t, o), Math.sin(t * 1.1) * .02 + (o.lean ?? 0), z), { rim: '#ffc98a', dx: 7, dy: -6, a: .8 }); desk(g, 1560); tint(g, '#b9c6cc'); glow(g, 540, 300, 900, '#ffc46a', .16); };
const film = {
  lens: { draw(g, { t, d, T }) { g.save(); push(g, t, d, 1, 1.12, 600, 800); behind(g, t); const face = (c, z, x, y) => at(c, x, y, () => owner(c, t, { fear: .25 + .5 * ease(t, .5, .8), look: [.05, .3], blink: wink(T, .34) }), 0, z); lit(g, c => face(c, 3, 460, 900), { rim: '#ffc27a', dx: -8, dy: -5, a: .8 }); tint(g, '#a89a9c');
    const X = 601, Y = 790, R = 290; g.save(); g.beginPath(); g.arc(X, Y, R, 0, 7); g.clip(); face(g, 6.2, X - 47 * 6.2, Y + 34 * 6.2); g.globalAlpha = .75; gold(g, X + 4, Y + 24, .3, .75); g.globalAlpha = 1; glow(g, X + 4, Y + 24, 130, '#ffd060', .8); path(g, `M${X - 230} ${Y - 90} Q${X - 160} ${Y - 220} ${X - 30} ${Y - 252} L${X - 10} ${Y - 214} Q${X - 130} ${Y - 180} ${X - 194} ${Y - 76} Z`, '#ffffff33'); g.restore();
    el(g, X, Y, R + 14, R + 14, null, 0, '#140d0a', 46); el(g, X, Y, R + 16, R + 16, null, 0, lg(g, X - R, Y - R, X + R, Y + R, '#ffe2a0', '#b07a2a', '#5a3410', '#d9a24a'), 26); line(g, [[X + 214, Y + 224], [X + 560, Y + 640]], '#1a0f0b', 74); line(g, [[X + 210, Y + 216], [X + 550, Y + 626]], '#6a4022', 40); g.restore(); glow(g, 600, 800, 700, '#ffb45a', .18); } },
  street: { draw(g, { t, d, T }) { const fl = flash(T, 2.1), k = ease(t, -.3, d + .1); g.save(); push(g, t, d, 1.02, 1.2, 620, 960); street(g, T, { fl, k }); g.restore(); if (fl) glow(g, 170, 180, 1500, '#bcd8ff', .4 * fl); } },
  slide: { draw(g, { t, d }) { g.save(); push(g, t, d, 1, 1.12, 540, 1000); slide(g, t, ease(t, .08, .92)); g.restore(); dust(g, t, 40, '#ffe2b8', .5); } },
  coffin: { draw(g, { t, d }) { g.save(); push(g, t, d, 1.1, 1.32, 590, 950); coffin(g, t, ease(t, -.1, .26)); g.restore(); tint(g, '#a9b4cc'); const u = (t - .2) / .6; if (u > 0 && u < 1) spark(g, 590, 930, Math.sin(u * Math.PI)); fog(g, t, '#cfdcf0', .3, 700, 1920); const w = 1 - ease(t, 0, .22); if (w) { g.fillStyle = `rgba(255,244,220,${w * .85})`; g.fillRect(-100, -100, W + 200, H + 200); } } },
  ask: { draw(g, { t, d, T }) { g.save(); push(g, t, d, 1, 1.07); clientShot(g, t, { mouth: lips('client', T) * .95, look: [0, .1], blink: wink(T, 5.12, 6.25), smile: ease(t, .9, 1.15), lean: -.03 * ease(t, .2, .5) }, 2.05); g.restore(); dust(g, t, 30, '#ffe2b8', .4); } },
  fear: { shake: () => .02, draw(g, { t, d, T }) { const f = ease(T, 6.6, 6.9); g.save(); push(g, t, d, 1, 1.13); ownerShot(g, t, T, { fear: .2 + .8 * f, mouth: lips('owner', T) * .95, look: [Math.sin(t * 9) * .06, .5 * (1 - f)] }, 2.4); g.restore(); } },
  wife: { draw(g, { t, d, T }) { const up = out(T, 8.08, 8.4) * (1 - ease(T, 9, 9.3)), p = out(T, 9.14, 9.5); g.save(); push(g, t, d, 1, 1.08); clientShot(g, t, { mouth: lips('client', T) * .95, shrug: up, thumb: p, look: [lerp(0, -.75, p), .05], blink: wink(T, 8.6, 9.18), smile: .5, lean: -.05 * p }, 1.95); g.restore(); dust(g, t, 30, '#ffe2b8', .4); } },
  window: { draw(g, { t, d }) { const fl = flash(t, .62) * .75; g.save(); push(g, t, d, 1.05, 1.75, 645, 1160); through(g, t, { fl }); g.restore(); for (let i = 0; i < 46; i++) { const q = Math.sin(i * 91.7) * 9999 % 1, r = Math.abs(q), x = (i * 137) % 1080, y = ((i * 311) % 1920 + t * (i % 5 ? 12 : 420) * (.5 + r)) % 1920, s = 4 + r * 11; el(g, x, y, s, s * 1.25, '#0a162a55'); el(g, x - s * .3, y - s * .4, s * .45, s * .45, '#e6f4ffaa'); } box(g, -40, -40, 110, 2000, '#120b0a'); box(g, 1010, -40, 110, 2000, '#120b0a'); line(g, [[70, 0], [70, 1920]], '#6a4026', 6); line(g, [[1010, 0], [1010, 1920]], '#6a4026', 6); } },
  car: { draw(g, { t, d, T }) { const F = [11.95, 12.98], dead = T >= 12.98 && T < 13.16 ? 1 : 0, fl = Math.max(flash(T, ...F), dead * .85); g.save(); push(g, t, d, 1, 1.36, 540, 760); carFront(g, T, { fl, dead, seen: ease(T, 11.6, 12.4), finger: out(T, 12.3, 12.75), look: [0, 0] }); g.restore(); if (dead) glitch(g, T, .35); } },
  eyes: { draw(g, { t, d, T }) { const k = t / d, half = (pts, fn) => { g.save(); g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.clip(); fn(); g.restore(); };
    half([[0, 0], [W, 0], [W, 900], [0, 970]], () => { g.fillStyle = '#0a1424'; g.fillRect(0, 0, W, 1000); lit(g, c => at(c, 540, 640, () => zoya(c, t, { fear: .1, blink: wink(T, 14.2) }), 0, 4.6 + k * .5), { rim: '#a9d0ff', dx: 8, dy: -5, a: .8, shade: 'rgba(60,96,140,.34)' }); rain(g, t, 60, .3); });
    half([[0, 970], [W, 900], [W, H], [0, H]], () => { g.fillStyle = '#1a0f0c'; g.fillRect(0, 880, W, 1100); lit(g, c => at(c, 540 + Math.sin(t * 83) * 4, 1560 + Math.sin(t * 67) * 3, () => owner(c, t, { fear: 1, mouth: .2, look: [Math.sin(t * 9) * .1, 0] }), 0, 4.2 + k * .5), { rim: '#ffb870', dx: -8, dy: -5, a: .8 }); });
    line(g, [[-20, 971], [1100, 899]], '#05060b', 26); line(g, [[-20, 971], [1100, 899]], '#ff4552', 5); glow(g, 540, 935, 500, '#ff3040', .35); } },
  end: { draw(g) { g.fillStyle = '#000'; g.fillRect(-100, -100, W + 200, H + 200); } },
};
play({ film, timing, names: { h: 'ХОЗЯИН', l: 'КЛИЕНТ' }, hard: Object.keys(film), bare: ['lens', 'car'] });
