// Планы первой половины: удар, ответ, тапок, свет, шнур. t — секунды плана, m(who) — раскрытие рта по голосу.
import { C, W, at, clamp, lerp, stroke } from '../../ink/src/pen.js';
import { ease, hit, inn, out, spring, SPRING } from '../../ink/src/motion.js';
import { SK, SLEEVE, fist, grip, limb, pliers, plug, slipper } from './hands.js';
import { anchor, hopping, man, manBack } from './people.js';
import { dial, doorway, room, sideboard, socket, studio, tv } from './set.js';
import { burst, gloom, lamp, scan, slices, snowy, sparks } from './fx.js';
import second from './shots2.js';
const shake = (g, t, a, d) => { const [x, y] = hit(t, a, d); g.translate(W / 2 + x, 900 + y); g.scale(1.05, 1.05); g.translate(-W / 2, -900); };
export default { ...second,
  hit(g, { t }) { // t = .1 — кулак попал
    const u = t - .1, k = out(t, 0, .1), w = u > 0 ? Math.exp(-u * 5) : 0; g.save(); shake(g, u, 46, .4); room(g, { swing: Math.sin(t * 7) * .12 * (u > 0) }); sideboard(g, 1130); if (u > 0) slices(g, 0, 700, 90 * Math.exp(-u * 9), { n: 34 }); scan(g, u > 0 ? .75 * Math.exp(-u * 3.2) : 0);
    at(g, 400, 830, () => tv(g, () => { studio(g); at(g, -w * 150, 30, () => anchor(g, { bruise: u > 0, whip: u > 0 && u < .42, open: u > .7 ? 1 : .8, look: [lerp(-1, 0, ease(u, .42, .7)), .1] }), -w * .75, .66); snowy(g, -330, -290, 660, 580, u > 0 ? .55 * Math.exp(-u * 6) : 0); }), u > 0 ? -.05 * Math.exp(-u * 7) * Math.cos(u * 40) : 0, .82);
    burst(g, 800, 790, 300, u / .2); const X = u < 0 ? lerp(985, 850, k) : 850 + out(u, .1, .5) * 130, Y = u < 0 ? lerp(470, 790, k) : 790 + out(u, .1, .5) * 260; limb(g, [[930, 2060], [1050, 1400], [X + 40, Y + 60]], 150, 96, SK.warm); at(g, X, Y, () => fist(g, SK.warm), -1.2, .86); at(g, 720, 1500 + (u > 0 ? 10 : 0), () => manBack(g, t), .05, .92); g.restore(); lamp(g);
  },
  rage(g, { t }) { // t = .5 — кулак диктора в стекло
    const s = spring(t, SPRING.snap), u = t - .5, b = u > 0 ? Math.exp(-u * 2.6) * (.8 + .2 * Math.cos(u * 50)) : 0; g.save(); shake(g, u, 50, .5); room(g, { swing: Math.sin(t * 7 + 2) * .06 }); sideboard(g, 1330); if (u > 0) slices(g, 0, 600, 70 * Math.exp(-u * 8), { n: 34 }); scan(g, u > 0 ? .7 * Math.exp(-u * 2.5) : 0);
    at(g, 640, 860, () => tv(g, () => { studio(g); at(g, 0, 40 - 10 * s, () => anchor(g, { rage: 1, bruise: 1 }), Math.sin(t * 60) * .012, lerp(.66, .92, s)); if (t > .34) at(g, 70, lerp(300, 110, inn(t, .34, .5)), () => { limb(g, [[60, 560], [40, 320], [0, 60]], 190, 150, SLEEVE); fist(g, SK.grey, { bruise: 1 }); }, 0, lerp(.6, 1.28, inn(t, .34, .5))); snowy(g, -330, -290, 660, 580, u > 0 ? .5 * Math.exp(-u * 5) : .08); }, { bulge: b * 1.5 }), u > 0 ? .04 * Math.exp(-u * 6) * Math.sin(u * 44) : 0, 1.36);
    const q = out(t, .5, .75); at(g, lerp(330, 210, q), lerp(1620, 1760, q), () => manBack(g, t), lerp(.02, -.24, q), .95); g.restore(); lamp(g); burst(g, 590, 1000, 200, u / .07, '#d8ffe8'); sparks(g, 590, 990, u / .5, { r: 640, c: ['#d8ffe8', '#7affc0', '#fff'] });
  },
  pliers(g, { t, T }) { // клещи крутят ручку, решётка трещит, из неё лезет рука
    const a = Math.sin(t * 16) * .35, k = out(t, .4, .6); g.save(); shake(g, t - .42, 40, .3); room(g, {}); at(g, -340, 1180, () => tv(g, () => { studio(g); snowy(g, -330, -290, 660, 580, .7); }, { knobless: true }), 0, 2.5);
    dial(g, 465, 705, a, 2.4); const p = q => [465 + Math.cos(-.72 + a) * q, 705 + Math.sin(-.72 + a) * q], h = p(600); at(g, ...p(215), () => pliers(g, .3), -.72 + a - Math.PI / 2, 1.9); limb(g, [[1240, 700], [1160, 420], [h[0] + 70, h[1] + 40]], 230, 150, SK.warm, { w: 14 }); at(g, h[0], h[1], () => grip(g, SK.warm), -.5 + a, 1.25);
    if (k > 0) { const x = lerp(465, 610, k), y = lerp(1560, 1230, k); for (let i = 0; i < 9; i++) stroke(g, [[465, 1560], [465 + Math.cos(i * .7) * 420 * k, 1560 + Math.sin(i * .7) * 300 * k]], 26, i % 2 ? '#5e3318' : C.ink, { s: i }); limb(g, [[440, 1620], [480, 1440], [x, y + 90]], 250, 190, SLEEVE, { cuff: 1, w: 15 }); at(g, x, y, () => fist(g, SK.grey, { bruise: 1 }), .25, 1.45); } g.restore(); lamp(g, 700, 400, 1600);
  },
  slipper(g, { t }) { // рука утаскивает тапок в динамик
    const k = ease(t, .28, .72), y = Math.sin(t * 9) * 8, G = [441, 868], F = [618, 1200], x = lerp(F[0], G[0], k), Y = lerp(F[1], G[1] + 6, k), s = lerp(1, .5, k); g.save(); room(g, { swing: .05 }); sideboard(g, 960); at(g, 280, 790, () => tv(g, () => { studio(g); at(g, 20, 40, () => anchor(g, { rage: .9, bruise: 1, look: [1, .6] }), .05, .7); snowy(g, -330, -290, 660, 580, .12); }), Math.sin(t * 40) * .008, .55);
    stroke(g, [[-60, 1400], [540, 1392], [1140, 1400]], 16); g.fillStyle = '#6a3f26'; g.fillRect(-80, 1400, 1240, 700); for (let i = 0; i < 5; i++) stroke(g, [[-60, 1450 + i * 90], [1140, 1442 + i * 94]], 8, C.ink, { s: i, taper: [0, 0] });
    at(g, 770, 1450, () => hopping(g, t, { foot: [-190, -230], slip: (g, a, b) => at(g, a, b, () => slipper(g), 0, .72) }), .04, .8); if (k < 1) { limb(g, [G, [lerp(380, 440, k), lerp(1120, 880, k) + y], [x - 20 * s, Y - 40 * s]], 104, 84 * s + 10, SLEEVE, { cuff: k < .8 }); at(g, x, Y, () => { fist(g, SK.grey, { bruise: 1 }); at(g, 30, 74, () => slipper(g), -.25, 1.15); }, .3, .62 * s); } g.restore(); lamp(g, 700, 500, 1700); if (t > .7) burst(g, G[0], G[1], 120, (t - .7) / .2, '#d8ffe8');
  },
  switch(g, { t }) { // рукав тянется к выключателю; ниже — «ЗВУК»
    const k = out(t, .1, .5), on = t < .56, x = lerp(-120, 690, k), y = lerp(760, 590, k) + (on ? 0 : 26); g.save(); room(g, { withRug: false, bulb: on, swing: .04 }); doorway(g, { on }); const w = Math.sin(t * 9) * 26;
    limb(g, [[-200, 1010], [120, 830 + w], [400, 790 - w], [x - 60, y + 30]], 190, 130, SLEEVE, { cuff: 1, w: 13 }); at(g, x, y, () => fist(g, SK.grey, { bruise: 1 }), .1, .86); at(g, 370, 1240, () => man(g, { L: on ? SK.warm : SK.green, fear: 1, look: [.9, -.9], j: on ? .25 : .9 }), Math.sin(t * 50) * .01, .84); g.restore(); on ? lamp(g, 830, 300) : gloom(g, 120, 1100, 1500);
  },
  plug(g, { t }) { // t = .62 — вилка вырвана
    const u = t - .62, k = u > 0 ? spring(u, SPRING.snap) : 0, x = 500 + k * 250 + (u < 0 ? Math.sin(t * 70) * 7 + inn(t, .2, .62) * 14 : 0), y = 820 + k * 60; g.save(); shake(g, u, 34, .4); room(g, { withRug: false, bulb: 0 }); at(g, 300, 820, () => socket(g), 0, 1.35);
    stroke(g, [[x + 90, y], [x + 260, y + 210], [560, 1280], [240, 1330], [-80, 1230]], 34, '#2a2126', { taper: [0, 0] }); stroke(g, [[x + 90, y - 4], [x + 260, y + 206], [560, 1276], [240, 1326], [-80, 1226]], 10, '#a87a4a', { taper: [0, 0] }); at(g, x, y, () => plug(g), -Math.PI / 2, 1.35);
    limb(g, [[1240, 1500], [1120, 1180], [x + 150, y + 50]], 250, 160, SK.green, { w: 14 }); at(g, x + 100, y, () => grip(g, SK.green), -.05, 1.35); g.restore(); gloom(g, 160, 1300, 1500); if (u > 0) { sparks(g, 380, 820, u / .55, { n: 40, r: 620 }); burst(g, 370, 820, 190, u / .14, '#cfe8ff'); }
  },
};
