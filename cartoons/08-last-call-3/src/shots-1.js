// Планы 1–8: правило, побег, звонок маме, настоящий Громов и его условие.
import { W, H, at, box, cam, clamp, ease, el, glow, lerp, lg, text } from '../../04-zero-gravity/src/kit.js';
import { dark, dust, flash, fog, glitch, rain } from '../../06-last-call/src/atmo.js';
import { sky } from '../../06-last-call/src/church.js';
import { face } from '../../06-last-call/src/emily.js';
import { phoneCall, wave } from '../../06-last-call/src/office.js';
import { linda, scan, talk } from '../../06-last-call/src/shots-1.js';
import { gromov, silent } from './cast.js';
import { hospital, mono, peephole, phone, runner } from './props.js';
const red = (s, x, y, z, g) => { g.save(); g.shadowColor = '#ff2a3a'; g.shadowBlur = 40; text(g, s, x, y, z, '#ff4552'); g.restore(); };
export default {
  rule: { draw(g, { t, d, word }) {
    const c = word(0, 5) - .15; g.fillStyle = lg(g, 0, 0, 0, H, '#12070b', '#05060a'); g.fillRect(0, 0, W, H);
    if (t < c) { glow(g, 540, 900, 900, '#7a1622', .55); g.save(); cam(g, 540, 900, 1 + t * .02, 0, 900); g.save(); g.shadowColor = '#ff2a3a'; g.shadowBlur = 60; mono(g, '12:00', 540, 930, 306, t % 1 < .55 ? '#ff4552' : '#ff8a92'); g.restore(); const k = ease(t, word(0, 2), word(0, 2) + .3); g.save(); g.globalAlpha = k; box(g, 180, 1120, 720, 120, '#ff4552', 18); text(g, 'НИ ОДНОГО СЛОВА', 540, 1183, 64, '#fff'); g.restore(); g.restore(); text(g, 'ПОСЛЕДНИЙ ЗВОНОК', 540, 290, 78, '#fff'); red('ЧАСТЬ 3 · ФИНАЛ', 540, 420, 100, g); }
    else { const u = t - c, k = ease(t, word(0, 9), d); g.save(); cam(g, 540, 800, 1 + u * .035, 0, 800); glow(g, 540, 420, 900, '#ff2030', .5); g.save(); g.globalAlpha = .25 + .6 * k; at(g, 700, 470, () => face(g, { t, mouth: .1 + .5 * k }), .12, 2.1); g.restore(); silent(g, t, 480, 960, 1.95, { look: [.7 * k, -.4 * k] }, { rim: '#ff6a74' }); g.restore(); }
    scan(g, t, '#ff5a66'); glitch(g, t, t < .25 ? .8 : t > c && t < c + .15 ? .6 : 0); } },
  run: { draw(g, { t, d }) { const k = ease(t, 0, d), fl = flash(t, .5); g.save(); cam(g, 540, lerp(980, 1010, k), 1.05 + k * .12, Math.sin(t * 6) * .008, 860); sky(g, t, fl); hospital(g, t); at(g, 540 + Math.sin(t * 6.5) * 10, lerp(1290, 1560, k), () => runner(g, t), 0, lerp(.55, 1.05, k)); g.restore(); fog(g, t, '#9db8d8', .35, 900, 1920, 3.4, 90); rain(g, t, 170, .45); } },
  mom: { shake: ({ at: A }) => A(1) - .75, draw(g, { t, d, at: A, word }) {
    const c = A(1) - .75; if (t < c) { const j = Math.sin(t * 90) * 5 * (t % 1.4 < .8 ? 1 : 0); g.save(); g.translate(j, 0); phoneCall(g, t, { name: 'ЛИНДА', note: '', time: '02:41', by: 1130 }); g.restore(); return; }
    const u = t - c, k = clamp(u / (d - c)); g.save(); cam(g, 540, 780, 1 + u * .02, 0, 780); peephole(g, t, t > word(1, 3) ? lerp(.74, 1, ease(t, word(1, 3), d)) : ease(t, c, word(1, 3)) * .7, { mouth: talk(t, A(1), d - 1.4, .22) }); g.restore(); glitch(g, t, t > word(1, 3) && t < word(1, 3) + .14 ? .8 : t > d - .2 ? .8 : 0); } },
  doubt: { draw(g, { t, d, at: A }) { g.save(); cam(g, 540, 780, 1.02 + t * .04, 0, 790); linda(g, t, { fear: .75, mouth: talk(t, A(0), d - .5, .4), look: [.5, 0], sweat: true }, { bg: .1, c: '#ffc27a', gown: 1, z: 2.15 }); g.restore(); rain(g, t, 90, .35); } },
  real: { draw(g, { t, d, at: A, word }) { const k = ease(t, word(0, 3) - .2, word(0, 5) + .3); g.save(); cam(g, lerp(500, 800, k), lerp(800, 700, k), lerp(1.02, 1.42, k), 0, 800); gromov(g, t, { mouth: talk(t, A(0), d - 1, .4), look: [.15 + .7 * k, 0] }); g.restore(); if (k > .5) { g.save(); g.globalAlpha = (k - .5) * 2; box(g, 300, 200, 480, 96, '#07090ed0', 20, '#5affb0', 5); mono(g, 'ОТРАЖЕНИЕ ЕСТЬ', 540, 250, 48, '#5affb0'); g.restore(); } } },
  plan: { draw(g, { t, d, at: A, word }) {
    const c = word(0, 11) - .2, m = word(0, 13) - .15; if (t < c) { const v = ease(t, word(0, 0), c), h = Math.floor(261427 + t); g.fillStyle = lg(g, 0, 0, 0, H, '#14181f', '#07080b'); g.fillRect(0, 0, W, H); g.save(); cam(g, 540, 800, 1 + t * .035, 0, 800); phone(g, 540, 760, 1.28, -.05, s => { s.save(); s.globalAlpha = .2 + .6 * v; at(s, 0, 40, () => face(s, { t, mouth: .08 + .1 * v }), Math.sin(t) * .04, 1.15); s.restore(); mono(s, 'разговор идёт', 0, -330, 36, '#c9d0da'); mono(s, `${Math.floor(h / 3600)}:${String(Math.floor(h / 60) % 60).padStart(2, '0')}:${String(h % 60).padStart(2, '0')}`, 0, -272, 62, t % 1 < .5 ? '#ff5a66' : '#fff'); wave(s, -190, 330, 380, 10 + 40 * Math.abs(Math.sin(t * 3)), t, '#ff3b46', 5); }); g.restore(); scan(g, t, '#ff5a66'); glitch(g, t, Math.sin(t * 5) > .96 ? .4 : 0); return; }
    if (t < m) { g.save(); cam(g, 540, 800, 1.1 + (t - c) * .05, 0, 800); gromov(g, t, { mouth: talk(t, c + .2, m, .4) }); g.restore(); return; }
    const u = t - m; g.save(); cam(g, 500, 790, 1.26 + u * .05, 0, 800); gromov(g, t, { mouth: talk(t, m, d - .5, .4) }); g.restore(); dark(g, .25); const k = ease(t, word(0, 15) - .1, word(0, 15) + .2); g.save(); g.globalAlpha = k; g.shadowColor = '#ff2a3a'; g.shadowBlur = 50; mono(g, '12:00', 540, 280, 230, '#ff4552'); g.restore(); } },
  hush: { draw(g, { t, d, at: A }) { g.save(); cam(g, 460, 780, 1.45 + t * .06, 0, 800); gromov(g, t, { mouth: talk(t, A(0), d - 1, .12), finger: 1, look: [.1, 0] }); g.restore(); dark(g, .22); } },
};
