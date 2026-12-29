// Семейный ужин: длинный стол, «Чья ты, девочка?», край фаты, разбитый поднос и камень хозяйки.
import { box, lg, line, path } from '../../04-zero-gravity/src/kit.js';
import { INK } from '../../warm/src/head.js';
import { arm, cap, grip } from '../../warm/src/body.js';
import { gown } from '../../29-veil/src/people.js';
import { lace, laced, pendant } from '../../29-veil/src/fabric.js';
import { stick } from '../../29-veil/src/hall.js';
import { floor, flip } from '../../29-veil/src/gl.js';
import { laceHand, zoomAll } from '../../29-veil/src/props.js';
import { candleLight, umbrellaBride } from '../../29-veil/src/shots2.js';
import { OLD, aunt, ayshe, nermin, uncle } from './cast.js';
import { dining, plate, table, tulip } from './rooms.js';
import { bigGem, skin, tray } from './props.js';
import { H, W, at, bride, clamp, dark, ease, el, emir, glow, jolt, leyla, lerp, push, rim, shot } from './base.js';
const wine = ['#a82a48', '#6e1630', '#430c1e', '#2a0714'], ruby = (g, x, y) => { box(g, x - 22, y - 12, 44, 24, '#e8b04a', 8, INK, 4); el(g, x, y, 16, 14, '#d81a3a', 0, INK, 4); el(g, x - 4, y - 4, 4, 3, '#fff'); };
const old = (g, from, e, h, r = 0, s = 1.1, f = 1) => { arm(g, from, e, h, 130, wine); at(g, h[0], h[1], () => { grip(g, OLD); ruby(g, -10, -18); }, r, s * f, s); };
export default {
  table(g, { t, T }) { // мать во главе стола, невеста перед ней, как перед судом
    g.save(); push(g, 1.02 + t * .07, 540, 760); dining(g, T, 3); rim(g, q => at(q, 540, 760, () => nermin(q, { look: [0, .1] }), 0, .62)); table(g, 940, 1500, 210, 600);
    for (const [s, x, y, z, f] of [[-1, 262, 880, .52, uncle], [1, 822, 880, .52, aunt], [-1, 120, 1060, .74, aunt], [1, 968, 1060, .74, uncle]]) rim(g, q => at(q, x, y, () => f(q, { dir: s < 0 ? 1 : -1, look: [-s * .3, .1] }), 0, z));
    for (const [y, w, z] of [[1000, 160, .5], [1130, 250, .75], [1300, 350, 1.05]]) for (const s of [-1, 1]) { plate(g, 540 + s * w, y, z); tulip(g, 540 + s * w * .62, y + 10, z * .75); } rim(g, q => stick(q, 540, 1215, .42, T, 2)); rim(g, q => at(q, 540, 2010, () => umbrellaBride(q, T), 0, .95), { rim: '#ffd890', dx: 0, dy: -8 }); g.restore(); candleLight(g, T, .5); },
  lady(g, c) { const { t, T, m } = c, sweet = t < 1.9; shot(g, c, 'dine', q => nermin(q, { look: [-.1, t > 1.6 && t < 2 ? .7 : 0], smile: sweet ? .55 : .1, rage: sweet ? 0 : .35, mouth: m('n') }), { y: 800, s: 1.7 }); at(g, 250, 1560, () => tulip(g, 0, 0, 1.9)); },
  orphan(g, c) { shot(g, c, 'dine', q => bride(q, { T: c.T, veilK: 1, look: [0, c.t < .9 ? .2 : 0], sad: .9, mouth: c.m('l') }), { s: 1.75 }); },
  forks(g, { t, T }) { // вилка застыла на полпути
    const k = ease(t, 0, .35); g.save(); push(g, 1.02 + t * .04, 540, 860); dining(g, T, 9); rim(g, q => at(q, 300, 800, () => uncle(q, { dir: 1, look: [.7 * k, .1], fear: .5 * k, mouth: .35 }), 0, 1.22)); rim(g, q => at(q, 800, 840, () => aunt(q, { dir: -1, look: [-.7 * k, .1], fear: .7 * k }), 0, 1.2)); box(g, -60, 1370, 1300, 700, lg(g, 0, 1370, 0, 1900, '#fff6ea', '#d8c4c0', '#7a5a6a'), 0, INK, 8); plate(g, 300, 1470, 1.7); plate(g, 800, 1480, 1.7); tulip(g, 545, 1500, 1.6);
    rim(g, q => { arm(q, [30, 1500], [120, 1390], [330, 1200], 120, ['#4a4e58', '#33363e', '#22242a', '#17181c']); at(q, 345, 1190, () => { box(q, -9, -190, 18, 200, '#e8eef8', 5, INK, 4); for (const x of [-22, -7, 8, 23]) line(q, [[x, -250], [x, -190]], '#e8eef8', 7); path(q, 'M-30 -240 q30 -44 58 0 q-6 30 -30 28 q-28 0 -28 -28 Z', '#b8562a', INK, 5); grip(q, OLD); }, -.4, 1); }); g.restore(); candleLight(g, T, .5); },
  lift(g, { t, T, m }) { // тянется через стол
    const k = ease(t, .7, 2.8); g.save(); push(g, 1.02 + t * .035, 600, 820); dining(g, T, 9); rim(g, q => at(q, 300, 780, () => nermin(q, { dir: 1, look: [.55, .05], smile: .5, rage: .15, mouth: m('n') }), .03 + k * .05, 1.42)); rim(g, q => at(q, 850, 900, () => bride(q, { T, dir: -1, veilK: 1, look: [-.7, .1], fear: .5 + k * .5, sad: .9 }), 0, 1.36)); rim(g, q => old(q, [60, 1640], [260, 1560], [lerp(430, 640, k), lerp(1500, 1360, k)], .1, 1)); g.restore(); candleLight(g, T, .5); },
  notday(g, c) { shot(g, c, 'dine', q => emir(q, { dir: 1, look: [-.6, .1], rage: .55, mouth: c.m('e') }), { y: 760, s: 1.75 }); },
  decide(g, c) { const { t, T, m } = c; shot(g, c, 'dine', q => nermin(q, { look: [.1, 0], rage: .9, mouth: m('n') }), { y: 880, s: 2.35, z: .06 }); dark(g, .12, '#5a0a1a'); },
  fingers(g, { t, T }) { // край фаты ползёт вверх, под ним — кулон
    const k = ease(t, .5, 2.9), y = lerp(1480, 1010, k), sh = Math.sin(T * 9) * 3; g.save(); push(g, 1.02 + t * .04, 540, 1000); dining(g, T, 14); rim(g, q => at(q, 540, 460, () => leyla(q, { T, look: [0, .3], sad: 1, fear: .8 }), 0, 2)); at(g, 544, 1264, () => glow(g, 0, 0, 260, '#4affb0', .2 + .4 * k)); const D = `M-20 -60 H1100 V${y - 60} Q820 ${y + 60} 560 ${y - 10 + sh} T-20 ${y} Z`; g.save(); laced(g, D, '#f4f0fa77', .5, 1.3); g.clip(new Path2D(D)); g.fillStyle = '#ffffffcc'; g.fillStyle = lg(g, 0, y - 240, 0, y, '#ffffff00', '#ffffff99'); g.fillRect(-20, y - 240, 1120, 320); g.translate(0, y); g.fillStyle = lace(g); g.fillRect(-20, -180, 1140, 260); g.restore(); path(g, `M1100 ${y - 60} Q820 ${y + 60} 560 ${y - 10 + sh} T-20 ${y}`, null, '#fff', 8);
    rim(g, q => old(q, [1300, 1900], [1120, 1500], [800, y + 24], -.2, 1.35, -1)); g.restore(); candleLight(g, T, .5); },
  tray(g, { t, T }) { const Y = 560, X = [540, 1330]; g.save(); g.fillStyle = lg(g, 0, 0, 0, Y, '#4a1a28', '#7a3040'); g.fillRect(0, 0, W, Y); box(g, 0, Y - 80, W, 80, '#3a1618', 0, INK, 6); floor(g, Y, r => flip(r, 0, X[1], q => at(q, ...X, () => tray(q, t))), { T, kind: 2, rain: 0, lum: 1.25 }); rim(g, q => at(q, ...X, () => tray(q, t))); g.restore(); if (t > .3) glow(g, 540, 1300, 900, '#ffd8a0', .5 * Math.max(0, 1 - (t - .3) / .2)); candleLight(g, T, .7); zoomAll(g, 1.05, 540, 1200, jolt(t - .3, 26, .4)); },
  ayshe(g, c) { const { t, m } = c; shot(g, c, 'dine', q => ayshe(q, { look: [.3, .15], fear: 1, sad: .9, mouth: Math.max(.25, m('a')) }), { y: 780, s: 1.7, z: .09 }); rim(g, q => { arm(q, [1180, 1900], [1040, 1600], [830, 1390], 130, ['#5a6a8a', '#3a4668', '#242c48', '#161c30']); const x = Math.sin(t * 40) * 5; cap(q, [800 + x, 1370], [650 + x, 1250], 44, skin(OLD)); at(q, 830 + x, 1390, () => grip(q, OLD), -.6, -1.05, 1.05); }); },
  blaze(g, { t, T }) { dining(g, T, 16); dark(g, .45, '#04140e'); g.save(); push(g, .98 + t * .12, 540, 860); at(g, 540, -860, () => gown(g), 0, 3.4); dark(g, .3, '#04200f'); for (const s of [-1, 1]) for (let i = 0; i < 16; i++) el(g, 540 + s * (30 + i * 34), 600 - i * 44 - i * i * .8, 20, 20, '#f4f2ec', 0, '#6a5a68', 4); glow(g, 540, 860, 1000, '#1affa0', .2 + .2 * Math.max(0, Math.sin(t * 5))); at(g, 540, 850, () => bigGem(g, T * 1.6, 1.3), 0, 1.15); g.restore(); },
  out(g, c) { shot(g, c, 'dine', q => nermin(q, { look: [.5, 0], rage: 1.2, mouth: Math.min(1, c.m('n') * 1.5) }), { y: 840, s: 2.05, z: .1, dx: jolt(c.t - .06, 18, .3) }); dark(g, .12, '#6a0a1a'); },
  real(g, { t, T }) { // закрывает камень ладонью, свет пробивается между пальцев
    const k = ease(t, 1.3, 1.9); dining(g, T, 12); g.save(); push(g, 1.02 + t * .05, 540, 1050); rim(g, q => at(q, 540, 560, () => bride(q, { T, veilK: 1, look: [0, .9], fear: .8, sad: .8 }), 0, 1.8)); glow(g, 544, 1285, 420, '#2affa0', .75 - .35 * k); at(g, 544, 1285, () => bigGem(g, T), 0, .3); laceHand(g, 600 + 300 * (1 - k), 1330 + 260 * (1 - k), .5, 1.5); if (k > .5) for (const a of [-2.5, -1.9, -1.2, -.5]) path(g, `M560 1300 l${Math.cos(a) * 420} ${Math.sin(a) * 420} l${Math.cos(a + .12) * 60} ${Math.sin(a + .12) * 60} Z`, '#8affd044'); g.restore(); candleLight(g, T, .4); },
  stares(g, { t, T }) { // все смотрят на неё
    g.save(); push(g, 1 + t * .06, 540, 800); dining(g, T, 9); const k = ease(t, .15, .6), L = [k * -.02, .1]; rim(g, q => at(q, 190, 600, () => aunt(q, { dir: 1, look: L, fear: .8 }), 0, 1.02)); rim(g, q => at(q, 890, 600, () => uncle(q, { dir: -1, look: L, fear: .8 }), 0, 1.02)); rim(g, q => at(q, 540, 860, () => nermin(q, { look: [.02, 0], rage: .8 }), 0, 1.42)); g.restore(); glow(g, 540, 1900, 900, '#2affa0', .4); candleLight(g, T, .4); },
};
