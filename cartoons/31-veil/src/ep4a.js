// Серия 4, первая половина: сырая краска, след к башне, семь замков, ключи Эмира, комната с портретами.
import { grip, tube } from '../../warm/src/body.js';
import { back } from '../../warm/src/light.js';
import { zoomAll } from '../../29-veil/src/props.js';
import { umbrellaBride } from '../../29-veil/src/shots2.js';
import { flame } from '../../29-veil/src/hall.js';
import { sleeve } from '../../29-veil/src/people.js';
import { point } from '../../30-veil-1/src/props.js';
import { FA, OLD, TAN, boyEmir, emir, girl, leyla, selin } from './folk.js';
import { stairs, stepY, tower, towerDoor } from './places.js';
import { alive, bigFrame, keys, padlock } from './things.js';
import { pic, wall } from './hallset.js';
import { GOLD, H, INK, MOON, W, at, box, candleLight, clamp, dark, ease, el, flash, ghost, glow, jolt, lerp, lg, line, past, path, push, rim, rng, say, shot, warm } from './base.js';
export const LAMP = { rim: '#ffb060', dx: -9 }, low = (g, T, o = {}) => warm(g, T, { x: 160, y: 1250, amb: '#7a72ac', c: '#ffb050', a: .55, ...o });
const oak = (g, T, z = 1, cy = 1000, o) => { g.save(); g.translate(540, 960); g.scale(z, z); g.translate(-540, -cy); towerDoor(g, o); g.restore(); };
const drop = (g, x, y, s, k = 1) => { el(g, x, y, 90 * s * k, 26 * s * k, '#c8102a', 0, '#5a0614', 5); el(g, x - 26 * s * k, y - 6 * s * k, 24 * s * k, 6 * s * k, '#ff8a94aa'); for (let i = 0; i < 5; i++) el(g, x + Math.cos(i * 1.4 + s) * 130 * s * k, y + Math.sin(i * 1.4 + s) * 34 * s * k, 11 * s * k, 5 * s * k, '#c8102a'); };
const year = (age, i, o = {}) => (g, { t, T }) => { // один портрет на весь экран, рамы резко сменяются
  tower(g, 12); g.save(); push(g, 1.16 - ease(t, 0, .16) * .12 + t * .03, 540, 830); at(g, 540, 830, () => bigFrame(g, q => girl(q, age, { smile: .5, ...o }), i), [-.03, .025, -.02, .02][i], 1.2); g.restore(); low(g, T, { x: 900, y: 500 }); flash(g, .45 * (1 - t / .09)); };
export default {
  alive(g, { t, T }) { wall(g); g.save(); push(g, 1.22 - ease(t, 0, .2) * .08 + t * .03, 540, 900); g.translate(jolt(t, 18, .3), 0); pic(g, 540, 860, 1.35, { cx: 540, cy: 1230, paint: 1 }); g.restore(); candleLight(g, T, .8); },
  wide(g, { t, T, m }) { const k = ease(t, 0, 1.6); wall(g); g.save(); pic(g, 540, 780, lerp(1.1, .8, k), { cy: 960, paint: 1 }); rim(g, q => at(q, 880, lerp(1640, 1480, k), () => { g.save(); leyla(q, { T, gemOn: 0, dir: -1, look: [-.5, -.5], fear: 1.1, sad: .6 }); g.restore(); }, 0, 1.15), GOLD); g.restore(); candleLight(g, T, .8); },
  wet(g, { t, T }) { // палец касается буквы: краска тянется
    const k = ease(t, .15, .6); wall(g); g.save(); push(g, 1.03 + t * .05, 540, 860); pic(g, 540, 860, 2.5, { cx: 560, cy: 1290, paint: 1 }); rim(g, q => at(q, lerp(760, 610, k), lerp(1500, 960, k), () => point(q, FA, sleeve.lace, { paint: clamp((t - .5) / .8) }), -.1, 1.35), GOLD); g.restore(); candleLight(g, T, .7); },
  drops(g, { t, T }) { // капли на паркете уходят в темноту
    g.fillStyle = lg(g, 0, 0, 0, H, '#0e0a1c', '#4a2c30', '#7a4a3c'); g.fillRect(0, 0, W, H); for (let i = 0; i < 14; i++) { const y = 420 + i * i * 8.5; line(g, [[-50, y], [W + 50, y]], '#1c1018', 3 + i * .5); for (let j = 0; j < 9; j++) line(g, [[540 + (j - 4 + (i % 2) * .5) * (60 + i * 26), y], [540 + (j - 4 + (i % 2) * .5) * (62 + (i + 1) * 26), 420 + (i + 1) ** 2 * 8.5]], '#1c1018', 3); } g.save(); push(g, 1.02 + t * .14, 540, 520); for (const [x, y, s, d] of [[560, 520, .3, 0], [510, 640, .45, 0], [580, 810, .65, 0], [500, 1040, .95, 0], [590, 1360, 1.4, .25]]) { const k = clamp((t - d) / .1); if (k > 0) drop(g, x, y, s, k); } g.restore(); if (t < .25) { const y = 1360 * (t / .25) ** 2; path(g, `M590 ${y - 60} C616 ${y} 606 ${y + 40} 590 ${y + 40} C574 ${y + 40} 564 ${y} 590 ${y - 60} Z`, '#d8182c', '#5a0614', 5); } low(g, T, { x: 180, y: 1500, amb: '#8a80b0' }); },
  stairs(g, { t, T }) { g.save(); push(g, 1.02 + t * .16, 540, 520); back(g, 'stairs0', 0, stairs); for (const [i, x] of [[1, 520], [3, 560], [5, 500], [7, 570], [9, 510], [10, 590]]) { const [y, k] = stepY(i); drop(g, x, y, .22 + k * .95); } glow(g, 540, 430, 420, '#ffc060', .5); g.restore(); low(g, T, { x: 140, y: 1400 }); rim(g, q => at(q, 860, 1960, () => umbrellaBride(q, T), 0, 1.15), LAMP); },
  door(g, { t, T }) { oak(g, T, 1.0 + t * .07, 990); glow(g, 540, 1960, 520, '#ffc860', .5); low(g, T, { x: 120, y: 700 }); },
  locks(g, { t, T }) { oak(g, T, 2.1 + t * .1, 980 + t * 160); low(g, T, { x: 160, y: 500, a: .7 }); },
  dont: say('stairs', 'e', { dir: -1, look: [-.05, .1], fear: .9, rage: .4, sad: .3 }, c => ({ y: 800, s: 2.1, z: .14, dx: jolt(c.t, 14, .3), rm: LAMP })),
  behind(g, { t, T }) { back(g, 'stairs12', 12, stairs); g.save(); push(g, 1.02 + t * .05, 540, 860); rim(g, q => at(q, 800, 690, () => emir(q, { dir: -1, look: [-.5, .3], sad: .7 }), 0, 1.45), LAMP); rim(g, q => at(q, 330, 900, () => leyla(q, { T, gemOn: 0, dir: 1, look: [.7, -.1], fear: 1.1 }), 0, 1.55), LAMP); g.restore(); low(g, T); },
  ring(g, { t, T }) { back(g, 'stairs12', 12, stairs); g.save(); push(g, 1.03 + t * .05, 540, 900); rim(g, q => { at(q, 540, 780, () => keys(q, T), Math.sin(T * 6) * .1 * Math.max(.3, 1 - t), 1.75); tube(q, 'M1200 100 C980 200 800 330 640 500', 190, sleeve.tux); at(q, 580, 570, () => grip(q, TAN), .9, -1.9, 1.9); }, LAMP); g.restore(); low(g, T, { x: 200, y: 700, a: .7 }); },
  boy(g, { t, T }) { // семилетний Эмир с подносом у запертой двери
    oak(g, T, .95, 1040); g.save(); push(g, 1.02 + t * .035, 540, 1100); rim(g, q => { at(q, 540, 1090, () => boyEmir(q, { look: [-.1, -.35], fear: .5, sad: .6 }), 0, 1.35); box(q, 180, 1560, 720, 46, '#a8744a', 14, INK, 8); el(q, 390, 1540, 130, 34, '#fff8ee', 0, INK, 6); path(q, 'M290 1530 C300 1450 480 1450 490 1530 Z', lg(q, 0, 1460, 0, 1530, '#e8a85a', '#a8642a'), INK, 6); path(q, 'M620 1430 h130 l-12 120 h-106 Z', lg(q, 620, 0, 750, 0, '#dff0ff', '#a8c8e0'), INK, 6); for (const s of [-1, 1]) at(q, 540 + s * 345, 1570, () => grip(q, TAN), 0, s * -1.05, 1.05); }, LAMP); g.restore(); low(g, T, { a: .5 }); past(g, .75); },
  shadow(g, { t, T }) { // огромная тень женщины в фате на стене башни
    tower(g, 9, 0); dark(g, .12, '#120a2a'); g.save(); push(g, 1.02 + t * .06, 540, 900); glow(g, 540, 1300, 1300, '#ffa040', .75); ghost(g, 'sh', q => at(q, 540 + Math.sin(T * 1.2) * 20, 760, () => selin(q, { T, veilK: 1 }), Math.sin(T * 1.2) * .02, 1.45), 'rgba(14,6,24,.93)', { rim: '#ff9a4000', dx: 0 }); g.restore(); g.fillStyle = '#fff4dc'; box(g, 520, 1690, 44, 300, '#fff4dc', 6, INK, 6); flame(g, 542, 1686, 1.8, T); low(g, T, { x: 540, y: 1300, amb: '#b0a0c0' }); past(g, .4); },
  ask: say('stairs', 'l', { look: [.4, -.1], fear: .8, rage: .2 }, { x: 520, s: 2, z: .08, rm: LAMP }),
  none: say('stairs', 'e', { dir: -1, look: [-.35, .2], sad: .8, fear: .4 }, { x: 560, y: 820, s: 1.95, z: .07, rm: LAMP }),
  veiled(g, c) { const { T } = c; shot(g, c, 'tower', q => selin(q, { T, veilK: 1, look: [0, .4], sad: .8 }), { y: 830, s: 1.8, z: .09, rm: MOON }); dark(g, .25, '#120a30'); },
  opens(g, { t, T }) { const k = ease(t, .25, 1.5); g.save(); push(g, 1.02 + t * .06, 540, 1000); oak(g, T, 1, 990, { open: k, locks: 0 }); rim(g, q => at(q, 540, 1980, () => umbrellaBride(q, T), 0, 1.35), { rim: '#ffe0a0', dx: 0 }); g.restore(); glow(g, 540, 1000, 900, '#ffd890', .5 * k); low(g, T, { a: .3 }); },
  walls(g, { t, T }) { const k = ease(t, 0, 1.8); g.save(); g.translate(540, 700); const z = lerp(1.9, 1.02, k); g.scale(z, z); g.translate(-540, -700); g.translate(lerp(160, 0, k), 0); tower(g, 0, 0); g.restore(); low(g, T, { x: 540, y: 1500, a: .5, amb: '#9a90b8' }); if (t > 1.2) rim(g, q => at(q, 540, lerp(2300, 1560, ease(t, 1.2, 1.7)), () => leyla(q, { T, gemOn: 0, look: [Math.sin(T * 2) * .6, -.5], fear: 1.2 }), 0, 1.25), LAMP); },
  y1: year(1, 0), y5: year(5, 1), y10: year(10, 2, { smile: .1, sad: .6 }), y20: year(20, 3, { smile: .2, sad: .3 }),
  pan(g, { t, T }) { const k = t / 4.4; g.save(); g.translate(540, 800); g.scale(1.75, 1.75); g.translate(-lerp(300, 800, k), -lerp(1100, 380, k)); tower(g, 0, 0); g.restore(); low(g, T, { x: 540 + Math.sin(T) * 300, y: 900, a: .6, amb: '#8e84b4' }); },
};
export { MOON, OLD, alive, oak, padlock, rng, sleeve, zoomAll };
