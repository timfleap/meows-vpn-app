// Печать, звонок, бег домой, Вера со свечой, две чашки, забытый конверт.
import { at, box, clamp, ease, el, glow, lerp, lg, line, out, path, shade, text } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { arm, fist, grip } from '../../warm/src/body.js';
import { rim, warm } from '../../warm/src/light.js';
import { MU, OL, guest, kolya, legs, vera } from '../../22-censor-1/src/people.js';
import { envelope, hw, mark, stamper } from '../../22-censor-1/src/paper.js';
import { desk, night, office, snow } from '../../22-censor-1/src/set.js';
import { cup, fence, house, kitchen, street, table } from '../../22-censor-1/src/home.js';
import { H, LAMP, W, byCandle, candle, covered, dark, guestFore, near, phoneTalk, push, talkArm, top } from './base.js';
import { porch } from './place.js';
const plate = (g, s, t, c = '#2a56a8') => at(g, 540, 330, () => { box(g, -390, -86, 780, 172, c, 22, '#fff', 12); text(g, s, 0, 6, 100, '#fff'); }, -.02, out(t, .05, .3));
export const badge = (g, s, t, y = 330) => at(g, 540, y, () => { box(g, -250, -76, 500, 152, '#e8303a', 76, INK, 9); text(g, s, 0, 6, 92, '#fff'); }, -.03, out(t, .05, .3));
export function runner(g, t, T, { s = .8, y = 700, v = 8.5 } = {}) { // бежит на нас без шапки, пар изо рта
  const b = Math.abs(Math.sin(t * v)) * 40 * s, a = Math.sin(t * v); shade(g, 540, y + 1640 * s, 300 * s, 50 * s, .4); rim(g, q => at(q, 540, y - b, () => { legs(q, t * v, OL); kolya(q, { dir: a > 0 ? 1 : -1, fear: .9, look: [0, .1], mouth: .5, sweat: 1 }); for (const k of [-1, 1]) { const u = a * k; arm(q, [k * 262, 372], [k * 350, 640 + u * 30], [k * (200 - u * 50), 590 - u * 170], 120, OL); at(q, k * (200 - u * 50), 570 - u * 170, () => fist(q), 0, .72); } }, a * .03, s), { rim: '#cfe0ff' }); for (let i = 0; i < 3; i++) { const u = (t * 1.4 + i / 3) % 1; glow(g, 540 + (i - 1) * 40, y - b + 110 * s - u * 60, 60 + u * 130, '#dfe8ff', .35 * (1 - u)); }
}
export default {
  hold(g, { t, T, m }) { // держит печать и смотрит в глаза
    g.save(); push(g, 1.03 + t * .04); office(g, { blur: 13 }); warm(g, T, LAMP); rim(g, q => at(q, 440, 850, () => kolya(q, { dir: 1, look: [.05, .05], sad: .8, fear: .25, tired: 1, mouth: m('k') * .8 }), 0, 1.6)); rim(g, q => at(q, 850, 1190 - out(t, 0, .4) * 90, () => { arm(q, [260, 760], [190, 330], [30, 0], 150, OL); stamper(q); at(q, 0, -110, () => fist(q), 0, .95); }, .1, 1.12)); g.restore();
  },
  kill(g, { t, T, m }) { g.save(); push(g, 1 + ease(t, 0, 1.4) * .16, 540, 820); near(g, T, q => kolya(q, { dir: 1, look: [0, 0], sad: 1, fear: .5, sweat: .5, mouth: m('k') * .8 }), { s: 2.3, y: 900, amb: '#7a5a98' }); g.restore(); glow(g, 80, 900, 900, '#ff3a3a', .3 * ease(t, .4, 1)); },
  seal(g, { t, T, hit }) { // удар печатью ровно на слове «печатью»
    const k = clamp((t - hit + .14) / .14), u = t - hit, sh = u > 0 && u < .22 ? Math.sin(u * 90) * 14 : 0; g.save(); g.translate(sh, 0); push(g, 1.08 + t * .05); top(g, T, () => at(g, 520, 850, () => { envelope(g, { to: 'маме', from: 'Серёжи', w: 880, h: 580 }); if (u > 0) at(g, -20, 190, () => mark(g, 'НЕ ПРОПУЩЕНО', '#d8283a', 1), -.08, 1.05); }, .05)); g.restore(); const y = lerp(200, 1010, u < 0 ? k * k : 1 - ease(u, .16, .42)); rim(g, q => at(q, 640, y - 60, () => { stamper(q); at(q, 0, -110, () => fist(q), 0, .95); }, -.1, 1.25)); if (u > 0 && u < .1) { g.fillStyle = '#fff6'; g.fillRect(0, 0, W, H); }
  },
  talk(g, { t, T, m }) { // Вера у телефона, гостья спиной к нам
    g.save(); push(g, 1.04 + t * .02); kitchen(g, { open: 1 }); warm(g, T, { x: 800, y: 130, amb: '#b498b0' }); rim(g, q => at(q, 640, 760, () => { vera(q, { dir: -1, look: [-.3, .1], smile: 1, mouth: m('p') }); talkArm(q, MU, { ...SKIN.warm, base: '#f8cba4' }); }, 0, 1.08)); table(g, 1440); at(g, 700, 1430, () => cup(g, t)); g.restore(); guestFore(g, lerp(-300, 190, ease(t, 1.1, 1.8)), 1040, 1.2); badge(g, 'СЕРИЯ 2', t, 250);
  },
  hear(g, { t, T }) { phoneTalk(g, T, { look: [Math.sin(t * 40) * .05, 0], fear: 1, sweat: 1, mouth: .15 }, 1.5 + ease(t, 0, 1.5) * .6, '#4a50a0'); glow(g, 60, 1000, 900, '#ff4a3a', .18); },
  empty(g, { t, T }) { g.save(); push(g, 1 + t * .07, 380, 960); street(g); house(g, 540, 1240, 1.25, { n: 2 }); fence(g, 1250); for (const s of [0, 1]) for (const r of [-.5, .5]) at(g, [335, 735][s], 1020, () => box(g, -150, -20, 300, 40, '#4a4054', 4, INK, 6), r); g.restore(); snow(g, t); night(g, T, 540, 1000, { r: 1500, c: '#4a5080', k: 0, tint: .3 }); plate(g, 'САДОВАЯ, 2', t, '#3a4468'); },
  ran(g, { t, d, T }) { const k = t / d; g.save(); push(g, 1 + k * .25, 540, 900); g.translate(Math.sin(t * 17) * 8, Math.abs(Math.sin(t * 17)) * 10); street(g); g.restore(); night(g, T, 540, 500, { r: 1000, amb: '#6a74b8', k: .1, tint: .15 }); runner(g, t, T, { s: lerp(.7, 1.12, k * k), y: 640 }); snow(g, t * 1.8, 130, .9, 260); },
  ajar(g, { t, T }) { g.save(); push(g, 1.02 + t * .22, 540, 950); porch(g, .8 + .16 * Math.sin(t * 4)); g.restore(); snow(g, t, 90, .85, 160); night(g, T, 300, 500, { r: 1100, c: '#5a64a0', k: .08, tint: .25 }); },
  gloom(g, { t, T }) { g.save(); push(g, 1.05 + t * .08); kitchen(g, { open: 1, blur: 5, swing: Math.sin(t * 2.4) * .16 }); table(g, 1420); at(g, 700, 1400, () => cup(g, t)); g.restore(); night(g, T, 330, 520, { r: 800, c: '#6a7ac0', amb: '#2c3468', k: .05, tint: .6 }); },
  shout(g, { t, T }) { const k = out(t, 0, .15); g.save(); push(g, .92 + .14 * k); kitchen(g, { open: 1, blur: 16 }); night(g, T, 200, 500, { r: 900, c: '#7a88d0', amb: '#343c78', k: .05, tint: .5 }); rim(g, q => at(q, 540, 860, () => kolya(q, { dir: 1, fear: 1, look: [.3, 0], mouth: 1, sweat: 1 }), Math.sin(t * 50) * .008, 2), { rim: '#9ab8ff' }); g.restore(); },
  candle(g, { t, T, m }) { // из темноты выплывает лицо со свечой
    const k = ease(t, .05, .4), y = lerp(1750, 1480, k); kitchen(g, { open: 1, blur: 13 }); dark(g, .75); byCandle(g, T, 500, y - 180, k); rim(g, q => at(q, 560, 800, () => vera(q, { dir: -1, look: [-.15, 0], fear: .3 * (1 - ease(t, .9, 1.4)), smile: ease(t, .9, 1.4), mouth: m('v') }), 0, lerp(1.5, 1.62, k)), { rim: '#ffc060' }); rim(g, q => { arm(q, [1100, 1800], [900, 1720], [560, y + 40], 150, MU); at(q, 470, y + 36, () => grip(q, SKIN.warm), 0, 1.05); }); candle(g, 470, y - 20, T, 1.35);
  },
  alive(g, { t, T }) { g.save(); push(g, 1.04 - t * .03); kitchen(g, { open: 1, blur: 16 }); dark(g, .6); byCandle(g, T, 300, 1250); rim(g, q => at(q, 540, 880 + ease(t, 0, .6) * 24, () => kolya(q, { dir: -1, blink: t > .12, sad: .7, smile: .5, sweat: 1, mouth: .15 }), -.02, 1.9), { rim: '#ffc060' }); g.restore(); },
  cups(g, { t, T }) { g.save(); push(g, 1.02 + t * .08, 540, 1150); kitchen(g, { open: 1, blur: 12 }); dark(g, .7); byCandle(g, T, 540, 820); table(g, 1050); at(g, 250, 1240, () => cup(g, T), 0, 1.6); at(g, 830, 1240, () => cup(g, T + 1), 0, 1.6); g.restore(); candle(g, 540, 1130, T, 1.4); },
  steam(g, { t, T }) { const k = out(t, .1, .5); g.save(); push(g, 1.05 + t * .05); kitchen(g, { open: 1, blur: 18 }); dark(g, .7); byCandle(g, T, 200, 500); table(g, 1150); at(g, 460, 1080, () => cup(g, T), 0, 3); g.restore(); glow(g, 460, 720, 460, '#ffb060', .4 * k); rim(g, q => { const x = lerp(1250, 800, k); arm(q, [1400, 1700], [1200, 1400], [x + 60, 1130], 190, OL); at(q, x, 1110, () => grip(q, SKIN.warm), .1, 1.6); }); },
  kind(g, { t, T, m }) { kitchen(g, { open: 1, blur: 10 }); dark(g, .65); byCandle(g, T, 220, 1060); g.save(); push(g, 1 + t * .03); rim(g, q => at(q, 610, 820, () => vera(q, { dir: -1, look: [-.35, .05], smile: 1, mouth: m('v') }), .03 * Math.sin(t * 3), 1.5), { rim: '#ffc060' }); g.restore(); table(g, 1500); candle(g, 210, 1490, T, 1.4); at(g, 760, 1500, () => cup(g, T)); },
  asked(g, { t, T }) { // какой была эта встреча: гостья слушает, Вера рассказывает
    g.save(); push(g, 1.05 + t * .05); kitchen(g, { open: 1 }); warm(g, T, { x: 800, y: 130, amb: '#c0a0b0' }); rim(g, q => at(q, 730, 790, () => vera(q, { dir: -1, look: [-.7, .1], smile: 1, mouth: .2 + .3 * Math.abs(Math.sin(t * 11)) }), .02 * Math.sin(t * 5), 1.05)); table(g, 1430); at(g, 610, 1420, () => cup(g, t)); g.restore(); guestFore(g, 215 + t * 14, 1000, 1.3); glow(g, 540, 200, 1200, '#ffe0a0', .25);
  },
};
