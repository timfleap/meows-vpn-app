// Дом напротив, ответ сестры, ошибка.
import { H, W, at, box, clamp, ease, el, glow, lerp, lg, line, out, path, shade, text } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { cap, arm, grip } from '../../warm/src/body.js';
import { rim, warm } from '../../warm/src/light.js';
import { OL, kolya, vera } from './people.js';
import { envelope, hw, pen, sheet } from './paper.js';
import { night, snow } from './set.js';
import { cup, fence, house, kitchen, shadow, street, table, win } from './home.js';
import { near } from './shots2.js';
import { push, top } from './shots1.js';
import timing from '../out/timing.js';
const opposite = (g, t, T, lit, z, fig) => { g.save(); push(g, z, 380, 960); street(g); house(g, 540, 1240, 1.25, { n: 2, lit, fig }); fence(g, 1250); g.restore(); snow(g, t); night(g, T, lit ? lerp(540, 330, .8) : 540, 1000, { r: lit ? 900 : 1500, c: lit ? '#a87a4a' : '#4a5080', k: .3 * lit, tint: .3 }); };
export const word = (g, s, x, y, z, c, pick, pc) => { g.font = `400 ${z}px MS`; const w = g.measureText(s).width, X = x - w / 2, a = g.measureText(s.slice(0, pick)).width, b = g.measureText(s.slice(0, pick + 1)).width; hw(g, s, X, y, z, c); if (pc) { hw(g, s[pick], X + a, y, z, pc); } return X + (a + b) / 2; };
export default {
  dark(g, { t, T }) { opposite(g, t, T, 0, 1 + t * .08); const k = out(t, .05, .3); at(g, 540, 330, () => { box(g, -390, -86, 780, 172, '#3a4468', 22, '#c8d0f0', 12); text(g, 'САДОВАЯ, 2', 0, 6, 100, '#e8ecff'); }, .02, k); },
  dinner(g, { t, T }) { // молчит, не смотрит на дочь
    kitchen(g, { open: 1 }); warm(g, T, { x: 800, y: 130, amb: '#b89ab0' }); rim(g, q => { at(q, 810, 800, () => vera(q, { dir: -1, look: [-.7, 0], sad: .6, mouth: t > .3 && t < .9 ? .2 + .3 * Math.abs(Math.sin(t * 14)) : 0 }), 0, 1); at(q, 290, 800, () => kolya(q, { dir: -1, look: [-.8, .7], sad: .8, fear: .3 }), -.03, 1.02); }); table(g, 1400); at(g, 520, 1390, () => cup(g, t)); at(g, 900, 1420, () => cup(g, t + 1));
  },
  drape(g, { t, T }) { const k = ease(t, .15, .75); kitchen(g, { open: 1 - k, blur: 4 }); warm(g, T, { x: 800, y: 130, amb: '#a890b8' }); rim(g, q => { at(q, 860, 900, () => kolya(q, { dir: -1, look: [-.8, -.2], fear: .4 }), 0, 1.12); const x = lerp(560, 350, k); arm(q, [640, 1450], [470, 1180], [x, 760], 150, OL); at(q, x - 6, 730, () => grip(q, SKIN.warm), -.3, .95); }); },
  days(g, { t, d, T }) { // отрывной календарь
    const n = t < .85 ? 0 : 1; kitchen(g, { open: 0, blur: 12 }); warm(g, T, { x: 540, y: 60, amb: '#9a88b8' }); const leaf = (s, sub, y, r, a = 1) => at(g, 540, 800 + y, () => { g.save(); g.globalAlpha = a; box(g, -300, -340, 600, 720, lg(g, 0, -340, 0, 380, '#fffaf0', '#e8d4b0'), 8, INK, 8); text(g, s, 0, -20, 330, '#c8303a'); text(g, sub, 0, 240, 84, '#3a2a34'); g.restore(); }, r);
    leaf(String(18 + n + 1), 'тихо', 0, 0); const u = clamp((t - (n ? .85 + .55 : .5)) / .35); if (u < 1) leaf(String(18 + n), 'тихо', u * u * 1500, u * .7, 1); box(g, 220, 430, 640, 60, '#5a3a34', 10, INK, 7); for (const s of [-1, 1]) el(g, 540 + s * 200, 460, 16, 16, '#d8c8a8', 0, INK, 5);
  },
  lights(g, { t, T, on }) { const l = t > on ? (t < on + .08 ? .4 : t < on + .16 ? .1 : 1) : 0; opposite(g, t, T, l, 1.05 + ease(t, 0, 3) * .3); if (l > .9) glow(g, 300, 900, 900, '#ffc860', .4 * (1 - out(t, on, on + .5))); },
  stand(g, { t, T }) { // силуэт у окна
    g.save(); push(g, 1 + t * .07, 540, 800); street(g); g.save(); box(g, -200, -200, W + 400, 1700, lg(g, 0, 0, 0, 1400, '#46548c', '#262f5c')); for (let i = 0; i < 12; i++) line(g, [[-200, i * 130 - 60], [1300, i * 130 - 60]], '#141a3e88', 9); win(g, 190, 260, 700, 860, 1, (x, y, w) => { shadow(g, 1)(x, y, w); }); path(g, 'M150 1130 H930 V1170 Q540 1110 150 1170 Z', '#f4f6ff', INK, 6); for (const s of [0, 1]) path(g, s ? 'M890 260 C860 500 780 700 850 1120 H890 Z' : 'M190 260 C220 500 300 700 230 1120 H190 Z', '#e8a05acc', INK, 5); g.restore(); fence(g, 1330); g.restore(); snow(g, t); night(g, T, 540, 700, { r: 1100, c: '#9a6a3a', k: .45, tint: .2 });
  },
  peek(g, { t, T }) { // смотрит в щель между шторами
    g.fillStyle = '#141230'; g.fillRect(0, 0, W, H); const k = out(t, 0, .35), w = lerp(20, 190, k); rim(g, q => at(q, 560, 860, () => kolya(q, { dir: -1, look: [-.35, 0], fear: 1, sweat: 1, mouth: .1 }), 0, 2.3), { rim: '#ffd070', dx: -9 }); g.save(); night(g, T, 400, 850, { r: 700, c: '#a8804a', k: .4, amb: '#4a4a8a', tint: .25 }); g.restore(); for (const s of [0, 1]) { path(g, s ? `M${540 + w} -40 C${600 + w} 500 ${500 + w} 1200 ${580 + w} 2000 H1200 V-40 Z` : `M${540 - w} -40 C${480 - w} 500 ${580 - w} 1200 ${500 - w} 2000 H-100 V-40 Z`, lg(g, s ? 540 : 0, 0, s ? 1080 : 540, 0, ...(s ? ['#8a3440', '#5a2238', '#2e142a'] : ['#2e142a', '#5a2238', '#8a3440'])), INK, 8); for (let i = 1; i < 5; i++) line(g, [[s ? 560 + w + i * 90 : 520 - w - i * 90, -40], [s ? 590 + w + i * 80 : 490 - w - i * 80, 2000]], '#1e0c2088', 9); }
  },
  morn(g, { t, T }) { // конверт от «сестры» и нож для бумаг
    const o = ease(t, 1.75, 2.1); top(g, T, () => { at(g, 540, 760, () => envelope(g, { to: 'Графу, зона 7', from: 'сестры', w: 880, h: 560, tone: ['#fff', '#e8ecf0', '#b8c0d0'] }), -.05, 1 + t * .02); if (o > 0) at(g, 540, lerp(560, 760, o), () => sheet(g, 760, 520), .04 * o, .6 + .4 * o); }, { amb: '#c8b8c8', x: 200, y: 120 }); rim(g, q => at(q, lerp(1200, 880, out(t, .1, .5)), 1010, () => grip(q, SKIN.warm), -.2, 1.35));
  },
  note(g, { t, T }) { // одна строчка, пишется вместе с голосом
    const W0 = timing.lines[40].words; g.save(); push(g, 1 + t * .03); top(g, T, () => at(g, 540, 800, () => { sheet(g, 900, 1060); [[0, 0], [1, 3], [4, 5], [6, 7]].forEach(([a, b], i) => { const s = W0.slice(a, b + 1).map(q => q.w.replace('…', '…')).join(' '), k = ease(T, W0[a].t, W0[b].e); g.save(); g.beginPath(); g.rect(-450, -500 + i * 200, 90 + k * 860, 260); g.clip(); hw(g, s, -355, -320 + i * 190, 108, i === 3 ? '#b01830' : '#4a2a6a'); g.restore(); }); }, .03), { amb: '#b0a0c0' }); g.restore();
  },
  typo(g, { t, T, no }) { // «здраствуй» без «в»
    const k = out(t, no, no + .3); g.save(); push(g, 1 + t * .04); top(g, T, () => at(g, 540, 800, () => { sheet(g, 1000, 900); hw(g, 'Граф', -440, -330, 80, '#8a6a52'); const x = word(g, 'здраствуй', 0, 0, 196, '#28346e', 4); g.save(); g.globalAlpha = clamp((t - 1.0) / .3); path(g, 'M-430 130 q220 34 430 0 t430 6', null, '#e03a3a', 12); g.restore(); if (k > 0) at(g, x - 50, -190, () => { el(g, 0, 0, 92, 92, '#ffd23e', 0, INK, 7); hw(g, 'в?', 0, -4, 130, '#c01830', 'center'); path(g, 'M0 96 V150 M-20 126 L0 152 L20 126', null, '#c01830', 11); }, -.06, k); }, -.03), { amb: '#a898bc' }); g.restore();
  },
  fixed(g, { t, T }) { const k = ease(t, .1, .75); g.save(); push(g, 1.04 + t * .06); top(g, T, () => at(g, 540, 800, () => { sheet(g, 1000, 900); hw(g, 'я', -440, -330, 90, '#8a6a52'); const x = word(g, 'здравствуй', 0, 0, 188, '#28346e', 4, '#d01830'); g.strokeStyle = '#d01830'; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.ellipse(x, 14, 78, 118, -.1, -1.4, -1.4 + k * 6.4); g.stroke(); }, .02), { amb: '#a898bc' }); g.restore(); },
};
