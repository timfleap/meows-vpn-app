// Ночь: мокрая краска, даты на табличке, полночь, вторая страница договора.
import { box, lg, line, path } from '../../04-zero-gravity/src/kit.js';
import { INK } from '../../warm/src/head.js';
import { grip, tube } from '../../warm/src/body.js';
import { sleeve } from '../../29-veil/src/people.js';
import { FY, flame, hallBack, rug, stick } from '../../29-veil/src/hall.js';
import { floor, flip } from '../../29-veil/src/gl.js';
import { HS, HX, HY, portrait } from '../../29-veil/src/portrait.js';
import { bolt, laceHand, zoomAll } from '../../29-veil/src/props.js';
import { umbrellaBride, wall } from '../../29-veil/src/shots2.js';
import { FA } from './cast.js';
import { clock, deal, pendulum, point, will } from './props.js';
import { H, MOON, W, at, clamp, dark, ease, el, glow, jolt, leyla, lerp, push, rim, shot, warm } from './base.js';
const night = (g, T, x = 240, y = 1500, a = .5) => { const f = 1 + .06 * Math.sin(T * 17) + .04 * Math.sin(T * 29); warm(g, T, { x, y, amb: '#7a76ac', c: '#ffb050', a: a * f }); };
const STICKS = [[70, 1500, 1.15], [1010, 1500, 1.15], [250, 1200, .56], [830, 1200, .56]];
const zoomPlaque = (g, x, y, z, r = 0) => at(g, 540, 860, () => { g.translate(-x, -y); portrait(g); }, r, z);
const mark = (g, x, y, w, h, k, c) => { if (k <= 0) return; g.save(); g.globalCompositeOperation = 'multiply'; box(g, x, y, w * k, h, c, 5); g.restore(); };
export default {
  night(g, { t, T }) { // одна со свечой идёт к портрету
    const s = Math.abs(Math.sin(T * 5)) * 10; hallBack(g); floor(g, FY - 2, r => { flip(r, 540, FY, q => hallBack(q)); for (const p of STICKS) flip(r, p[0], p[1], q => stick(q, ...p, T, 0, 0)); }, { T, kind: 2, rain: 0, lum: .9 }); rug(g); dark(g, .66, '#0c0e34'); const f = bolt(t, .5); if (f) glow(g, 200, 400, 1300, '#a8c0ff', f * .7);
    for (const p of STICKS) rim(g, q => stick(q, ...p, T, 0, 0), { rim: '#8a9ae0', a: .5 }); glow(g, 540, 860, 420, '#ffb050', .2 + .3 * ease(t, .3, 2.4)); const Y = lerp(1960, 1830, ease(t, 0, 2.8)) - s, z = lerp(.95, .74, ease(t, 0, 2.8)); rim(g, q => at(q, 540, Y, () => umbrellaBride(q, T), 0, z), { rim: '#ffd890', dx: 8, dy: -6 }); at(g, 540 + 230 * z, Y - 420 * z, () => { box(g, -13, 0, 26, 110, '#fff4dc', 4, INK, 5); path(g, 'M-50 112 Q0 140 50 112 Q40 170 0 172 Q-40 170 -50 112 Z', '#e8b04a', INK, 5); flame(g, 0, -4, 1.5, T); glow(g, 0, -40, 460, '#ffb050', .7); }, 0, z); zoomAll(g, 1.03 + ease(t, 0, 2.8) * .1, 540, 860); },
  touch(g, { t, T }) { wall(g); g.save(); push(g, 1.02 + t * .06, 540, 800); at(g, 540, 720, () => { g.translate(-HX - 60, -HY - 90); portrait(g, { rib: 0 }); }, 0, 2.7); rim(g, q => at(q, lerp(760, 610, ease(t, 0, .55)), lerp(1500, 860, ease(t, 0, .55)), () => point(q), -.12, 1.25), { rim: '#ffd890' }); g.restore(); night(g, T, 160, 1300); },
  smear(g, { t, T }) { // палец в красной краске, на щеке портрета — след
    wall(g); g.save(); push(g, 1.04 + t * .05, 540, 800); g.translate(jolt(t - .3, 16, .3), 0); g.save(); g.filter = 'blur(5px)'; at(g, 540, 720, () => { g.translate(-HX - 60, -HY - 90); portrait(g, { rib: 0 }); }, 0, 2.7); g.restore(); path(g, 'M560 900 C590 860 640 870 632 930 C628 1010 604 1080 590 1130 C580 1060 556 980 560 900 Z', '#c8323ccc', '#7a1420', 5); rim(g, q => at(q, 700, lerp(980, 780, ease(t, 0, .4)), () => point(q, FA, sleeve.lace, { paint: clamp(t / 1.2) }), .08, 1.7), { rim: '#ffd890' }); g.restore(); night(g, T, 160, 1300); },
  plaque(g, { t, T }) { wall(g); zoomPlaque(g, 540, 1620 + 6 * t, 2.35 + t * .08); night(g, T, 160, 1300, .7); },
  birth(g, { t, T }) { const k = ease(t, 0, .35); wall(g); zoomPlaque(g, lerp(540, 452, k), lerp(1625, 1652, k), lerp(2.43, 4.7, k) + t * .05); at(g, 540, 860, () => mark(g, -420, -90, 830, 170, ease(t, .35, .9), '#ffd23e'), 0, 1); night(g, T, 160, 1300, .7); },
  wide(g, c) { shot(g, c, 'night', q => leyla(q, { T: c.T, look: [.1, .25], fear: .9, sad: 1 }), { s: 1.95, z: .09, rm: MOON }); at(g, 200, 1500, () => { box(g, -20, 0, 40, 420, '#fff4dc', 6, INK, 6); flame(g, 0, -4, 2.4, c.T); glow(g, 0, -60, 520, '#ffb050', .6); }); },
  today(g, { t, T }) { // дата смерти
    const k = ease(t, .1, .55); wall(g); zoomPlaque(g, lerp(452, 636, k), 1652, 4.72 + t * .12); at(g, 540, 860, () => mark(g, -420, -90, 850, 170, ease(t, .55, .85), '#ff5a5a')); glow(g, 540, 860, 700, '#ff2a2a', .3 * ease(t, .55, .9)); night(g, T, 160, 1300, .7); },
  strike(g, { t, T }) { // полночь: двенадцатое наступило
    hallBack(g, 12); dark(g, .6, '#0e1036'); g.save(); push(g, 1.02 + t * .14, 540, 760); g.translate(jolt(t - .02, 12, .3), 0); rim(g, q => at(q, 540, 860, () => { clock(q, 0, 0); pendulum(q, T); }, 0, 1.25), MOON); g.restore(); night(g, T, 900, 1300); },
  deal(g, c) { const { t, T } = c; shot(g, c, 'night', q => leyla(q, { T, look: [0, .95], fear: .7, sad: .8 }), { y: 640, s: 1.55, rm: MOON }); const u = 1 - ease(t, 0, .4); rim(g, q => { at(q, 540, 1500 + u * 700, () => { at(q, 34, 20, () => will(q), .05); deal(q); }, -.04, .78); for (const s of [-1, 1]) laceHand(q, 540 + s * 330, 1700 + u * 700, s * .3, s * 1.2); }, { rim: '#ffd890' }); },
  page(g, { t, T }) { // первая страница поднимается, под ней вторая
    const k = ease(t, .55, 1.5); hallBack(g, 16); dark(g, .6, '#0e1036'); g.save(); push(g, 1.02 + t * .05, 540, 880); rim(g, q => at(q, 540, 850, () => will(q), .02, 1.12), { rim: '#ffd890' }); if (k < 1) { g.save(); at(g, 540, 850, () => { g.translate(-420, -560); g.rotate(-k * .5); g.transform(1 - k * .85, -k * .35, 0, 1, 0, 0); g.translate(420, 560); deal(g); g.fillStyle = `rgba(20,10,40,${k * .5})`; g.fillRect(-400, -560, 800, 1120); }, 0, 1.12); g.restore(); } rim(g, q => { laceHand(q, 140 - k * 60, lerp(1480, 1250, k), -.5, -1.4); laceHand(q, 960, 1440, .4, 1.4); }, { rim: '#ffd890' }); g.restore(); night(g, T, 120, 1500); },
  will(g, { t, T }) { const k = ease(t, 0, .5); hallBack(g, 16); dark(g, .6, '#0e1036'); g.save(); push(g, 1.02 + t * .02, 540, 800); at(g, 540, lerp(850, 960, k), () => will(g, clamp((t - 1.1) / 2.1)), 0, lerp(1.12, 1.24, k)); g.restore(); night(g, T, 120, 1500); },
  empty(g, c) { shot(g, c, 'night', q => leyla(q, { T: c.T, look: [c.t < 1 ? .5 : -.05, -.1], fear: .55, sad: 1, blink: c.t > .95 && c.t < 1.05 }), { s: 1.85, z: .05, rm: MOON }); },
};
