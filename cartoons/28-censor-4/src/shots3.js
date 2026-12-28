// Журнал под ножкой стола, подпись, седьмой день, коридор, свет, «это ошибка».
import { box, el, lg, line, out, path } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { arm, grip } from '../../warm/src/body.js';
import { MU, OL, boss, guard, legs, vera } from '../../22-censor-1/src/people.js';
import { corridor } from '../../22-censor-1/src/set.js';
import { FA, H, W, at, clamp, dark, ease, face, glow, jolt, lerp, office2, push, red, rim, top, warm } from '../../27-censor-3/src/base.js';
import { CLOTH } from '../../warm/src/wear.js';
import { G, book, cellDoor, con, jail, leg, page, prosecutor, ticks, wall } from './props.js';
const EVE = office2(0), dusk = (g, T, b, o = {}) => { corridor(g, b); warm(g, T, { x: 540, y: 100, amb: '#5a5a98', ...o }); };
const dawn = (g, T, b = 12) => { corridor(g, b); warm(g, T, { x: 540, y: 500, amb: '#a8a0c0', c: '#fff0c8' }); glow(g, 540, 700, 1100, '#fff0c0', .6); };
const paper = (g, T, z, x, y, fn) => { g.save(); push(g, z, x, y); top(g, T, () => at(g, 545, 860, fn, -.015, .92), { amb: '#9a8cb0' }); g.restore(); };
export default {
  leg(g, { t, T }) { g.save(); push(g, 1.02 + t * .12, 540, 1180); leg(g); g.restore(); warm(g, T, { x: 820, y: 700, amb: '#a08cac' }); glow(g, 540, 1220, 380, '#ffd23e', .3 * ease(t, .6, 1.2)); },
  pull(g, { t, T }) { const k = ease(t, .35, 1); g.save(); push(g, 1.26, 540, 1180); leg(g, k, .035 * ease(t, .5, .8)); rim(g, q => { arm(q, [1500, 1500], [1300, 1380], [1040 + k * 380, 1290 + k * 60], 150, MU); at(q, 945 + k * 390, 1260 + k * 80, () => grip(q, FA), .1, 1.05); }); g.restore(); warm(g, T, { x: 820, y: 700, amb: '#a08cac' }); if (t > .6) for (let i = 0; i < 9; i++) el(g, 300 + i * 60, 1330 - (t - .6) * (90 + i * 17 % 60), 20, 14, '#e8d8c055'); },
  page(g, { t, T }) { const k = ease(t, .15, .55); g.save(); push(g, 1.02 + t * .05); top(g, T, () => { if (k < 1) at(g, 540 - k * 700, 860, () => book(g, 1.45), 0, 1 - k * .5, 1); g.save(); g.globalAlpha = clamp(k * 1.4); at(g, 545, 860, () => page(g), -.015, .55 + .37 * k, .92); g.restore(); }, { amb: '#9a8cb0' }); g.restore(); },
  row(g, { t, T }) { paper(g, T, 1.03 + t * .04, 540, 960, () => page(g, ease(t, .3, .75))); red(g, .16, 200, 1000); },
  sign(g, { t, T }) { paper(g, T, 1.55 + t * .1, 1030, 1060, () => page(g, 1, ease(t, .2, .95))); red(g, .24, 200, 1000); },
  seven(g, { t, T }) { g.save(); push(g, 1.03 + t * .05, 800, 820); wall(g, ['#5a628e', '#3e4674', '#20264a']); warm(g, T, { x: 860, y: 260, amb: '#565ca0', c: '#cfe0ff' }); ticks(g, 7, ease(t, .2, .6)); g.restore(); red(g, .3, 980, 850); },
  steps(g, { t, T }) { g.save(); push(g, 1.16 + t * .08, 540, 1520); cellDoor(g, 0, .55); const x = lerp(260, 560, clamp(t / .8)); for (const s of [0, 1]) box(g, x + s * 130 - 50, 1588, 104, 28, '#080a1a', 8); g.restore(); warm(g, T, { x: 860, y: 260, amb: '#4a5094', c: '#cfe0ff', a: .3 }); },
  time(g, { t, T, m }) { g.save(); push(g, 1.04 + t * .06, 540, 900); cellDoor(g, 1); rim(g, q => at(q, 580, 900, () => { boss(q, { dir: -1, look: [-.05, 0], rage: .3, mouth: m('b') * .8 }); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(12,8,34,.45)'; q.fillRect(-600, -600, 1200, 1900); q.globalCompositeOperation = 'source-over'; }, 0, 1.15), { rim: '#ffd890' }); g.restore(); red(g, .2); },
  walk(g, { t, T }) { const b = Math.abs(Math.sin(t * 5)) * 14, s = .8 + t * .05; g.save(); push(g, 1.02 + t * .02); dusk(g, T, 7); for (const [x, f] of [[270, 0], [830, 1]]) rim(g, q => at(q, x, 830 - b, () => { legs(q, t * 5 + f, OL); guard(q, { dir: f ? -1 : 1, look: [0, 0] }); }, 0, s * .92)); rim(g, q => at(q, 545, 830 + b - 10, () => { legs(q, t * 5 + 2, CLOTH.black); con(q, { dir: 1, look: [.1, .4], sad: 1, fear: .4 }); }, .01 * Math.sin(t * 5), s)); g.restore(); dark(g, .82, '#5a5a9a'); },
  doors(g, { t, T }) { const i = Math.min(2, t / .36 | 0), u = t - i * .36; face(g, T, t, q => con(q, { dir: i % 2 ? 1 : -1, look: [i % 2 ? .7 : -.7, 0], fear: .5, sweat: 1 }), { s: 2, y: 890, bg: dusk, rm: G }); g.save(); g.globalAlpha = .5 * (1 - clamp(u / .36)); box(g, (i % 2 ? 1 : 0) * 780 - 100, 0, 420, H, '#0a0c24'); g.restore(); },
  last(g, { t, T }) { const k = ease(t, .55, 1.35); g.save(); push(g, 1.02 + t * .06, 540, 900); cellDoor(g, k * .98); g.restore(); warm(g, T, { x: 540, y: 700, amb: k > .3 ? '#8a84b4' : '#5a5e9c', a: .3 }); glow(g, 600, 900, 500 + k * 900, '#fff0c0', .9 * k); },
  light(g, { t, T }) { g.save(); push(g, 1.02 + t * .05); dawn(g, T); rim(g, q => at(q, 540, 860, () => vera(q, { dir: 1, look: [0, 0], smile: .8, sad: .6 }), 0, 1.6), { rim: '#fff4d0' }); g.restore(); const w = 1 - ease(t, 0, .7); g.fillStyle = `rgba(255,248,225,${w})`; g.fillRect(0, 0, W, H); },
  pros(g, { t, T }) { g.save(); push(g, 1.02 + t * .07); dawn(g, T); rim(g, q => at(q, 850, 960, () => vera(q, { dir: -1, look: [-.2, 0], smile: .5 }), 0, 1)); rim(g, q => at(q, 420, 820, () => prosecutor(q, { dir: 1, look: [.05, 0], rage: .3 }), 0, 1.45)); g.restore(); },
  proof(g, { t, T }) { const k = out(t, 0, .35); g.save(); push(g, 1.02 + t * .06); dawn(g, T); rim(g, q => at(q, 540, 700, () => prosecutor(q, { dir: 1, look: [.05, .1], rage: .3 }), 0, 1.4)); rim(g, q => at(q, 540, lerp(2300, 1340, k), () => { book(q, .95); for (const s of [-1, 1]) at(q, s * 300, 120, () => grip(q, SKIN.warm), 0, -s * 1.25, 1.25); }, -.04)); g.restore(); },
  err(g, { t, T, m }) { face(g, T, t, q => boss(q, { dir: -1, look: [Math.sin(t * 16) * .4, 0], fear: 1, smile: 0, sweat: 1, mouth: m('b') * 1.2 }), { s: 1.95, y: 990, x: 540 + jolt(t, 10, .3), bg: dusk, z: .08 }); },
  no(g, { t, T, m }) { face(g, T, t, q => vera(q, { dir: 1, look: [.02, 0], rage: .45, mouth: m('v') }), { s: 2.15, y: 900, bg: dawn, z: .06 }); },
  taken(g, { t, T }) { g.save(); push(g, 1.03 + t * .05); dusk(g, T, 8); const x = 540 + t * 60; for (const f of [-1, 1]) rim(g, q => at(q, x + f * 270, 860, () => guard(q, { dir: f, look: [f * .3, 0] }), 0, .95)); rim(g, q => at(q, x, 900, () => boss(q, { dir: 1, look: [0, .6], sad: 1, smile: 0 }), .03, .98)); g.restore(); },
};
