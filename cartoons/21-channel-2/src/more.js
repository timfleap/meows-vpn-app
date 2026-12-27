// Новые планы первой половины: испуг, босая нога, к двери, рукав из экрана, темнота, ручка «ЗВУК», прыжок, вилка.
import { H, W, at, box, clamp, ease, el, glow, inn, lerp, lg, line, out, path, shade, text } from '../../04-zero-gravity/src/kit.js';
import { layer } from '../../06-last-call/src/atmo.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { arm, cap, fist, grip, tube } from '../../warm/src/body.js';
import { cold, rim, warm } from '../../warm/src/light.js';
import { CUFF, S, SLEEVE, anchor, man } from '../../20-tv-fight/src/people.js';
import { dial, plug, slipper } from '../../20-tv-fight/src/props.js';
import { doorway, room, sideboard, socket, studio, tv } from '../../20-tv-fight/src/set.js';
import { burst, scan, slices, snowy } from '../../20-tv-fight/src/fx.js';
import { NIGHT, snow } from '../../20-tv-fight/src/shots2.js';
import { full } from './figure.js';
export const push = (g, e, x = 540, y = 860) => { g.translate(x, y); g.scale(e, e); g.translate(-x, -y); };
export function floor(g, y) { path(g, `M-200 ${y} H1280 V2200 H-200 Z`, lg(g, 0, y, 0, y + 560, '#b87048', '#5a3230'), INK, 7); for (let i = 1; i < 6; i++) line(g, [[-200, y + i * i * 22], [1280, y + i * i * 22]], '#4a242477', 6); }
export default {
  shock(g, { t, T }) { // отшатнулся: лицо крупно, зелёный отсвет экрана
    const k = out(t, 0, .25); g.save(); push(g, 1.12 - .1 * k); room(g, { kind: 'window', blur: 12, lampX: 900, swing: Math.sin(t * 6) * .08 }); g.restore(); warm(g, T, { x: 900 }); glow(g, 60, 1100, 800, '#5affc0', .5 * Math.exp(-t * 2) + .15);
    rim(g, q => at(q, lerp(470, 560, k), lerp(840, 800, k), () => man(q, { fear: 1, dir: -1, mouth: .75 - .4 * ease(t, .4, .9), look: [-.7, .1], sweat: k }), -.05 * k + Math.sin(t * 50) * .006 * (1 - k), 1.5), { rim: '#9affd8', dx: -7 });
  },
  toes(g, { t, T }) { // босая нога шевелит пальцами рядом с тапком
    g.save(); push(g, 1 + t * .06); room(g, { blur: 14 }); floor(g, 960); g.restore(); warm(g, T); shade(g, 420, 1240, 380, 40, .5); shade(g, 830, 1150, 300, 34, .45);
    rim(g, q => { tube(q, 'M900 -60 L880 960', 250, ['#c4c2ba', '#8f8e8a', '#64646a', '#3c3d46'], { cap: 'butt', folds: 70 }); at(q, 820, 1080, () => slipper(q), 0, 2.2); tube(q, 'M560 -60 L570 900', 270, ['#c4c2ba', '#8f8e8a', '#64646a', '#3c3d46'], { cap: 'butt', folds: 70 }); cap(q, [572, 920], [566, 1060], 170, S, { cap: 'butt' });
      path(q, 'M668 1010 C560 960 420 1040 270 1120 C180 1170 190 1240 280 1246 L620 1250 C700 1244 716 1080 668 1010 Z', lg(q, 200, 980, 660, 1250, S[0], S[1], S[2], S[3]), INK, 8); for (let i = 4; i >= 0; i--) { const w = Math.sin(t * 13 - i * .9) * 20 * (i ? 1 : 1.5); cap(q, [300 + i * 20, 1190 - i * 28], [206 + i * 26, 1186 - i * 34 - Math.max(0, w)], [66, 48, 44, 40, 36][i], S, { ink: 6 }); } path(q, 'M590 1090 Q560 1130 590 1160', null, SKIN.warm.line, 6); });
  },
  back(g, { t, T }) { // пятится к двери, из экрана уже тянется рукав
    const x = lerp(600, 790, ease(t, 0, 1.3)), w = Math.sin(t * 8) * 16, e = out(t, .35, 1.4); g.save(); push(g, 1.04 + t * .03, 700, 900); room(g, { kind: 'window', lampX: 600 }); sideboard(g, 960); floor(g, 1330); box(g, 960, 260, 260, 1080, lg(g, 960, 0, 1200, 0, '#a8623c', '#5a3028'), 0, INK, 8); el(g, 1000, 830, 16, 16, '#ffd98a', 0, INK, 5); at(g, 270, 778, () => tv(g, a => { studio(a); at(a, 0, 40, () => anchor(a, { rage: .8, bruise: 1, dir: 1, look: [1, .1] }), 0, .86); snow(a, .08); }), 0, .55); shade(g, x, 1372, 190, 26, .5); g.restore(); warm(g, T, { x: 620 });
    g.save(); push(g, 1.04 + t * .03, 700, 900); rim(g, q => { at(q, x, 1370, () => full(q, { step: t * 11, dir: -1, look: [-.8, .1], mouth: .3, hands: [[-190, -560 + w], [230, -480 - w]] }), .05, 1.02); if (e > 0) { const X = lerp(214, 520, e), Y = 740 - e * 200 + w; tube(q, `M214 780 C${lerp(214, 330, e)} ${760 - w} ${lerp(214, 380, e)} ${700 + w} ${X} ${Y}`, 74, SLEEVE, { cap: 'butt' }); at(q, X + 14, Y - 6, () => fist(q, SKIN.grey, { bruise: 1 }), .7, .55); } }); g.restore();
  },
  sleeve(g, { t, T }) { // рукав лезет прямо из стекла
    const k = out(t, 0, .8), w = Math.sin(t * 10) * 24; g.save(); push(g, 1 + t * .04); room(g, {}); sideboard(g, 1290); at(g, 500, 850, () => tv(g, a => { studio(a); at(a, -150, 40, () => anchor(a, { rage: .8, bruise: 1, dir: 1, look: [1, .2] }), Math.sin(t * 30) * .01, .98); snow(a, .1); }, { bulge: .6 + .2 * Math.sin(t * 20) }), 0, 1.3); g.restore(); warm(g, T); const X = lerp(560, 1230, k), Y = lerp(980, 720, k);
    for (let i = 0; i < 3; i++) { g.save(); g.globalAlpha = .7 - i * .2; el(g, 560, 1010, 120 + i * 44 + Math.sin(t * 9 - i) * 10, 70 + i * 26, null, 0, '#b8ffe4', 7); g.restore(); } rim(g, q => { tube(q, `M560 1010 C${lerp(560, 660, k)} ${1100 + w} ${lerp(560, 860, k)} ${880 - w} ${X} ${Y}`, 150, SLEEVE, { folds: 52 }); at(q, X, Y, () => cap(q, [0, 0], [36, -10], 134, CUFF, { cap: 'butt' })); at(q, X + 90, Y - 26, () => fist(q, SKIN.grey, { bruise: 1 }), 1.2, 1.15); }, { rim: '#c8ffe8' });
  },
  dark(g, { t }) { // темнота: видны только глаза
    g.fillStyle = lg(g, 0, 0, 0, H, '#070a1e', '#0b1230', '#05060f'); g.fillRect(0, 0, W, H); glow(g, 0, 1000, 900, '#2affb0', .12); const b = (t > .5 && t < .6) || (t > .74 && t < .82); if (b) return; for (const x of [410, 670]) { el(g, x, 860, 92, 84, '#fffdf2'); const q = Math.sin(t * 5) * 26; el(g, x + q, 864, 30, 30, '#120a14'); el(g, x + q + 9, 853, 9, 9, '#fff'); }
  },
  sound(g, { t, T, m }) { // ручка «ЗВУК» на косяке, крупно
    const a = .6 + (t > 1.1 ? .5 * Math.sin((t - 1.1) * 26) * Math.exp(-(t - 1.1) * 3) : 0), e = 1 + t * .05; g.save(); push(g, e, 760, 800); room(g, { kind: 'plain', on: 0, blur: 9 }); box(g, 520, -200, 900, 2500, lg(g, 520, 0, 1100, 0, '#c0784a', '#7a4430', '#3e2228'), 0, INK, 9); box(g, 600, -200, 900, 2500, lg(g, 600, 0, 1100, 0, '#8a4e34', '#54302a'), 0, INK, 7); dial(g, 830, 700, a, 2.5); box(g, 640, 950, 380, 150, '#fff0cc', 22, INK, 8); text(g, 'ЗВУК', 830, 1030, 104, '#8a2430'); g.restore(); scan(g, .35 * clamp(Math.sin(t * 7) * 2)); cold(g, T, 200, 1000, { r: 1400, amb: '#474c90' }); glow(g, 830, 700, 330, '#ffe0a0', .3);
    rim(g, q => at(q, lerp(60, 190, out(t, 0, .4)), 930, () => man(q, { dir: 1, look: [1, -.3], fear: .5, mouth: 0, sad: .2 }), .06, 1.35), NIGHT);
  },
  dive(g, { t, T }) { // прыжок к розетке
    const k = t / .62, x = lerp(-260, 560, k), y = 1060 - Math.sin(clamp(k) * 3) * 190; g.save(); room(g, { kind: 'plain', on: 0, blur: 8 }); floor(g, 1330); at(g, 940, 1090, () => socket(g), 0, .5); g.restore(); cold(g, T, 80, 900, { r: 1400, amb: '#474c90' }); for (let i = 0; i < 9; i++) line(g, [[x - 760 - i * 30, y - 260 + i * 66], [x - 420, y - 260 + i * 66]], '#bfe8ff44', 8);
    rim(g, q => at(q, x - 420, y, () => full(q, { step: t * 16, legs: .8, dir: 1, look: [.2, -1], mouth: .9, hands: [[-120, -1240], [130, -1250]] }), 1.42, .9), NIGHT);
  },
  prong(g, { t, T }) { // мёртвая вилка в дрожащем кулаке, лицо размыто позади
    const z = Math.sin(t * 52) * 6, A = layer('soft'), a = A.getContext('2d'); g.save(); room(g, { kind: 'window', on: 0, blur: 14 }); a.reset(); at(a, 640, 720, () => man(a, { fear: .7, dir: -1, look: [-.4, 1], mouth: .1 }), 0, 1.35); g.filter = 'blur(9px)'; g.drawImage(A, 0, 0); g.filter = 'none'; g.restore(); cold(g, T, 100, 900, { r: 1300, amb: '#474c90' });
    rim(g, q => { tube(q, `M${430 + z} 1230 C420 1500 700 1500 760 1980`, 26, ['#f0c890', '#a8744a', '#6a3f30', '#3a2226'], { folds: 14, ink: 6 }); arm(q, [120, 2300], [180, 1900], [440 + z, 1420], 230, S); at(q, 430 + z, 1010 + z, () => { plug(q); at(q, -8, 62, () => grip(q, SKIN.warm)); }, -.08, 2.3); }, NIGHT);
  },
  eyes(g, { t, T }) { // тишина, гудит телевизор: глаза крупно
    const e = 1 + t * .06; g.save(); push(g, e); room(g, { kind: 'plain', on: 0, blur: 14 }); g.restore(); cold(g, T, 160, 1000, { r: 1500, k: .9 + .3 * Math.sin(t * 60), amb: '#30346a' }); g.save(); push(g, e); rim(g, q => at(q, 590, 1000, () => man(q, { fear: 1, dir: -1, look: [Math.sin(t * 40) * .06, 0], sad: 1, sweat: 1 }), 0, 2.5), { ...NIGHT, dx: -9 }); g.restore(); glow(g, 100, 1000, 700, '#4affc0', .35 + .1 * Math.sin(t * 50));
  },
};
