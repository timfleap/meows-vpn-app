// Новые планы второй половины: улыбка, комната-сигнал, отъезд сквозь стекло, майка, чай, «ЗВУК» на ноль, титр.
import { H, W, at, box, clamp, ease, glow, lerp, lg, line, out, path, text } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { arm, grip, palm } from '../../warm/src/body.js';
import { cold, rim, warm } from '../../warm/src/light.js';
import { GR, anchor, man } from '../../20-tv-fight/src/people.js';
import { dial, tea } from '../../20-tv-fight/src/props.js';
import { chair, room, sideboard, studio, tv } from '../../20-tv-fight/src/set.js';
import { off, scan, slices, snowy } from '../../20-tv-fight/src/fx.js';
import base, { NIGHT, jail, pound, snow } from '../../20-tv-fight/src/shots2.js';
import { full } from './figure.js';
import { floor, push } from './more.js';
const face = (g, t, T, fn, amb = '#7a5c84') => { g.save(); push(g, 1 + t * .06); at(g, 840, 900, () => tv(g, fn, { bulge: .2 }), 0, 2.7); g.restore(); warm(g, T, { amb, a: .4 }); glow(g, 545, 860, 800, '#5affc0', .22); }; // экран во весь кадр
export default {
  fuzz(g, { t, T }) { // ручку крутят, диктора корёжит
    const k = Math.abs(Math.sin(t * 15)); face(g, t, T, a => { studio(a); at(a, Math.sin(t * 31) * 18, 30, () => anchor(a, { bruise: 1, dir: 1, rage: .7, teeth: k > .55, look: [Math.sin(t * 15), .1] }), Math.sin(t * 15) * .09, 1 + k * .05); snow(a, .16 + k * .3); }, '#8a6a8c'); slices(g, 240, 1290, 20 + k * 70, { n: 36, wave: .7 });
  },
  beg(g, { t, T, m }) { // шепчет в стекло: «Только не переключай»
    face(g, t, T, a => { jail(a, t * .3, { dir: -1, mouth: m('m') * .8, sad: 1, fear: .8, look: [.1, 0] }, 1.02); for (const q of [-1, 1]) at(a, q * 214, 130, () => palm(a, SKIN.warm, -q), q * .08 + Math.sin(t * 34) * .012, .8); snow(a, .07); });
  },
  onair(g, { t, T, m }) { // «В эфире… вы»: лицо диктора во весь экран
    g.save(); push(g, 1 + t * .07); at(g, 840, 900, () => tv(g, a => { studio(a); at(a, 0, 30, () => anchor(a, { bruise: 1, dir: 1, mouth: m('d'), look: [.1, 0], smile: m('d') ? .3 : 1 }), 0, 1); snow(a, .05); }, { tint: '#a8f0d8' }), 0, 2.7); g.restore(); cold(g, T, 545, 850, { r: 1500, k: .7, amb: '#30346a' });
  },
  signal(g, { t, d, T }) { // комната гнётся, как телевизионный сигнал, цвет уходит
    const k = t / d; g.save(); room(g, { on: 0, blur: 3 }); sideboard(g, 1000); floor(g, 1330); g.restore(); cold(g, T, 540, 800, { r: 1500, amb: '#474c90' }); rim(g, q => at(q, 540, 1400, () => full(q, { dir: -1, mouth: 1, look: [0, 0], hands: [[-120, -1010], [120, -1010]], step: t * 5 }), Math.sin(t * 9) * .06, 1.1), NIGHT); slices(g, 0, H, 60 + k * 170, { n: 60, wave: 1.2 }); scan(g, .3 + k * .5); g.save(); g.globalCompositeOperation = 'saturation'; g.globalAlpha = clamp(k * 1.4); g.fillStyle = '#808080'; g.fillRect(0, 0, W, H); g.restore(); snowy(g, 0, 0, W, H, .05 + k * k * .4);
  },
  pull(g, { t, d, T }) { // отъезд сквозь выпуклое стекло: он внутри экрана
    const k = ease(t, 0, d * .85), z = Math.exp(lerp(Math.log(4.6), Math.log(1.02), k)), x = lerp(540 + 110 * 4.6, 540, k), y = lerp(860 + 46, 700, k); g.save(); room(g, { swing: .03 }); sideboard(g, y + 330 * z); at(g, x, y, () => tv(g, a => { jail(a, t, { dir: 1, mouth: .8 }); pound(a, t); snow(a, .3 * (1 - k) + .08); }, { bulge: (1 - k) * .8 }), 0, z); g.restore(); warm(g, T, { a: k }); snowy(g, 0, 0, W, H, .55 * (1 - clamp(t / .3)));
  },
  shirt(g, { t, T }) { // майка с пятнами, камера поднимается к лицу
    const k = ease(t, .15, .85), y = lerp(180, 830, k); g.save(); room(g, { blur: 12 }); g.restore(); warm(g, T); rim(g, q => { at(q, 540, y - 200, () => chair(q), 0, 1.7); at(q, 540, y, () => anchor(q, { wear: 'tank', bruise: 1, dir: -1, look: [-.2, .2], smile: 1 }), 0, 1.7); });
  },
  sip(g, { t, T }) { // пьёт чай, жмурится
    const s = ease(t, .1, .4), x = lerp(250, 452, s), y = lerp(1420, 1090, s); g.save(); push(g, 1 + t * .04); room(g, { kind: 'window', blur: 12 }); g.restore(); warm(g, T); rim(g, q => { at(q, 600, 560, () => chair(q), 0, 1.5); at(q, 600, 820, () => anchor(q, { wear: 'tank', bruise: 1, dir: -1, blink: s > .7, look: [-.4, .6], smile: s < .5 ? .8 : 0 }), Math.sin(t * 3) * .01, 1.5); arm(q, [180, 1900], [130, 1720], [x + 30, y + 130], 160, GR); at(q, x, y, () => { tea(q, t); at(q, 50, 42, () => grip(q, SKIN.grey), 0, .82); }, s * .32, 1.6); });
  },
  mute(g, { t, T }) { // серая рука выкручивает «ЗВУК» на ноль
    const a = lerp(1.2, -2.2, ease(t, .25, .95)), q0 = a * .5; g.save(); push(g, 1 + t * .03); room(g, {}); at(g, -420, 1010, () => tv(g, b => { jail(b, t * (1 - .5 * ease(t, .3, 1)), { mouth: 1, dir: 1 }, 1); pound(b, t, .9); snow(b, .06); }, { knobless: true }), 0, 2.05); box(g, 120, 640, 330, 120, '#fff0cc', 18, INK, 7); text(g, 'ЗВУК', 285, 704, 84, '#8a2430'); g.restore(); warm(g, T); dial(g, 285, 900, a, 2.1);
    rim(g, q => { arm(q, [1260, 1560], [960, 1330], [470, 980], 150, GR); at(q, 392, 938, () => grip(q, SKIN.grey), q0 * .35, 1.3); }); g.save(); g.globalAlpha = ease(t, .9, 1.05); path(g, 'M600 560 H660 L740 490 V730 L660 660 H600 Z', '#fff4e0', INK, 9); line(g, [[790, 550], [900, 670]], INK, 40); line(g, [[900, 550], [790, 670]], INK, 40); line(g, [[790, 550], [900, 670]], '#ff4a4a', 24); line(g, [[900, 550], [790, 670]], '#ff4a4a', 24); g.restore();
  },
  title(g, { t, d }) { // щелчок кинескопа, вопрос и «ждите продолжения»
    off(g, t); if (t < .22) return; const k = clamp((t - .22) / .1), n = clamp((t - .6) / .12); g.save(); g.globalAlpha = k; glow(g, 540, 800, 700, '#5affc0', .12); text(g, 'КТО', 540, 640, 150, '#fff4e0'); text(g, 'НА ВТОРОМ', 540, 800, 130, '#fff4e0'); text(g, 'КАНАЛЕ?', 540, 960, 170, '#ffd23e'); g.globalAlpha = n; box(g, 110, 1120, 860, 130, '#ff4a4a', 65); text(g, 'ЖДИТЕ ПРОДОЛЖЕНИЯ', 540, 1188, 58, '#fff'); g.restore();
  },
};
