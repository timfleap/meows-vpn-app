// Планы второй половины: не погас, ладони, волна помех, обмен, «КАНАЛ 2», чёрный экран.
import { H, W, at, box, clamp, ease, glow, inn, lerp, out, text } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { arm, cap, fist, grip, palm, tube } from '../../warm/src/body.js';
import { cold, rim, warm } from '../../warm/src/light.js';
import { CUFF, GR, S, SLEEVE, anchor, man } from './people.js';
import { dial, plug, pliers, tea } from './props.js';
import { chair, room, sideboard, studio, tv } from './set.js';
import { burst, off, slices, snowy } from './fx.js';
export const NIGHT = { rim: '#7affd0', shade: '#1a4a9a5a', a: 1 }, snow = (a, k) => snowy(a, -420, -320, 640, 640, k);
export const jail = (a, t, o = {}, s = .84) => { studio(a); at(a, Math.sin(t * 13) * 10, 50, () => man(a, { fear: 1, mouth: .7, look: [0, .1], sweat: 1, ...o }), Math.sin(t * 11) * .03, s); }; // мужик внутри экрана
export const pound = (a, t, s = .8) => { for (const q of [-1, 1]) { const k = Math.max(0, Math.sin(t * 15 + q * 1.57)); at(a, q * 204, 110 - k * 40, () => { cap(a, [q * 40, 380], [0, 110], 110, S); fist(a); }, q * .1, s + k * .16); } };
export default {
  glow(g, { t, T }) { // вилка в руке, а телевизор за спиной горит всё ярче
    const k = ease(t, .1, 1), z = Math.sin(t * 55) * 5, e = 1 + t * .05; g.save(); g.translate(540, 900); g.scale(e, e); g.translate(-540, -900); room(g, { on: 0, kind: 'window', lampX: 960 }); sideboard(g, 790); at(g, 560, 500, () => tv(g, a => { studio(a); at(a, 0, 44, () => anchor(a, { bruise: 1, dir: 1, look: [.1, .9], smile: k * .6 }), 0, .86); snow(a, .08); }), Math.sin(t * 90) * .004, .88); g.restore(); cold(g, T, 480, 500, { r: lerp(1050, 1500, k), k: .5 + k * .6, amb: '#474c90' });
    rim(g, q => { at(q, 610, 1172, () => man(q, { fear: t < .5 ? .4 : 1, dir: -1, look: t < .5 ? [-.9, .9] : [.1, 0], mouth: t < .5 ? 0 : .35, sweat: 1 }), z * .001, 1.08); arm(q, [40, 1980], [70, 1700], [214 + z, 1400], 130, S); at(q, 214 + z, 1270 + z, () => { plug(q); at(q, -10, 60, () => grip(q, SKIN.warm)); }, -.1, 1.15); }, NIGHT);
  },
  palms(g, { t, T, m, smileAt = 1.86 }) { // ладони на стекле и холодная улыбка
    const u = ease(t, 0, .5), e = 1 + t * .035; g.save(); g.translate(540, 840); g.scale(e, e); g.translate(-540, -840); room(g, { on: 0 }); sideboard(g, 1410); at(g, 732, 850, () => tv(g, a => { studio(a); at(a, 0, lerp(200, 44, u), () => anchor(a, { bruise: 1, dir: 1, mouth: m('d') * 1.2, smile: t > smileAt || t < .2 ? 1 : .35, look: [.15, 0] }), 0, .92); for (const q of [-1, 1]) { const k = out(t, q < 0 ? .3 : .5, q < 0 ? .42 : .62); if (k > 0) at(a, q * 216, lerp(380, 86, k), () => { cap(a, [q * 30, 420], [0, 190], 140, SLEEVE); cap(a, [q * 4, 200], [0, 150], 116, CUFF, { cap: 'butt' }); palm(a, SKIN.grey, -q); }, q * -.08, .86 + k * .04); } snow(a, .05); }, { bulge: .15, tint: '#a8f0d8' }), 0, 1.72); g.restore(); cold(g, T, 545, 830, { r: 1300, k: .8, amb: '#30346a' });
  },
  wave(g, { t, d, T }) { // помехи глотают комнату
    const k = t / d, z = lerp(1.72, .8, ease(t, .12, d)); g.save(); room(g, { on: 0 }); sideboard(g, 870 + 330 * z); at(g, 540 + 110 * z, 850, () => tv(g, a => { studio(a); at(a, 0, 40, () => anchor(a, { rage: 1, teeth: 1, bruise: 1, dir: 1 }), 0, 1); for (const q of [-1, 1]) at(a, q * 190, 110, () => fist(a, SKIN.grey, { bruise: 1 }), 0, 1.3 + out(t, 0, .1) * .5); }, { bulge: 1.6 }), 0, z); g.restore(); cold(g, T, 545, 850, { r: 1500, amb: '#3a3f7a' }); burst(g, 540, 850, 300, t / .1, '#e8fff4', '#5affc0'); slices(g, 0, H, 40 + k * 300, { n: 44, wave: 1 }); snowy(g, 0, 0, W, H, clamp(k * 1.5 - .25) * .9);
  },
  swap(g, { t, T }) { // поменялись местами
    const s = ease(t, .45, .85) - ease(t, 1.35, 1.65), z = 1.12 - .12 * out(t, 0, .4), x = lerp(330, 548, s), y = lerp(1500, 1300, s); g.save(); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900); room(g, { swing: .03 }); sideboard(g, 780); at(g, 330, 540, () => tv(g, a => { jail(a, t, { dir: 1 }); pound(a, t); snow(a, .08); }), Math.sin(t * 15) * .004, .7); g.restore(); warm(g, T);
    g.save(); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900); rim(g, q => { at(q, 660, 960, () => chair(q)); at(q, 670, 1130, () => anchor(q, { wear: 'tank', bruise: 1, blink: s > .8, look: [.1, .2], smile: s > .3 ? 0 : .8 }), Math.sin(t * 2) * .01, .96); arm(q, [930, 1600], [980, 1850], [800, 1850], 104, GR); at(q, 700, 1790, () => pliers(q, .1), 1.75, .95); at(q, 716, 1842, () => grip(q, SKIN.grey), 1.3, .8); arm(q, [396, 1600], [290, 1830], [x + 24, y + 80], 104, GR); at(q, x, y, () => { tea(q, t); at(q, 50, 42, () => grip(q, SKIN.grey), 0, .82); }, s * .32, 1.02); }); g.restore(); snowy(g, 0, 0, W, H, .8 * (1 - clamp(t / .18)));
  },
  inside(g, { t, T, m }) { const e = 1 + t * .05; g.save(); g.translate(540, 840); g.scale(e, e); g.translate(-540, -840); room(g, {}); sideboard(g, 1410); at(g, 732, 850, () => tv(g, a => { jail(a, t, { mouth: m('m') * 1.3, sad: 1, dir: -1 }, .98); pound(a, t, .94); snow(a, .08); }), Math.sin(t * 15) * .004, 1.72); g.restore(); warm(g, T, { amb: '#7a5c84' }); glow(g, 545, 850, 760, '#5affc0', .22); },
  doze(g, { t, T, ct = .46 }) { // t = ct — пассатижи задели ручку
    const k = inn(t, ct - .32, ct), c = t > ct, n = out(t, ct - .36, ct + .04), x = lerp(500, 372, k), y = lerp(620, 872, k); g.save(); room(g, {}); at(g, -560, 1210, () => tv(g, a => { jail(a, t); snow(a, .1); }, { knobless: true }), 0, 2.1); g.restore(); warm(g, T); dial(g, 116, 811, c ? 1.05 : .4, 2.1);
    rim(g, q => { at(q, 790, 1040, () => chair(q), .03); at(q, 790, 1180 + n * 40, () => anchor(q, { wear: 'tank', bruise: 1, blink: true, mouth: lerp(1, .12, n) }), lerp(-.05, .26, n), .96); arm(q, [560, 1660], [410, 1330], [x + 26, y + 100], 104, GR); at(q, x, y, () => { at(q, -20, -10, () => pliers(q, .06), -1.35, 1); grip(q, SKIN.grey); }, 0, .95); }); if (c) burst(g, 226, 850, 130, (t - ct) / .16);
  },
  stamp(g, { t, d, T, st = 0 }) { // мужика режет на полосы
    const k = clamp((t - st) / (d - st)) + (t < st ? .22 * Math.max(0, Math.sin(t * 9)) ** 6 : 0); g.save(); room(g, {}); sideboard(g, 1410); at(g, 732, 850, () => tv(g, a => { jail(a, t, { look: [0, 1], mouth: 1, sad: 1, dir: -1 }, .98); for (const q of [-1, 1]) at(a, q * 206, 110, () => { cap(a, [q * 20, 380], [0, 130], 104, S); palm(a, SKIN.warm, -q); }, q * .12 + Math.sin(t * 40) * .04, .9); snow(a, .08 + k * .45); }), 0, 1.72); g.restore(); warm(g, T, { amb: '#6a5080' }); glow(g, 545, 850, 760, '#5affc0', .25); slices(g, 460, 1230, 20 + k * k * 420, { x0: 40, x1: 1046, n: 30, wave: .5 });
    if (t >= st && Math.floor(t * 24) % 7 !== 3) at(g, 545, 850, () => { glow(g, 0, 0, 620, '#dffff4', .5); box(g, -400, -104, 800, 208, '#f8fffb', 18, INK, 9); text(g, 'КАНАЛ 2', 0, 8, 146, '#c8242e'); }, -.06, 1 + .3 * (1 - out(t, st, st + .1)));
  },
  black(g, { t }) { off(g, t); if (t > .2) { g.globalAlpha = clamp((t - .2) / .06); text(g, 'ПРОДОЛЖЕНИЕ', W / 2, 800, 108, '#fff4e0'); text(g, 'СЛЕДУЕТ', W / 2, 930, 108, '#ffd23e'); } },
};
