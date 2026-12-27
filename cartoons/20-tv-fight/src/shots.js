// Планы первой половины: удар, ответ, тапок, свет, шнур. t — секунды плана, m(who) — раскрытие рта по голосу.
import { W, at, clamp, ease, inn, lerp, lg, line, out, path, shade, shake } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { arm, cap, fist, grip, tube } from '../../warm/src/body.js';
import { cold, rim, warm } from '../../warm/src/light.js';
import { CUFF, S, SLEEVE, anchor, hopping, man, manBack } from './people.js';
import { dial, plug, pliers, slipper } from './props.js';
import { doorway, room, sideboard, socket, studio, tv } from './set.js';
import { burst, scan, slices, snowy, sparks } from './fx.js';
import second from './shots2.js';
export const jolt = (g, t, a, d) => { const [x, y] = shake(t, d, a); g.translate(W / 2 + x, 900 + y); g.scale(1.05, 1.05); g.translate(-W / 2, -900); };
const snap = t => t <= 0 ? 0 : 1 - Math.exp(-t * 13) * Math.cos(t * 17); // резкий рывок с маленьким отскоком
const greyFist = (g, x, y, r, s) => at(g, x, y, () => { cap(g, [0, 150], [0, 96], 128, CUFF, { cap: 'butt' }); fist(g, SKIN.grey, { bruise: 1 }); }, r, s);
export default { ...second,
  hit(g, { t, T }) { // t = .1 — кулак попал
    const u = t - .1, k = out(t, 0, .1), w = u > 0 ? Math.exp(-u * 5) : 0; g.save(); jolt(g, u, 46, .4); room(g, { swing: Math.sin(t * 7) * .14 * (u > 0) }); if (u > 0) slices(g, 0, 700, 80 * Math.exp(-u * 9), { n: 34 }); scan(g, u > 0 ? .6 * Math.exp(-u * 3.2) : 0); sideboard(g, 1110);
    at(g, 420, 800, () => tv(g, a => { studio(a); at(a, -w * 150, 40, () => anchor(a, { bruise: u > 0, blink: u > 0 && u < .42, dir: 1, look: [lerp(-1, .3, ease(u, .42, .7)), .1], sad: u > .4 ? .3 : 0, rage: u > .4 ? .25 : 0 }), -w * .75, .84); snowy(a, -420, -320, 620, 620, u > 0 ? .55 * Math.exp(-u * 6) : 0); }), u > 0 ? -.05 * Math.exp(-u * 7) * Math.cos(u * 40) : 0, .84);
    g.restore(); warm(g, T); g.save(); jolt(g, u, 46, .4); burst(g, 838, 780, 250, u / .2); const X = u < 0 ? lerp(985, 880, k) : 880 + out(u, .1, .5) * 100, Y = u < 0 ? lerp(470, 780, k) : 780 + out(u, .1, .5) * 260; rim(g, q => { arm(q, [880, 1890], [1010, 1430], [X + 26, Y + 96], 124, S); at(q, X, Y, () => fist(q), -.7, 1.02); at(q, 640, 1500 + (u > 0 ? 12 : 0), () => manBack(q), .04, 1.02); }); g.restore();
  },
  rage(g, { t, T }) { // t = .5 — кулак диктора в стекло
    const s = snap(t), u = t - .5, b = u > 0 ? Math.exp(-u * 2.6) * (.8 + .2 * Math.cos(u * 50)) : 0, f = inn(t, .34, .5); g.save(); jolt(g, u, 50, .5); room(g, { swing: Math.sin(t * 7 + 2) * .06 }); if (u > 0) slices(g, 0, 500, 70 * Math.exp(-u * 8), { n: 34 }); scan(g, u > 0 ? .55 * Math.exp(-u * 2.5) : 0); sideboard(g, 1290);
    at(g, 670, 850, () => tv(g, a => { studio(a); at(a, 10, 30, () => anchor(a, { rage: 1, teeth: 1, bruise: 1, dir: 1, look: [.2, .1] }), Math.sin(t * 60) * .012, lerp(.84, 1.08, s)); if (t > .34) greyFist(a, 86, lerp(330, 96, f), 0, lerp(.8, 1.6, f)); snowy(a, -420, -320, 620, 620, u > 0 ? .45 * Math.exp(-u * 6) : .06); }, { bulge: b * 1.5 }), u > 0 ? .04 * Math.exp(-u * 6) * Math.sin(u * 44) : 0, 1.36);
    g.restore(); warm(g, T); burst(g, 640, 960, 170, u / .1, '#e8fff4', '#5affc0'); sparks(g, 640, 960, u / .5, { r: 640, c: ['#d8ffe8', '#5affc0', '#fff'] }); const q = out(t, .5, .75); rim(g, a => at(a, lerp(330, 180, q), lerp(1600, 1730, q), () => manBack(a), lerp(.02, -.24, q), 1.02));
  },
  pliers(g, { t, T, bt = .4 }) { // клещи крутят ручку, из решётки лезет рука
    const a = Math.sin(t * 16) * .35, k = out(t, bt, bt + .2), p = q => [465 + Math.cos(-.72 + a) * q, 705 + Math.sin(-.72 + a) * q], h = p(560); g.save(); jolt(g, t - bt - .02, 40, .3); room(g, {}); at(g, -340, 1180, () => tv(g, b => { studio(b); snowy(b, -420, -320, 620, 620, .75); }, { knobless: true }), 0, 2.5); g.restore(); warm(g, T); g.save(); jolt(g, t - bt - .02, 40, .3); dial(g, 465, 705, a, 2.4);
    rim(g, q => { at(q, ...p(215), () => pliers(q, .3), -.72 + a - Math.PI / 2, 1.8); arm(q, [1330, 900], [1190, 470], [h[0] + 90, h[1] + 30], 170, S); at(q, h[0], h[1], () => grip(q, SKIN.warm), -.4 + a, 1.35); });
    if (k > 0) { const x = lerp(465, 600, k), y = lerp(1560, 1130, k); for (let i = 0; i < 9; i++) line(g, [[465, 1560], [465 + Math.cos(i * .7) * 400 * k, 1560 + Math.sin(i * .7) * 300 * k]], i % 2 ? '#d8a060' : INK, 20); rim(g, q => { tube(q, `M450 1700 Q470 1480 ${x} ${y + 180}`, 190, SLEEVE, { cap: 'butt' }); greyFist(q, x, y, .12, 1.5); }, { rim: '#c8ffe8' }); } g.restore();
  },
  slipper(g, { t, T }) { // рука утаскивает тапок в динамик
    const k = ease(t, .28, .72), y = Math.sin(t * 9) * 8, G = [452, 862], P = [600, 1150], x = lerp(P[0], G[0], k), Y = lerp(P[1], G[1] + 6, k), s = lerp(1, .55, k); g.save(); room(g, { swing: .05, lampX: 760 }); path(g, 'M-100 1340 H1180 V2100 H-100 Z', lg(g, 0, 1340, 0, 1900, '#a8643e', '#5a3230')); for (let i = 0; i < 5; i++) line(g, [[-100, 1400 + i * 100], [1180, 1396 + i * 104]], '#4a242488', 6);
    sideboard(g, 960); path(g, 'M-100 1330 H1180 V2100 H-100 Z', lg(g, 0, 1330, 0, 1900, '#b87048', '#5a3230'), INK, 7); for (let i = 0; i < 5; i++) line(g, [[-100, 1410 + i * 100], [1180, 1406 + i * 104]], '#4a242477', 6); shade(g, 800, 1372, 190, 26, .5); at(g, 280, 778, () => tv(g, a => { studio(a); at(a, 30, 40, () => anchor(a, { rage: 1, bruise: 1, dir: 1, look: [.9, .5] }), .05, .86); snowy(a, -420, -320, 620, 620, .1); }), Math.sin(t * 40) * .008, .55); g.restore(); warm(g, T, { x: 760 });
    rim(g, q => { at(q, 800, 1370, () => hopping(q, t, [-190, -210], (c, a, b) => at(c, a, b, () => slipper(c), 0, .7)), .02, 1.02); if (k < 1) { tube(q, `M${G[0]} ${G[1]} C${lerp(390, 440, k)} ${lerp(1130, 880, k) + y} ${lerp(430, 450, k)} ${lerp(1160, 890, k)} ${x - 46 * s} ${Y - 10}`, 82 * s, SLEEVE, { cap: 'butt' }); at(q, x, Y, () => { at(q, -78, -4, () => cap(q, [0, 0], [26, 0], 76, CUFF, { cap: 'butt' })); fist(q, SKIN.grey, { bruise: 1 }); at(q, 40, 66, () => slipper(q), -.2, 1); }, .1, .62 * s); } }); if (t > .7) burst(g, G[0], G[1], 90, (t - .7) / .2, '#e8fff4', '#5affc0');
  },
  switch(g, { t, T }) { // рукав тянется к выключателю; ниже — «ЗВУК»
    const k = out(t, .1, .5), on = t < .56, x = lerp(-120, 664, k), y = lerp(760, 580, k) + (on ? 0 : 24), w = Math.sin(t * 9) * 26; g.save(); room(g, { kind: 'plain', on, swing: .04, blur: 5, lampX: 420 }); doorway(g, on); g.restore(); on ? warm(g, T, { x: 420 }) : cold(g, T, 40, 1000, { r: 1350 });
    rim(g, q => { tube(q, `M-160 900 C140 ${740 + w} 380 ${820 - w} ${x - 96} ${y + 60}`, 122, SLEEVE, { folds: 46 }); at(q, x - 92, y + 56, () => cap(q, [0, 0], [30, -16], 112, CUFF, { cap: 'butt' })); at(q, x, y, () => fist(q, SKIN.grey, { bruise: 1 }), .25, .95); at(q, 350, 1165, () => man(q, { fear: 1, dir: 1, look: [.8, -1], mouth: on ? .15 : .8, sweat: 1 }), Math.sin(t * 50) * .008, 1.08); }, on ? {} : { rim: '#7affd0', shade: '#1a4a9a66', a: 1 });
  },
  plug(g, { t, T }) { // t = .62 — вилка вырвана
    const u = t - .62, k = snap(u), x = 520 + k * 240 + (u < 0 ? Math.sin(t * 70) * 7 + inn(t, .2, .62) * 14 : 0), y = 800 + k * 50; g.save(); jolt(g, u, 34, .4); room(g, { kind: 'plain', on: 0, blur: 5 }); at(g, 300, 800, () => socket(g), 0, 1.4); g.restore(); cold(g, T, 120, 1250, { r: 1300, amb: '#474c90' });
    g.save(); jolt(g, u, 34, .4); rim(g, q => { tube(q, `M${x + 90} ${y} C${x + 420} ${y + 60} 760 1330 420 1290 S-60 1180 -120 1260`, 20, ['#f0c890', '#a8744a', '#6a3f30', '#3a2226'], { folds: 12, ink: 5 }); at(q, x, y, () => plug(q), -Math.PI / 2, 1.45); arm(q, [1300, 1560], [1170, 1120], [x + 200, y + 46], 168, S); at(q, x + 104, y, () => grip(q, SKIN.warm), -.05, 1.4); }, { rim: '#7affd0', shade: '#1a4a9a5a', a: 1 }); g.restore(); if (u > 0) { sparks(g, 400, 800, u / .55, { n: 40, r: 620 }); burst(g, 390, 800, 150, u / .14, '#f4fbff', '#5aa8ff'); }
  },
};
