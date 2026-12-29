// Портрет Лейлы: рисуем её же лицом, пропускаем через «масло», ставим в золочёную раму. Полотно 900x1200, центр (540, 900).
import { H, W, at, box, el, glow, lerp, lg, line, path, rg, rng, text } from '../../04-zero-gravity/src/kit.js';
import { INK } from '../../warm/src/head.js';
import { light } from '../../04-zero-gravity/src/kit.js';
import { fx, layer } from './gl.js';
import { leyla } from './people.js';
export const HX = 540, HY = 745, HS = 1.3; // где на полотне голова: по этим числам совпадают портрет и живая Лейла
let C, K = {};
const canvas = () => { if (C) return C; const a = layer('paint', g => {
  g.fillStyle = rg(g, 420, 700, 1100, '#6a5a34', '#33301e', '#120f0c'); g.fillRect(0, 0, W, H); const r = rng(3); for (let i = 0; i < 260; i++) { g.save(); g.globalAlpha = .1; at(g, r() * W, r() * H, () => el(g, 0, 0, 40 + r() * 120, 10 + r() * 22, ['#8a7440', '#1c1a12', '#4a5030'][i % 3]), r() * 3); g.restore(); }
  at(g, HX, HY, () => leyla(g, { look: [-.02, 0], smile: .25, sad: .35 }), 0, HS);
  light(g, '#b0a290', [{ x: 250, y: 620, r: 900, c: '#7a6448' }]); glow(g, 170, 640, 520, '#ffb050', .3); }); C = Object.assign(document.createElement('canvas'), { width: W, height: H }); C.getContext('2d').drawImage(fx('OIL', a, { p: [4.6, 0, 0, 0] }), 0, 0); return C; };
export const G = ['#fff0b0', '#e8b04a', '#a8682a', '#5a3218'];
function frameArt(g) { // багет: три ступени, бусы, листья аканта, картуши в углах и по центру
  const X = 90, Y = 300, w = 900, h = 1200; for (const [o, c0, c1] of [[118, 0, 2], [96, 1, 3], [52, 0, 2], [20, 2, 3]]) { path(g, `M${X - o} ${Y - o} H${X + w + o} V${Y + h + o} H${X - o} Z M${X} ${Y} V${Y + h} H${X + w} V${Y} Z`, lg(g, X - o, Y - o, X + w + o, Y + h + o, G[c0], G[1], G[c1], G[1], G[c0]), INK, 5); }
  const bead = (x, y, s) => { el(g, x, y, s, s, rg(g, x - s * .3, y - s * .4, s * 1.5, G[0], G[1], G[3]), 0, '#3a1e10', 2.4); }; for (let i = 0; i <= 45; i++) { bead(X + w * i / 45, Y - 12, 9); bead(X + w * i / 45, Y + h + 12, 9); } for (let i = 0; i <= 60; i++) { bead(X - 12, Y + h * i / 60, 9); bead(X + w + 12, Y + h * i / 60, 9); }
  const leaf = (x, y, r, s) => at(g, x, y, () => { path(g, 'M0 0 C16 -34 6 -58 34 -78 C44 -50 60 -46 54 -18 C48 4 20 10 0 0 Z', lg(g, 0, -78, 50, 0, G[0], G[1], G[2]), '#3a1e10', 3.4); path(g, 'M4 -4 C20 -28 24 -48 34 -70', null, G[3], 3); }, r, s); for (let i = 0; i < 17; i++) for (const m of [-1, 1]) { const x = X + 40 + i * 51; leaf(x, Y - 40, m > 0 ? 0 : -1.1, .62); leaf(x, Y + h + 88, m > 0 ? 0 : -1.1, .62); } for (let i = 0; i < 23; i++) for (const m of [-1, 1]) { const y = Y + 40 + i * 51; leaf(X - 40, y, m > 0 ? -1.5 : -2.6, .62); leaf(X + w + 88, y, m > 0 ? -1.5 : -2.6, .62); }
  const boss = (x, y, s) => { for (let k = 0; k < 8; k++) leaf(x, y, k * .785, 1.15 * s); el(g, x, y, 34 * s, 34 * s, rg(g, x - 10, y - 12, 48 * s, G[0], G[1], G[3]), 0, '#3a1e10', 4); }; for (const x of [X - 60, X + w + 60]) for (const y of [Y - 60, Y + h + 60]) boss(x, y, 1.15); for (const [x, y] of [[540, Y - 66], [540, Y + h + 66], [X - 60, 900], [X + w + 60, 900]]) boss(x, y, .9);
}
const cached = (k, fn) => { if (!K[k]) { const c = Object.assign(document.createElement('canvas'), { width: 1400, height: 1700 }), g = c.getContext('2d'); g.translate(160, -50); fn(g); K[k] = c; } return K[k]; };
export function ribbon(g) { // чёрная траурная лента через угол и бант
  const D = 'M1000 1050 L1000 1210 L610 1510 L402 1510 Z'; g.save(); g.shadowColor = '#000c'; g.shadowBlur = 26; g.shadowOffsetY = 14; path(g, D, '#0c0b12'); g.restore(); path(g, D, lg(g, 700, 1240, 790, 1360, '#5a5870', '#15141d', '#34324a', '#0a090f', '#48465e'), INK, 5); for (const k of [.1, .9]) line(g, [[1000, lerp(1050, 1210, k)], [lerp(402, 610, k), 1510]], '#8a88a466', 4);
  at(g, 752, 1322, () => { for (const s of [-1, 1]) { path(g, `M0 0 C${s * 40} 60 ${s * 70} 130 ${s * 60} 210 L${s * 128} 196 C${s * 110} 110 ${s * 60} 30 0 0 Z`, lg(g, 0, 0, 0, 200, '#4a485e', '#14131b', '#2c2a3c'), INK, 5); path(g, `M0 0 C${s * 50} -96 ${s * 176} -104 ${s * 180} -24 C${s * 176} 56 ${s * 60} 52 0 0 Z`, lg(g, 0, -90, 0, 50, '#6a6880', '#1c1b26', '#0a090f'), INK, 5.5); path(g, `M${s * 24} -8 C${s * 76} -54 ${s * 120} -58 ${s * 150} -34 M${s * 26} 6 C${s * 76} 16 ${s * 116} 10 ${s * 142} -6`, null, '#a8a6c044', 5); } el(g, 0, 0, 32, 38, lg(g, 0, -36, 0, 36, '#6a6880', '#14131b'), 0, INK, 5); }, -.12);
}
export function plaque(g) { box(g, 330, 1566, 420, 122, lg(g, 330, 1566, 750, 1688, '#f0c870', '#a8702c', '#ffe6a0', '#8a5422'), 12, INK, 6); box(g, 344, 1580, 392, 94, null, 6, '#5a3218', 3); text(g, 'ЛЕЙЛА', 540, 1610, 46, '#3a1c10'); text(g, '14.06.2001 – 12.11.2026', 540, 1654, 28, '#3a1c10', 'center', '800'); for (const x of [354, 726]) el(g, x, 1627, 5, 5, '#5a3218'); }
export function portrait(g, { rib = 1, dark = 0 } = {}) { // тень на стене, полотно, лак, рама, лента
  g.save(); g.shadowColor = '#000d'; g.shadowBlur = 70; g.shadowOffsetY = 40; box(g, -20, 190, 1120, 1420, '#1a0f0c'); g.restore(); g.drawImage(canvas(), 90, 300, 900, 1200, 90, 300, 900, 1200); g.save(); g.globalCompositeOperation = 'screen'; path(g, 'M90 300 H520 L240 1500 H90 Z', lg(g, 90, 300, 560, 600, '#ffe0a024', '#ffe0a000')); g.restore(); box(g, 90, 300, 900, 1200, lg(g, 0, 300, 0, 420, '#000a', '#0000')); g.drawImage(cached('frame', frameArt), -160, 50); if (rib) { ribbon(g); plaque(g); } if (dark) { g.fillStyle = `rgba(8,6,20,${dark})`; g.fillRect(-60, 150, 1200, 1560); }
}
