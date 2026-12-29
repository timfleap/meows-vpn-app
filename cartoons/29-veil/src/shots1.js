// Деньги на свадебном платье, джип под дождём, двое за мокрым стеклом, условие, фата опускается.
import { H, W, at, box, clamp, ease, el, glow, lerp, lg, line, out, path } from '../../04-zero-gravity/src/kit.js';
import { INK } from '../../warm/src/head.js';
import { arm, grip, tube } from '../../warm/src/body.js';
import { rim, warm } from '../../warm/src/light.js';
import { dark, jolt, push } from '../../27-censor-3/src/base.js';
import { Y0, along, rain, sky } from './bosphorus.js';
import { car, spray } from './car.js';
import { emir, FA, leyla, sleeve, TAN } from './people.js';
import { flip, floor, fx, layer, stamp } from './gl.js';
import { cash, lap, laceHand, manHand, passing, ring, seat, bolt, zoomAll } from './props.js';
import { house } from './house.js';
export const NIGHT = { rim: '#a8c8ff', a: .9 };
const tear = (q, u) => { if (u <= 0) return; line(q, [[-62, 6], [-66, 10 + u * 110]], '#dff0ff88', 6); el(q, -67, 14 + u * 116, 10, 14, '#c8e8ff', 0, '#5a8ab0', 3); };
export default {
  money(g, { t, T }) { // пачка за пачкой ложатся на кружево
    const h1 = .46, h2 = .98; g.save(); g.translate(0, jolt(t - h1, 9, .2) + jolt(t - h2, 12, .25)); push(g, 1.02 + t * .035, 540, 900); seat(g, T);
    rim(g, q => at(q, 520, 590, () => { leyla(q, { T, look: [.05, t < .75 ? .75 : .1], sad: .9 }); tear(q, clamp((t - .2) / 1)); }, 0, 1.42), NIGHT); lap(g); rim(g, q => { tube(q, 'M214 960 C120 1090 70 1220 206 1310', 104, sleeve.lace); tube(q, 'M826 960 C930 1090 1010 1230 880 1322', 104, sleeve.lace); laceHand(q, 236, 1336, -.9, -1); laceHand(q, 850, 1346, .9, 1); }, NIGHT);
    at(g, 520, 1330, () => cash(g, 1.04), .03); if (t >= h1) at(g, 566, 1236, () => cash(g, 1.04), -.05); if (t >= h2) at(g, 528, 1142, () => cash(g, 1.04), .04);
    const n = t < h1 + .2 ? 0 : 1, h = [h1, h2][n], X = [566, 528][n], Y = [1236, 1142][n], u = 1 - clamp((h - t) / .24), away = ease(t, h + .04, h + .3), dy = -(1 - u * u) * 230 - away * 120, dx = away * 420 + (1 - u) * 120; // рука опускает пачку и уходит за новой
    if (t < h) at(g, X + dx, Y + dy, () => cash(g, 1.04), -.08); rim(g, q => manHand(q, [1560, Y + dy - 160], [1330 + dx, Y + dy - 20], [X + dx + 300, Y + dy - 6], .05, 1.12), { rim: '#ffc890' }); g.restore();
    warm(g, T, { x: 150, y: 260, amb: '#8a80b4', c: '#ffc890', a: .55 }); const L = (T * 1.6) % 1; glow(g, lerp(1300, -300, L), 700, 700, '#ffb060', .3); rain(g, T, { n: 0 });
  },
  ride(g, { t, T }) { // свадебный джип летит по мокрой набережной, фату зажало дверью
    const d = 40 + T * 15, bob = Math.sin(T * 13) * 4 + Math.sin(T * 21) * 2.5, cx = 540 + Math.sin(T * 1.7) * 16, cy = 1345; sky(g); glow(g, 540, 700, 620, '#ff8ab0', .16); along(g, d);
    floor(g, Y0, r => { r.save(); r.translate(0, Y0 * 2); r.scale(1, -1); sky(r); r.restore(); along(r, d, -1); flip(r, cx, cy, q => { q.translate(cx, cy); car(q, T, d, { bob, veil: 0 }); }); }, { T, z: d, kind: 0, pud: .5, lum: 1.12 });
    g.save(); g.globalCompositeOperation = 'multiply'; const S = g.createRadialGradient(cx, 0, 30, cx, 0, 460); S.addColorStop(0, '#07071a'); S.addColorStop(.6, '#2a2a48'); S.addColorStop(1, '#ffffff'); g.translate(0, cy + 8); g.scale(1, .16); g.fillStyle = S; g.fillRect(cx - 460, -460, 920, 920); g.restore(); // широкая мягкая тень под днищем
    for (const s of [-1, 1]) el(g, cx + s * 248, cy + 3, 74, 13, '#04040ccc'); for (const s of [-1, 1]) spray(g, cx + s * 262, cy + 6, T + s, 1.15, 7 + s); rim(g, q => at(q, cx, cy, () => car(q, T, d, { bob }), 0, 1.02), { rim: '#ffcf9a', dx: -4, dy: -5, a: .7 }); for (const s of [-1, 1]) spray(g, cx + s * 300, cy + 30, T * 1.1 + s * 3, .85, 17 + s);
    glow(g, cx, cy + 150, 620, '#ff2a30', .22); rain(g, T, { n: 190, a: .55, tilt: .06 }); zoomAll(g, 1.05 + t * .05, 540, 1050, jolt(t, 6, .2), Math.sin(T * 2) * .006);
  },
  pair(g, { t, T }) { // они внутри, стекло в каплях
    const a = layer('win', x => { seat(x, T); passing(x, T, 200, 900, { v: 500, n: 9, R: 60, a: .5, seed: 9 }); rim(x, q => at(q, 800, 800, () => emir(q, { dir: -1, look: [t < .7 ? .3 : -.6, 0], rage: .12 }), .02, 1.35), { rim: '#ffb878' }); rim(x, q => at(q, 330, 850, () => leyla(q, { T, look: [.5, .35], sad: 1 }), -.02, 1.3), NIGHT); warm(x, T, { x: 1000, y: 200, amb: '#8c84ba', c: '#ffb870', a: .5 }); const L = (T * 1.25) % 1; glow(x, lerp(1500, -400, L), 650, 800, '#ffc070', .5); });
    stamp(g, fx('GLASS', a, { T: T + 9, p: [1.25, 2.1, 1.35, 0] })); stamp(g, layer('wipe', x => { x.filter = 'blur(60px)'; for (const [X, Y, w, h] of [[345, 850, 165, 200], [815, 800, 150, 210]]) el(x, X, Y, w, h, '#fff'); x.filter = 'none'; x.globalCompositeOperation = 'source-in'; x.globalAlpha = .9; x.drawImage(a, 0, 0); })); // напротив лиц стекло почти чистое: капли не уродуют рот и глаза
    g.save(); g.globalCompositeOperation = 'screen'; path(g, `M${200 - t * 90} 0 h170 L${60 - t * 90} 1920 h-170 Z M${470 - t * 90} 0 h60 L${220 - t * 90} 1920 h-60 Z`, '#cfe0ff16'); g.restore();
    path(g, 'M-20 -20 H1100 V1940 H-20 Z M56 124 V1660 H1026 V124 Q1024 70 980 70 H120 Q60 70 56 124 Z', lg(g, 0, 0, W, H, '#3a4054', '#14161e', '#2a2e3c', '#0c0d12')); path(g, 'M56 1660 V124 Q60 70 120 70 H980 Q1024 70 1026 124 V1660', null, '#05060a', 16); path(g, 'M20 1668 H1070', null, '#05060a', 30); path(g, 'M20 1662 H1070', null, '#cfd8ec', 7); box(g, 700, 1752, 250, 58, lg(g, 0, 1752, 0, 1810, '#e4eaf6', '#6a7288', '#c8d0e4'), 28, INK, 7); rain(g, T, { n: 60, a: .35 }); zoomAll(g, 1.04 + t * .06, 560, 800);
  },
  rule(g, { t, T }) { // Эмир ставит условие
    const f = bolt(t, .98); house(g, 16); warm(g, T, { x: 170, y: 420, amb: '#7a7ab4', c: '#ffc070' }); rain(g, T, { n: 90, a: .4 }); g.save(); push(g, 1 + t * .05, 540, 900); rim(g, q => at(q, 560, 850, () => emir(q, { dir: -1, look: [-.02, t < .35 ? .5 : 0], rage: .22 + .25 * ease(t, .8, 1.1), mouth: 0 }), 0, 1.86), { rim: '#ffcf90', dx: -8 }); g.restore(); if (f) glow(g, 900, 200, 1500, '#cfe0ff', f * .7); rain(g, T, { n: 40, a: .5, seed: 8 });
  },
  drop(g, { t, T }) { // его руки опускают фату на открытое лицо
    const k = ease(t, .12, .98), y = lerp(-215, 500, k), w = lerp(150, 300, k); house(g, 16); warm(g, T, { x: 860, y: 420, amb: '#8c84b8', c: '#ffc070' }); g.save(); push(g, 1.01 + t * .05, 540, 850);
    rim(g, q => at(q, 540, 840, () => leyla(q, { T, look: [.02, k > .8 ? .1 : -.05], sad: .7, fear: .35 * (1 - k), blink: t > .52 && t < .62 }), 0, 1.72), NIGHT); at(g, 540, 840, () => { g.save(); g.scale(1, 1); drawVeil(g, k, T); g.restore(); }, 0, 1.72);
    for (const s of [-1, 1]) rim(g, q => at(q, 540 + s * w * .84 * 1.72, 840 + (y - 10) * 1.72, () => { at(q, 0, 0, () => { arm(q, [430, 560], [330, 260], [150, 60], 150, sleeve.tux, { cuff: sleeve.cuff }); grip(q, TAN); if (s > 0) ring(q, -10, -18); }, 0, s, 1); }, 0, .98), { rim: '#ffcf90' }); g.restore(); rain(g, T, { n: 50, a: .35 });
  },
};
import { veil as drawVeil } from './fabric.js';
