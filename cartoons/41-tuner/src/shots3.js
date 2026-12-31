// Шифр: си-бемоль, ми, ре, ля — БЕДА. Вопрос ГДЕ, ответ ДЕД, стук под полом.
import { H, W, at, back, blink, box, breath, clamp, down, ease, el, fore, glow, grip, jolt, lerp, lg, line, one, out, path, push, red, rim, ring, rng, scene, text, warm } from './kit.js';
import { BLUE, CORD, FAIR, INK, SKIN, arkady, fork, host, liza } from './people.js';
import { board, hand, kx, lacquer } from './grand.js';
import { hall, planks } from './room.js';
import { NAME, stave, tag, tiles } from './notes.js';
import { BAD, COOL, CR, EVE, IN, VIEW, night, playing, trio } from './shots1.js';
const LOW = { from: 60, n: 8, w: 160, x0: -80 }, ASK = [67, 62, 64], GP = [74, 76, 74];
const key = (g, T, t, m, { who = 'l', view = VIEW, s = 1.45, r = 0, c = '#ffd23e', hot = '#ff3a3a' } = {}) => { // одна клавиша крупно и её имя
  const x = kx(m, view.from, view.w, view.x0); g.save(); g.translate((540 - x) * .6, 0); push(g, s + t * .06, x, 1080); playing(g, T, 0, { who, view: { ...view, hot }, z0: 1, bad: q => q === m ? down(T, m) * .2 + ring(T, m) * .3 + .5 * Math.min(1, t * 12) : 0, r }); g.restore(); const k = Math.exp(-t * 2.2); g.globalAlpha = k * .5; el(g, 540, 1050, 200 + t * 900, 200 + t * 900, null, 0, hot, 12); g.globalAlpha = 1; tag(g, NAME[m], 540, 420, t - .02, c);
};
const letter = (g, T, t, i) => { night(g, T); g.save(); push(g, 1.03 + t * .03, 540, 900); stave(g, BAD, { y: 700 }); el(g, 330 + i * 190, 700 - [0, 3, 2, -1][i] * 26, 78, 66, null, 0, '#ffd23e', 9); tiles(g, ['Б', 'Е', 'Д', 'А'], { y: 1190, show: i + clamp(t * 5 + .1), lat: 'BEDA', flip: j => j < i ? 1 : (t - .3) * 4 }); g.restore(); red(g, .1 + i * .06, 540, 1190); };
const near = (g, T, t, who, o, a = {}) => one(g, T, t, hall(14), q => who(q, o), { s: 2.8, y: 1000, z: .08, light: COOL, ...a });
export default {
  again(g, { t, T }) { one(g, T, t, IN, q => liza(q, { dir: 1, look: [.2, .8] }), { s: 1.75, y: 900, z: .05, light: EVE }); lacquer(g, 1330, { stand: 0, frame: 0 }); fore(g, q => at(q, 1040, 760, () => host(q, { dir: -1 }), 0, 1.5), 11, .45); },
  play(g, { t, T }) { playing(g, T, t, { z: .08, z0: 1.06, bad: m => BAD.includes(m) && t > .98 ? Math.max(down(T, m), ring(T, m) * .5) : 0 }); if (t > 1) red(g, .2, 540, 900); },
  n1(g, { t, T }) { key(g, T, t, 70, { r: -.05 }); },
  n2(g, { t, T }) { key(g, T, t, 76, { r: .05 }); },
  n3(g, { t, T }) { key(g, T, t, 74, { r: -.03, s: 1.6 }); },
  n4(g, { t, T }) { key(g, T, t, 69, { r: .04, s: 1.75 }); },
  stave(g, { t, T }) { if (t < 1.15) { near(g, T, t, arkady, { dir: 1, look: [.1, -.3], fear: ease(t, .3, .8) * .6 }, { x: 560 }); return; } const u = t - 1.15; night(g, T); g.save(); push(g, 1.03 + u * .03, 540, 900); stave(g, BAD, { y: 700, on: u * 5.5 }); tiles(g, ['', '', '', ''], { y: 1190, show: 0 }); g.restore(); },
  b1(g, { t, T }) { letter(g, T, t, 0); }, b2(g, { t, T }) { letter(g, T, t, 1); }, b3(g, { t, T }) { letter(g, T, t, 2); }, b4(g, { t, T }) { letter(g, T, t, 3); },
  beda(g, { t, T }) { const u = t - .35, j = jolt(u, 22, .5); g.save(); g.translate(j, j * .4); one(g, T, t, hall(14), q => liza(q, { dir: 1, look: [0, 0], fear: .7, sad: .8 }), { s: 2.35, y: 830, z: .06, light: COOL }); g.restore(); if (u > 0) { tiles(g, ['Б', 'Е', 'Д', 'А'], { y: 1240, z: 230, sh: u }); red(g, .5 * Math.exp(-u * 1.5) + .18, 540, 1240); } },
  plea(g, { t, T }) { one(g, T, t, hall(16), q => liza(q, { dir: 1, look: [0, .02], fear: .85, sad: 1 }), { s: 4, y: 1010, x: 560, z: .1, light: COOL }); el(g, 700, 1010 + t * 30, 0, 0, '#fff'); },
  hush(g, { t, T }) { near(g, T, t, arkady, { dir: 1, look: [.4, 0], fear: .6, sweat: .7, sad: .3 }, { s: 2.4, x: 520 }); },
  loom(g, { t, T }) { // хозяин за спиной, лицо в тени, видна улыбка
    scene(g, T, t, hall(12), q => at(q, 720, 620 + breath(T), () => { host(q, { dir: -1, look: [-.3, .5], smile: 1 }); q.globalCompositeOperation = 'source-atop'; box(q, -500, -500, 1000, 1700, '#0c0a24b4'); q.globalCompositeOperation = 'source-over'; }, 0, 1.75), { light: COOL, rm: { rim: '#ff7a5a', a: 1 }, z: .05 }); rim(g, q => at(q, 330, 1150 + breath(T, 2), () => arkady(q, { dir: -1, look: [.9, 0], fear: .8, sweat: 1 }), 0, 1.65)); red(g, .24, 1000, 500);
  },
  wink(g, { t, T }) { const k = ease(t, .3, .7); near(g, T, t, arkady, { dir: 1, look: [.2, .4], rage: .25 * k, smile: .3 * k, blink: t < .24 }, { s: 2.1, y: 920, x: 500, light: EVE }); rim(g, q => at(q, 850, lerp(2100, 1270, out(t, .2, .6)), () => { line(q, [[0, 0], [0, -330]], INK, 58); line(q, [[0, 0], [0, -330]], '#b8c4d2', 38); box(q, -110, -390, 220, 70, '#8a94a4', 14, INK, 8); grip(q, SKIN.warm); }, .15, 1.2)); },
  hover(g, { t, T }) { const x = lerp(840, 500, ease(t, .1, 2)); g.save(); push(g, 1.08 + t * .04, 540, 1050); board(g, T, LOW); warm(g, T, { x: 180, y: 260, amb: '#8c84a8', a: .5 }); rim(g, q => at(q, x, 1040 + Math.sin(T * 3) * 14, () => hand(q, SKIN.warm, CORD, { cuff: '#6a8a7a' }), -.06, 1.25), { a: .6 }); g.restore(); },
  g1(g, { t, T }) { key(g, T, t, 67, { who: 't', view: LOW, r: .03, hot: '#ffb03a' }); }, g2(g, { t, T }) { key(g, T, t, 62, { who: 't', view: LOW, r: -.04, hot: '#ffb03a' }); }, g3(g, { t, T }) { key(g, T, t, 64, { who: 't', view: LOW, r: .04, hot: '#ffb03a' }); },
  gde(g, { t, T }) { near(g, T, t, arkady, { dir: -1, look: [-.7, .4], fear: .4, sad: .4 }, { s: 2.2, y: 790, x: 560 }); if (t > .3) tiles(g, ['Г', 'Д', 'Е', '?'], { y: 1230, z: 200, c: '#c8782a', show: (t - .28) * 14 }); },
  noeyes(g, { t, T }) { one(g, T, t, IN, q => liza(q, { dir: 1, look: [.2, .85], blink: t > .5 && t < .62 }), { s: 2.2, y: 960, z: .06, light: EVE }); lacquer(g, 1480, { frame: 0 }); },
  d1(g, { t, T }) { key(g, T, t, 74, { r: .03 }); }, d2(g, { t, T }) { key(g, T, t, 76, { r: -.03 }); }, d3(g, { t, T }) { key(g, T, t, 74, { r: .05, s: 1.6 }); },
  ded(g, { t, T }) { const u = t - .35; night(g, T); g.save(); push(g, 1.03 + t * .05, 540, 900); stave(g, GP, { y: 640, x0: 400, dx: 220 }); tiles(g, ['Д', 'Е', 'Д'], { y: 1180, z: 270, show: Math.max(0, u + .02) * 14, sh: u }); g.restore(); red(g, .2, 540, 1180); },
  down(g, { t, T }) { const k = ease(t, .55, .95); one(g, T, t, hall(14), q => liza(q, { dir: 1, look: [0, lerp(-.05, 1, k)], fear: .6, sad: .6 }), { s: 2.6, y: 1000, z: .1, light: COOL }); },
  floor(g, { t, T }) { // стук снизу: доски вздрагивают, пыль подпрыгивает
    const K = [.55, .95, 1.35], j = K.reduce((s, q) => s + jolt(t - q, 20, .22), 0), l = K.findLast(q => t >= q), u = l === undefined ? 9 : t - l; g.save(); push(g, 1.04 + t * .07, 540, 960); g.save(); g.translate(0, j); planks(g, 0, { dust: Math.max(0, 1 - u / .4) }); g.restore(); warm(g, T, { x: 200, y: 260, amb: '#7a70a4', a: .5 }); rim(g, q => { for (const s of [-1, 1]) at(q, 540 + s * 150, 150 + Math.sin(T * 1.6 + s) * 6, () => { path(q, 'M-46 -500 L-52 40 H52 L46 -500 Z', lg(q, -50, 0, 50, 0, '#fffaf0', '#d8ccc8'), INK, 8); path(q, 'M-74 40 C-84 150 -76 250 0 256 C76 250 84 150 74 40 C30 70 -30 70 -74 40 Z', lg(q, -70, 40, 70, 250, '#d84a54', '#7a1c30'), INK, 8); path(q, 'M-66 90 H66', null, INK, 24); path(q, 'M-66 90 H66', null, '#e86a68', 11); el(q, 0, 90, 13, 13, '#ffd870', 0, INK, 5); }, s * .05); }); if (u < .5) for (const q of [0, .12]) { const p = clamp((u - q) / .45); g.globalAlpha = 1 - p; el(g, 540, 1060, 90 + p * 420, 40 + p * 190, null, 0, '#ffd890', 12); } g.globalAlpha = 1; g.restore();
  },
  eye(g, { t, T }) { // щель между досками, в ней глаз
    const k = ease(t, .25, .7), gap = 14 + k * 56; g.save(); push(g, 1.1 + t * .16, 540, 960); planks(g, 0); const Y = 950; box(g, -300, Y - gap, W + 600, gap * 2, '#07040c', 0, INK, 8); g.save(); g.beginPath(); g.rect(-300, Y - gap + 4, W + 600, gap * 2 - 8); g.clip(); glow(g, 540, Y, 420, '#ffb060', .28 * k); const L = Math.sin(T * 1.7) * 26, b = t > 1.45 && t < 1.58; path(g, `M330 ${Y} C420 ${Y - 90} 640 ${Y - 90} 750 ${Y} C640 ${Y + 84} 420 ${Y + 84} 330 ${Y} Z`, '#f0c8a0'); if (!b) { path(g, `M380 ${Y} C450 ${Y - 62} 620 ${Y - 62} 700 ${Y} C620 ${Y + 56} 450 ${Y + 56} 380 ${Y} Z`, '#fff8ec', INK, 7); el(g, 540 + L, Y, 48, 48, lg(g, 490, Y - 40, 590, Y + 40, '#2c5070', '#7cb8dc', '#dff4ff'), 0, INK, 5); el(g, 540 + L, Y, 20, 20, '#0c0810'); el(g, 556 + L, Y - 16, 11, 11, '#fff'); } else path(g, `M380 ${Y} Q540 ${Y + 50} 700 ${Y}`, null, INK, 9); g.restore(); warm(g, T, { x: 200, y: 200, amb: '#5a5694', a: .4 }); g.restore(); red(g, .16 * k, 540, 960);
  },
};
export { near };
