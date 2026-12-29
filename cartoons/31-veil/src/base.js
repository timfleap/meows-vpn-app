// Общее для планов: места, говорящие лица, титр. Крупный план — shot() из серии 1, новые места добавлены в его же список.
import { H, W, at, box, clamp, ease, el, glow, lerp, lg, line, out, path, rng, text } from '../../04-zero-gravity/src/kit.js';
import { INK } from '../../warm/src/head.js';
import { candleLight } from '../../29-veil/src/shots2.js';
import { fx, layer, stamp } from '../../29-veil/src/gl.js';
import { GOLD, MOON, PLACE, bride, dark, jolt, push, rim, shot, warm } from '../../30-veil-1/src/base.js';
import { hallBack } from '../../29-veil/src/hall.js';
import { dining } from '../../30-veil-1/src/rooms.js';
import { logo } from '../../30-veil-1/src/shots4.js';
import * as F from './folk.js';
import { attic, inBox, morning, smoke, stairs, tower } from './places.js';
import { back } from '../../warm/src/light.js';
const lamp = (g, T, o = {}) => warm(g, T, { x: 880, y: 300, amb: '#7a6e98', c: '#ffbe60', a: .5, ...o });
Object.assign(PLACE, {
  attic: [(g, T) => { attic(g, 12); dark(g, .35, '#141038'); }, (g, T) => lamp(g, T, { x: 160, y: 1200 })], box: [(g, T) => { inBox(g, .12); }, (g, T) => warm(g, T, { x: 540, y: 200, amb: '#5a5488', c: '#8aa0ff', a: .12 })],
  tower: [(g, T) => tower(g, 11), (g, T) => lamp(g, T)], smoke: [(g, T) => { tower(g, 12); dark(g, .3, '#4a1a10'); smoke(g, T, 0, 700, { a: .5 }); }, (g, T) => { smoke(g, T + 9, 1300, 1900, { n: 14, a: .35, seed: 8 }); warm(g, T, { x: 160, y: 1500, amb: '#a87a78', c: '#ff8a3a', a: .5 }); }],
  stairs: [(g, T) => { back(g, 'stairs12', 12, stairs); dark(g, .3, '#0c0e30'); }, (g, T) => warm(g, T, { x: 140, y: 1250, amb: '#7470a8', c: '#ffb050', a: .55 })],
  dark: [(g, T) => { hallBack(g, 16); dark(g, .86, '#0a0c30'); }, (g, T) => warm(g, T, { x: 100, y: 300, amb: '#6a6aa8', c: '#cfdcff', a: .3 })],
  day: [(g, T) => { dining(g, T, 10, { off: 1, amb: '#d8c0c0', c: '#fff0d0', a: .3 }); morning(g, .55); }, (g, T) => warm(g, T, { x: 540, y: 200, amb: '#d8c8c8', c: '#fff4dc', a: .25 })], sun: [(g, T) => { hallBack(g, 12); morning(g, .9); }, (g, T) => warm(g, T, { x: 860, y: 220, amb: '#e0d0c8', c: '#fff0c8', a: .4 })],
});
export const WHO = { l: F.leyla, b: bride, e: F.emir, n: F.nermin, a: F.ayshe, s: F.selin, w: F.widow, m: F.murat }, VO = { b: 'l', w: 'n' };
export const NAKED = {}; // с серии 3 кулон не на Лейле: серия кладёт сюда gemOn: 0
const val = (o, c) => typeof o === 'function' ? o(c) : o;
export const say = (where, who, o = {}, v = {}) => (g, c) => shot(g, c, where, q => WHO[who](q, { ...('lbs'.includes(who) ? { T: c.T, ...NAKED } : {}), mouth: Math.min(1, c.m(VO[who] ?? who) * (val(o, c).loud ?? 1)), ...val(o, c) }), val(v, c)); // лицо говорит только свои слова
export const ghost = (g, key, fn, c, rm = MOON) => g.drawImage(layer(key, x => { rim(x, fn, rm); x.globalCompositeOperation = 'source-atop'; x.fillStyle = c; x.fillRect(0, 0, W, H); }), 0, 0); // фигура, утопленная в темноту
export const flash = (g, a, c = '#fff') => { if (a > 0) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = Math.min(1, a); g.fillStyle = c; g.fillRect(0, 0, W, H); g.restore(); } };
export const past = (g, k = 1) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'color'; g.globalAlpha = .62 * k; g.fillStyle = '#b8864a'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .7 * k; const q = g.createRadialGradient(540, 860, 300, 540, 860, 1150); q.addColorStop(0, '#fff'); q.addColorStop(1, '#4a2a18'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.restore(); }; // прошлое — в сепии
export const eyelids = (g, k) => { const h = 900 * (1 - k); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); for (const s of [-1, 1]) { const y = 900 + s * h; path(g, `M-40 ${s < 0 ? -60 : 1980} V${y - s * 160} Q540 ${y + s * 120} 1120 ${y - s * 160} V${s < 0 ? -60 : 1980} Z`, '#07050c'); } g.restore(); }; // веки: 0 открыты, 1 закрыты
export function title(n, ask, draw, { fin = 0, z = 66, c = '#ffd23e' } = {}) { // финальная карточка серии
  return (g, { t, T }) => { if (fin) { g.save(); push(g, 1.02 + t * .012, 540, 800); draw(g, T, t); g.restore(); } else stamp(g, fx('GLASS', layer('tb', x => { x.save(); draw(x, T, t); x.restore(); dark(x, .5, '#1a1440'); }), { T: T + 4, p: [1, 2.2, 1.5, 0] })); g.fillStyle = lg(g, 0, 0, 0, H, '#0a081a44', '#0a081a11', fin ? '#0a081a99' : '#0a081acc', '#0a081ae8'); g.fillRect(0, 0, W, H); const k = out(t, .02, .3), a = i => out(t, .7 + i * .45, .95 + i * .45); g.save(); g.globalAlpha = k; at(g, 540, 1160, () => logo(g), 0, lerp(1.35, 1, k)); g.restore();
    g.save(); g.globalAlpha = clamp(a(0)); g.lineJoin = 'round'; g.font = `900 ${z}px MB`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeStyle = '#120a18'; g.lineWidth = 16; g.strokeText(ask, 540, 1370); text(g, ask, 540, 1370, z, c); g.restore(); at(g, 540, 1510, () => { box(g, -390, -62, 780, 124, fin ? '#b8862a' : '#c8202e', 62); text(g, fin ? 'КОНЕЦ' : 'ПРОДОЛЖЕНИЕ СЛЕДУЕТ', 0, 4, fin ? 74 : 52, '#fff'); }, 0, a(1)); };
}
export { GOLD, H, INK, MOON, W, at, box, bride, candleLight, clamp, dark, ease, el, glow, jolt, lerp, lg, line, out, path, push, rim, rng, shot, text, warm, layer };
