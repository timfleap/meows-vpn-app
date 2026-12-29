// Особняк под молнией, зал с портретом, портрет — Лейла (стык в одну точку), чёрная лента, Эмир за спиной, титр.
import { H, W, at, box, clamp, ease, el, glow, lerp, lg, line, out, path, text } from '../../04-zero-gravity/src/kit.js';
import { INK } from '../../warm/src/head.js';
import { rim, warm } from '../../warm/src/light.js';
import { dark, jolt, push } from '../../27-censor-3/src/base.js';
import { rain } from './bosphorus.js';
import { HY, house, umbrellaPair } from './house.js';
import { FY, flame, hallBack, rug, stick } from './hall.js';
import { HS, HX, HY as PY, portrait } from './portrait.js';
import { emir, leyla } from './people.js';
import { flip, floor, fx, layer, stamp } from './gl.js';
import { lace } from './fabric.js';
import { bolt, zoomAll } from './props.js';
const FX = 540, FYY = 800, FS = 1.95; // сюда смотрят оба лица: портрет и живая Лейла
const STICKS = [[70, 1500, 1.15, 0], [1010, 1500, 1.15, 3], [250, 1200, .56, 6], [830, 1200, .56, 9]];
export default {
  house(g, { t, T }) {
    const f = bolt(t, .1), st = T * 7, by = 1420; house(g); if (f) { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = f * .75; g.fillStyle = lg(g, 0, 0, 0, HY, '#a8c0ff', '#5a6ac0', '#2a2a5a'); g.fillRect(0, 0, W, HY); path(g, 'M860 -20 L800 120 L846 130 L770 300 L812 306 L742 470', null, '#ffffff', 9); g.restore(); }
    const p = q => at(q, 540, by, () => umbrellaPair(q, T, st), 0, .92); floor(g, HY, r => { flip(r, 540, HY, q => house(q)); flip(r, 540, by, p); }, { T, z: T * .8, kind: 1, pud: .47, lum: 1.2 + f * .5 }); el(g, 540, by + 10, 330, 26, '#06071a88'); rim(g, p, { rim: '#ffd8a0', dx: 0, dy: -7 }); rain(g, T, { n: 180, a: .55 + f * .3 }); zoomAll(g, 1.02 + t * .07, 540, 1000);
  },
  hall(g, { t, T }) { // свечи по одной вспыхивают вдоль дорожки, портрет выходит из темноты
    hallBack(g); floor(g, FY - 2, r => { flip(r, 540, FY, q => hallBack(q)); for (const s of STICKS) flip(r, s[0], s[1], q => stick(q, ...s.slice(0, 3), T, s[3])); }, { T, kind: 2, rain: 0, lum: 1.05 }); rug(g);
    const f = bolt(t, .62), lit = ease(t, .3, .85); dark(g, .74 - .3 * lit, '#141036'); glow(g, 540, 880, 460, '#ffb860', .5 * lit); for (const s of [...STICKS].reverse()) rim(g, q => stick(q, ...s.slice(0, 3), T, s[3]), { rim: '#fff0c0', a: .4 }); if (f) { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = f * .5; for (const s of [-1, 1]) path(g, s < 0 ? 'M0 0 H270 V1010 L0 1420 Z' : 'M1080 0 H810 V1010 L1080 1420 Z', lg(g, s < 0 ? 0 : 1080, 0, s < 0 ? 270 : 810, 0, '#b8ccff', '#8aa8ff', '#5a78d800')); g.restore(); }
    rim(g, q => at(q, 540, 1960, () => umbrellaBride(q, T), 0, .86), { rim: '#ffd890', dx: 0, dy: -8 }); zoomAll(g, 1.02 + ease(t, 0, 1.6) * .4, 540, 860);
  },
  face(g, { t, T }) { // портрет: глаза в глаза
    const z = FS / HS * (.93 + .07 * ease(t, 0, .9)); wall(g); at(g, FX, FYY, () => { g.translate(-HX, -PY); portrait(g, { rib: 0 }); }, 0, z); candleLight(g, T); },
  her(g, { t, T }) { // то же место кадра, то же лицо: она подняла фату и нарушила условие
    hallBack(g, 16); dark(g, .4, '#1c1640'); g.save(); push(g, 1 + t * .05, FX, FYY); rim(g, q => at(q, FX, FYY, () => leyla(q, { T, look: [-.02, 0], fear: 1.15 * ease(t, .05, .25), sad: .9, veilK: .55 * (1 - ease(t, 0, .34)) }), 0, FS), { rim: '#ffd890', dx: -8 }); g.restore(); candleLight(g, T); },
  ribbon(g, { t, T }) { // отъезд: через угол рамы — траурная лента, под ней даты
    const k = ease(t, 0, .95), z = lerp(1.5, .8, k), y = lerp(900, 850, k); wall(g); at(g, 540, y, () => { g.translate(-lerp(700, 540, k), -lerp(1180, 960, k)); portrait(g); }, 0, z); candleLight(g, T, .8); for (const [x, i] of [[60, 0], [1020, 4]]) rim(g, q => stick(q, x, 2180, 1.25, T, i), { a: .4, rim: '#fff0c0' }); },
  behind(g, { t, T }) { // он уже стоит за спиной
    const f = bolt(t, .1); hallBack(g, 14); dark(g, .72 - f * .6, '#141036'); g.save(); push(g, 1.02 + t * .09, 600, 760); const em = layer('em', x => { rim(x, q => at(q, 790, 690, () => emir(q, { dir: -1, look: [-.35, .1], rage: .5 }), 0, 1.4), { rim: '#b8ccff', dx: 9 }); x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(10,10,40,${.68 * (1 - f)})`; x.fillRect(0, 0, W, H); }); g.drawImage(em, 0, 0); rim(g, q => at(q, 370, 960, () => leyla(q, { T, dir: -1, look: [.8, -.1], fear: 1.1, sad: .9 }), -.03, 1.62), { rim: f > .2 ? '#e8f0ff' : '#ffcf90', dx: 9 }); g.restore(); candleLight(g, T, .5); if (f) glow(g, 900, 300, 1500, '#cfdcff', f * .6); g.save(); g.restore(); },
  title(g, { t, T }) {
    const a = layer('tb', x => { x.save(); x.translate(FX, 700); x.scale(1.9, 1.9); x.translate(-HX, -PY); portrait(x, { rib: 0 }); x.restore(); dark(x, .72, '#1a1440'); }); stamp(g, fx('GLASS', a, { T: T + 4, p: [1.2, 3.2, 1.5, 0] })); g.fillStyle = lg(g, 0, 0, 0, H, '#0a081a66', '#0a081a22', '#0a081acc', '#0a081a'); g.fillRect(0, 0, W, H);
    const k = out(t, .02, .3), s = lerp(1.35, 1, k); g.save(); g.globalAlpha = k; at(g, 540, 1080, () => { g.font = '900 296px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.shadowColor = '#000c'; g.shadowBlur = 50; g.strokeStyle = '#120a18'; g.lineWidth = 34; g.strokeText('ФАТА', 0, 0); g.shadowColor = 'transparent'; g.fillStyle = lg(g, 0, -140, 0, 150, '#ffffff', '#f4e4e0', '#c8a8b0'); g.fillText('ФАТА', 0, 0); g.fillStyle = lace(g); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .25 * k; g.globalCompositeOperation = 'source-over'; g.fillText('ФАТА', 0, 0); }, 0, s); g.restore();
    const n = i => out(t, .45 + i * .3, .7 + i * .3); g.save(); g.globalAlpha = clamp(n(0)); text(g, 'КТО НА ПОРТРЕТЕ?', 540, 1300, 78, '#ffd23e'); g.restore(); at(g, 540, 1450, () => { box(g, -390, -62, 780, 124, '#c8202e', 62); text(g, 'ПРОДОЛЖЕНИЕ СЛЕДУЕТ', 0, 4, 52, '#fff'); }, 0, n(1)); },
};
export function wall(g) { g.fillStyle = lg(g, 0, 0, W, H, '#7a2c3c', '#4a1826', '#260c18'); g.fillRect(-50, -50, W + 100, H + 100); for (let y = 0; y < 22; y++) for (let x = 0; x < 13; x++) at(g, x * 92 + (y % 2) * 46, y * 92, () => { path(g, 'M0 -34 C22 -14 22 14 0 34 C-22 14 -22 -14 0 -34 Z', '#c8783a2c', '#e8a85a33', 3); }); }
export const candleLight = (g, T, a = 1) => { const f = 1 + .06 * Math.sin(T * 17) + .04 * Math.sin(T * 29); warm(g, T, { x: 130, y: 960, amb: '#a088a0', c: '#ffb860', a: .55 * a * f }); };
export function umbrellaBride(g, T) { // Лейла со спины у нижнего края: фата, диадема
  const V = 'M0 -640 C-120 -636 -140 -500 -176 -300 C-220 -80 -300 60 -330 240 H330 C300 60 220 -80 176 -300 C140 -500 120 -636 0 -640 Z'; path(g, 'M-250 240 C-220 -60 -190 -220 -80 -270 H80 C190 -220 220 -60 250 240 Z', lg(g, -200, 0, 200, 0, '#fff4ea', '#d8c0c0'), INK, 6); el(g, 0, -480, 104, 134, '#2a1814', 0, INK, 6); path(g, V, '#ffffff66', '#ffffffdd', 5); for (let i = -6; i < 7; i++) path(g, `M${i * 13} -620 C${i * 26} -380 ${i * 34} -100 ${i * 50} 240`, null, i % 2 ? '#ffffff88' : '#8a7a9a44', 7); path(g, 'M-92 -560 Q0 -650 92 -560', null, INK, 17); path(g, 'M-92 -560 Q0 -650 92 -560', null, '#f0f4ff', 10); for (let i = -3; i < 4; i++) el(g, i * 28, -622 + i * i * 6, 8, 12, '#fff', 0, '#5a6078', 3);
}
