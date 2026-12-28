// Рука Веры, год спустя, семья Графа, последнее письмо, титр.
import { box, el, lg, line, out, path, text } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN } from '../../warm/src/head.js';
import { arm, grip, palm } from '../../warm/src/body.js';
import { CLOTH, sweater } from '../../warm/src/wear.js';
import { back } from '../../warm/src/light.js';
import { BL, MU, OL, graf, kolya, vera } from '../../22-censor-1/src/people.js';
import { envelope, letter, ruler } from '../../22-censor-1/src/paper.js';
import { snow } from '../../22-censor-1/src/set.js';
import { FA, H, W, at, clamp, ease, glow, lerp, push, rim, top, warm } from '../../27-censor-3/src/base.js';
import { tamara } from '../../27-censor-3/src/tamara.js';
import { corridor } from '../../22-censor-1/src/set.js';
import { home } from './shots2.js';
import { FULL, con, pup } from './props.js';
import { L7 } from './letters.js';
const dawn = (g, T, b = 12) => { corridor(g, b); warm(g, T, { x: 540, y: 500, amb: '#a8a0c0', c: '#fff0c8' }); glow(g, 540, 700, 1100, '#fff0c0', .6); };
const tear = (q, t, x) => { const u = clamp(t); line(q, [[x, 4], [x, 14 + u * 110]], '#cfeaff99', 8); el(q, x, 14 + u * 120, 13, 18, '#a8dcff', 0, INK, 4); };
const river = g => back(g, 'river', 5, x => { box(x, ...FULL, lg(x, 0, -200, 0, 900, '#8ac8f0', '#d8ecf0', '#ffe8c0')); el(x, 820, 300, 90, 90, '#fff4c8'); path(x, 'M-200 760 Q100 640 420 730 T1300 690 V1100 H-200 Z', '#7ab080', INK, 6); for (let i = 0; i < 9; i++) path(x, `M${-160 + i * 160} 780 l70 -230 l70 230 Z`, i % 2 ? '#4a8a5e' : '#5a9a68', INK, 5); box(x, -200, 860, W + 400, 420, lg(x, 0, 860, 0, 1280, '#9ad8e8', '#4a90b8'), 0, INK, 6); for (let i = 0; i < 22; i++) line(x, [[(i * 173) % 1300 - 100, 900 + (i * 47) % 340], [(i * 173) % 1300 + 20, 900 + (i * 47) % 340]], '#ffffff88', 8); path(x, 'M-200 1230 Q300 1160 700 1210 T1300 1190 V2200 H-200 Z', lg(x, 0, 1190, 0, 1900, '#9ac870', '#4a7a4a'), INK, 7); });
export default {
  hands(g, { t, T }) { // в серии 3 она руку убрала, теперь берёт сама
    const k = ease(t, .1, .75); g.save(); push(g, 1.05 + t * .05, 540, 1000); dawn(g, T, 18); rim(g, q => { arm(q, [-300, 1500], [-40, 1260], [330, 1080], 175, CLOTH.black); at(q, 440, 1040, () => palm(q, SKIN.warm), 1.35, 1.25); }); rim(g, q => { const x = lerp(1150, 560, k); arm(q, [1500, 1400], [x + 440, 1210], [x + 130, 1060], 150, MU); at(q, x, 1030, () => grip(q, FA), .06, 1.2); }); g.restore(); glow(g, 540, 1030, 500, '#ffe8a0', .4 * k);
  },
  self(g, { t, T }) { g.save(); push(g, 1.03 + t * .05); dawn(g, T); rim(g, q => at(q, 750, 880, () => vera(q, { dir: -1, look: [-.4, 0], smile: 1, sad: .4 }), -.05, 1.25)); rim(g, q => at(q, 320, 820, () => { con(q, { dir: 1, look: [.5, .1], smile: .6, sad: .8 }); tear(q, .7, -56); }, .05, 1.3)); g.restore(); },
  year(g, { t, T }) { const k = out(t, .7, 1.2); g.save(); push(g, 1.02 + t * .03); home(g, T, 8, { amb: '#d8c0b8' }); rim(g, q => at(q, 330, 780, () => kolya(q, { dir: 1, look: [.3, .5], smile: .5, sad: 0, sweat: 0 }), 0, 1.18)); rim(g, q => { at(q, 850, 860, () => vera(q, { dir: -1, look: [-.3, .3], smile: 1 }), 0, 1); at(q, lerp(1400, 600, k), 1330, () => { envelope(q, { to: 'Коле', from: 'Графа', w: 620, h: 390 }); at(q, 300, 60, () => grip(q, FA), 0, 1.1); }, -.05); }); g.restore(); },
  family(g, { t, T }) { // Граф на воле: река, удочка, рыжий щенок
    g.save(); push(g, 1.02 + t * .03); river(g); warm(g, T, { x: 820, y: 300, amb: '#d0c4c0' }); rim(g, q => at(q, 790, 800, () => tamara(q, { dir: -1, look: [-.3, 0], smile: 1, sad: .2 }), 0, 1.02)); rim(g, q => { at(q, 330, 790, () => { sweater(q, CLOTH.wine); graf(q, { body: false, dir: 1, look: [.25, 0], smile: 1, tired: 0 }); }, 0, 1.12); line(q, [[120, 1330], [40, 420]], INK, 20); line(q, [[120, 1330], [40, 420]], '#c89a58', 10); at(q, 112, 1240, () => grip(q, { ...SKIN.warm, base: '#dcb898', hi: '#f4dcc4', mid: '#b89480' }), 0, 1); }); const h = Math.abs(Math.sin(t * 6)) * 60; rim(g, q => at(q, 590, 1470 - h, () => pup(q, t), .05 * Math.sin(t * 6), 1.25)); g.restore();
  },
  rule(g, { t, T }) { const k = ease(t, .3, 1.1); g.save(); push(g, 1.02 + t * .05); home(g, T, 13, { amb: '#c8b0b8' }); rim(g, q => at(q, 540, 700, () => kolya(q, { dir: 1, look: [.1, .85], sad: .3, smile: .2 }), 0, 1.4)); rim(g, q => at(q, 520, 1520, () => { letter(q, L7.map(s => s.replace(/[^ ]/g, '~'))); at(q, lerp(900, -270, k), 0, () => ruler(q, 1420, 190), lerp(.4, 0, k)); at(q, -440, 100, () => grip(q, SKIN.warm), 0, -1.6, 1.6); at(q, 440, 100, () => grip(q, SKIN.warm), 0, 1.6); }, .03, .68)); g.restore(); },
  tears(g, { t, T }) { g.save(); push(g, 1 + t * .06); home(g, T, 16, { amb: '#c8b0b8' }); rim(g, q => at(q, 540, 890, () => { kolya(q, { dir: 1, look: [.1, .5], sad: 1, smile: .5, blink: t > .55 }); tear(q, t * 1.2, -56); tear(q, t * 1.2 - .25, 40); }, 0, 2.05)); g.restore(); },
  letter(g, { t, T }) { g.save(); push(g, 1.04 + t * .008, 540, 760); top(g, T, () => at(g, 545, 860, () => letter(g, L7, { ink: '#2a2a5e' }), 0, 1.05), { amb: '#d0bcb8', a: .5 }); g.restore(); },
  title(g, { t }) { // ответ не даём: пусть напишут сами
    g.fillStyle = '#0a0812'; g.fillRect(0, 0, W, H); snow(g, t + 5, 40, .35); const a = out(t, .1, .4), n = i => out(t, .7 + i * .45, .95 + i * .45); glow(g, 540, 700, 800, '#ffb060', .14 * a); g.save(); g.globalAlpha = clamp(a); text(g, 'ЧТО НАПИСАЛ', 540, 470, 116, '#fff4e0'); text(g, 'ГРАФ?', 540, 630, 190, '#ffd23e'); g.restore(); at(g, 540, 850, () => { box(g, -440, -84, 880, 168, '#e8303a', 84); text(g, 'ОДНО СЛОВО В КОММЕНТАРИИ', 0, 5, 48, '#fff'); }, 0, n(0)); g.save(); g.globalAlpha = clamp(n(1)); text(g, 'ЦЕНЗОР. КОНЕЦ', 540, 1060, 84, '#fff'); text(g, 'Все серии — в профиле', 540, 1160, 54, '#9ad0ff', 'center', '800'); g.restore(); g.save(); g.globalAlpha = clamp(n(2)); text(g, 'Какую историю дальше?', 540, 1290, 60, '#ffd23e', 'center', '800'); g.restore();
  },
};
