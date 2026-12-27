// Планы второй половины: не погас, ладони, волна помех, обмен, «КАНАЛ 2», чёрный экран.
import { C, H, W, at, clamp, lerp, pen, ring, shape, stroke } from '../../ink/src/pen.js';
import { ease, inn, out } from '../../ink/src/motion.js';
import { txt } from '../../ink/src/type.js';
import { SK, SLEEVE, fist, grip, limb, palm, pliers, plug, tea } from './hands.js';
import { anchor, man } from './people.js';
import { chair, dial, room, sideboard, studio, tv } from './set.js';
import { burst, gloom, lamp, off, slices, snowy } from './fx.js';
const jail = (g, t, o = {}, s = .7) => { studio(g); at(g, Math.sin(t * 13) * 10, 50, () => man(g, { L: SK.grey, fear: 1, j: .8, look: [0, .1], ...o }), Math.sin(t * 11) * .03, s); }; // мужик внутри экрана
const pound = (g, t, s = .62) => { for (const q of [-1, 1]) { const k = Math.max(0, Math.sin(t * 15 + q * 1.57)); at(g, q * 200, 120 - k * 40, () => { limb(g, [[q * 60, 420], [q * 20, 220], [0, 60]], 130, 110, SK.grey); fist(g, SK.grey); }, q * .1, s + k * .14); } };
export default {
  glow(g, { t }) { // вилка в руке, а телевизор за спиной горит всё ярче
    const k = ease(t, .1, 1), z = Math.sin(t * 55) * 5; g.save(); g.translate(540, 900); g.scale(1 + t * .05, 1 + t * .05); g.translate(-540, -900); room(g, { bulb: 0 }); sideboard(g, 800); at(g, 540, 510, () => tv(g, () => { studio(g); at(g, 0, 40, () => anchor(g, { bruise: 1, look: [.1, .8], rage: .1 }), 0, .7); snowy(g, -330, -290, 660, 580, .1); }), Math.sin(t * 90) * .004, .88);
    at(g, 600, 1240, () => man(g, { L: SK.green, fear: t < .5 ? .5 : 1, look: t < .5 ? [-.9, .9] : [0, -.1], j: t < .5 ? .1 : .5 }), z * .001, .84); limb(g, [[60, 2060], [90, 1760], [230 + z, 1470]], 190, 130, SK.green, { w: 13 }); at(g, 230 + z, 1330 + z, () => { plug(g); at(g, 0, 60, () => grip(g, SK.green)); }, -.12, 1.1); g.restore(); gloom(g, 460, 540, lerp(1250, 1900, k), 1, ['#e8fff2', '#4fa890', '#0a1c20']);
  },
  palms(g, { t, d, m }) { // ладони на стекле и холодная улыбка
    const u = ease(t, 0, .5), j = m('d'), e = 1 + t * .035; g.save(); g.translate(540, 860); g.scale(e, e); g.translate(-540, -860); room(g, { bulb: 0 }); sideboard(g, 1440); at(g, 732, 880, () => tv(g, () => { studio(g); at(g, 0, lerp(190, 40, u), () => anchor(g, { bruise: 1, open: 1, look: [0, 0], j, smile: t > 1.88 ? 1 : t < .15 ? ease(t, 0, .15) * .5 : .04 }), 0, .74); for (const q of [-1, 1]) { const k = out(t, q < 0 ? .3 : .5, q < 0 ? .42 : .62); if (k > 0) at(g, q * 212, lerp(330, 92, k), () => { limb(g, [[q * 40, 480], [q * 20, 300], [0, 130]], 170, 130, SLEEVE, { cuff: 1 }); palm(g, SK.grey, -q, .8 + k * .2); }, q * -.08, .74); } snowy(g, -330, -290, 660, 580, .07); }, { bulge: .15 }), 0, 1.72); g.restore(); gloom(g, 545, 860, 1300, 1, ['#f0fff6', '#4fa890', '#0a1c20']);
  },
  wave(g, { t, d }) { // помехи глотают комнату
    const k = t / d, z = lerp(1.72, .8, ease(t, .12, d)); g.save(); room(g, { bulb: 0 }); sideboard(g, 900 + 330 * z); at(g, 540 + 110 * z, 880, () => tv(g, () => { studio(g); at(g, 0, 40, () => anchor(g, { rage: 1, bruise: 1 }), 0, .85); for (const q of [-1, 1]) at(g, q * 170, 90, () => fist(g, SK.grey, { bruise: 1 }), 0, 1.1 + out(t, 0, .1) * .4); }, { bulge: 1.6 }), 0, z); g.restore(); gloom(g, 545, 860, 1500, 1 - k * .5); slices(g, 0, H, 40 + k * 300, { n: 44, wave: 1 }); snowy(g, 0, 0, W, H, clamp(k * 1.5 - .25)); burst(g, 540, 880, 380, t / .07, '#d8ffe8');
  },
  swap(g, { t, d }) { // поменялись местами
    const s = ease(t, .45, .85) - ease(t, 1.35, 1.65), z = 1.12 - .12 * out(t, 0, .4); g.save(); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900); room(g, { swing: .03 }); sideboard(g, 760); at(g, 330, 520, () => tv(g, () => { jail(g, t); pound(g, t); snowy(g, -330, -290, 660, 580, .1); }), Math.sin(t * 15) * .004, .7);
    at(g, 660, 880, () => chair(g), 0, 1); at(g, 660, 1130, () => anchor(g, { wear: 'tank', bruise: 1, open: lerp(.9, .3, s), look: [-.1, .1], smile: s > .3 ? .04 : .55 }), Math.sin(t * 2) * .01, .74); limb(g, [[930, 1840], [860, 1920], [700, 1880]], 130, 96, SK.grey, { w: 12 }); at(g, 690, 1800, () => pliers(g, .1), 1.75, .9); at(g, 690, 1850, () => grip(g, SK.grey), 1.3, .7);
    const x = lerp(400, 560, s), y = lerp(1540, 1290, s); limb(g, [[390, 1850], [290, 1780], [x - 10, y + 70]], 130, 92, SK.grey, { w: 12 }); at(g, x, y, () => { tea(g, t); at(g, 60, 40, () => grip(g, SK.grey), 0, .72); }, s * .3, .92); g.restore(); lamp(g, 760, 420, 1500); snowy(g, 0, 0, W, H, .8 * (1 - clamp(t / .18)));
  },
  inside(g, { t, m }) { g.save(); const e = 1 + t * .05; g.translate(540, 860); g.scale(e, e); g.translate(-540, -860); room(g, {}); sideboard(g, 1440); at(g, 732, 880, () => tv(g, () => { jail(g, t, { j: m('m') * 1.3, sad: 1 }, .8); pound(g, t, .74); snowy(g, -330, -290, 660, 580, .12); }), Math.sin(t * 15) * .004, 1.72); g.restore(); gloom(g, 545, 860, 1500, .45); lamp(g, 700, 500, 1700); },
  doze(g, { t }) { // t = .46 — пассатижи задели ручку
    const k = inn(t, .14, .46), c = t > .46, n = out(t, .1, .5); g.save(); room(g, {}); at(g, -560, 1210, () => tv(g, () => { jail(g, t); snowy(g, -330, -290, 660, 580, c ? .8 : .1); }, { knobless: true }), 0, 2.1); dial(g, 116, 811, c ? 1.05 : .4, 2.1); at(g, 760, 1010, () => chair(g), .05, 1); at(g, 760, 1180 + n * 40, () => anchor(g, { wear: 'tank', bruise: 1, open: 0, j: lerp(.9, .15, n) }), lerp(-.05, .3, n), .74);
    const x = lerp(480, 335, k), y = lerp(640, 900, k); limb(g, [[540, 1660], [400, 1260], [x + 30, y + 90]], 130, 92, SK.grey, { w: 12 }); at(g, x, y, () => { at(g, -20, -10, () => pliers(g, .06), -1.05, .95); grip(g, SK.grey); }, 0, .85); g.restore(); lamp(g, 760, 420, 1500); if (c) burst(g, 190, 830, 170, (t - .46) / .16);
  },
  stamp(g, { t, d }) { // мужика режет на полосы
    const k = t / d; g.save(); room(g, {}); sideboard(g, 1440); at(g, 732, 880, () => tv(g, () => { jail(g, t, { look: [0, 1], j: 1, sad: 1 }, .8); for (const q of [-1, 1]) at(g, q * 190, 110, () => palm(g, SK.grey, q), q * .15 + Math.sin(t * 40) * .04, .7); snowy(g, -330, -290, 660, 580, .1 + k * .5); }), 0, 1.72); g.restore(); gloom(g, 545, 860, 1500, .6); lamp(g, 700, 500, 1700); slices(g, 480, 1260, 20 + k * k * 420, { x0: 40, x1: 1046, n: 30, wave: .5 });
    if (Math.floor(t * 24) % 5 !== 3) at(g, 545, 860, () => { g.fillStyle = '#f6fff8'; g.fillRect(-420, -108, 840, 216); txt(g, 'КАНАЛ 2', 0, 12, 176, '#0a1412', { fam: 'RD' }); }, -.06, 1 + .3 * (1 - out(t, 0, .1)));
  },
  black(g, { t }) { off(g, t); if (t > .2) { g.globalAlpha = clamp((t - .2) / .06); txt(g, 'ПРОДОЛЖЕНИЕ СЛЕДУЕТ', W / 2, 900, 116, C.bone); } },
};
