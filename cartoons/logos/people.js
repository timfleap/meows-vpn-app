// Аватарки с обычными людьми: рассказчик с микрофоном, «тсс…», герои «Фаты».
import { at, box, el, lg, line, path } from '../04-zero-gravity/src/kit.js';
import { INK, SKIN, TONE, head } from '../warm/src/head.js';
import { cap, clipTo, grip } from '../warm/src/body.js';
import { CLOTH, sweater } from '../warm/src/wear.js';
import { emir, leyla } from '../29-veil/src/people.js';
const KID = { ...SKIN.warm, hi: '#ffe8d4', base: '#f6cba8', mid: '#dba488' };
const guy = (g, o) => at(g, 0, 0, () => head(g, { L: KID, kind: 'messy', tone: TONE.brown, dir: 1, iris: ['#b8d8f0', '#4a7ab0', '#1c3052'], ...o }), 0, 1.05, .95);
const phones = g => { for (const [w, c] of [[40, INK], [26, '#ff5a5f'], [8, '#ffb0a8']]) path(g, 'M-158 -30 C-176 -330 176 -330 158 -30', null, c, w); for (const s of [-1, 1]) { box(g, s * 160 - 34, -76, 68, 132, lg(g, 0, -76, 0, 56, '#ff7a78', '#d8344a'), 30, INK, 7); box(g, s * 160 - 14, -50, 12, 70, '#ffffff66', 6); } };
const shh = g => at(g, 34, 214, () => { path(g, 'M-40 210 L-54 400 L74 400 L64 210 Z', lg(g, -50, 0, 70, 0, '#ffd25a', '#e8982e', '#a85a22'), INK, 7); cap(g, [-14, 60], [-26, -108], 44, [KID.hi, KID.base, KID.mid, KID.dark]); path(g, 'M-66 60 C-70 20 60 14 74 50 C92 120 84 200 60 226 C20 244 -40 240 -58 214 C-76 170 -76 110 -66 60 Z', lg(g, -60, 40, 70, 230, KID.hi, KID.base, KID.mid), INK, 7); for (let i = 0; i < 3; i++) path(g, `M${76 - i * 4} ${92 + i * 40} q-40 -10 -62 4`, null, INK, 6); path(g, 'M-66 120 C-40 84 20 92 30 124 C22 150 -30 150 -60 160', lg(g, -60, 90, 30, 160, KID.hi, KID.base), INK, 6); path(g, 'M-38 -112 q12 -18 26 0 l-2 20 h-22 Z', '#ffe9e0', KID.dark, 3); });
const mic = g => { box(g, -26, -90, 52, 260, lg(g, -26, 0, 26, 0, '#5a6078', '#2a2e3c', '#14161e'), 18, INK, 7); const D = 'M-62 -160 C-62 -250 62 -250 62 -160 C62 -110 40 -86 0 -86 C-40 -86 -62 -110 -62 -160 Z'; path(g, D, lg(g, -60, -230, 60, -90, '#ffffff', '#c8ccd8', '#767c90')); clipTo(g, D, () => { for (let i = -7; i < 8; i++) { line(g, [[i * 18 - 80, -260], [i * 18 + 80, -80]], '#5a607888', 3); line(g, [[i * 18 + 80, -260], [i * 18 - 80, -80]], '#5a607888', 3); } }); path(g, D, null, INK, 7); box(g, -66, -118, 132, 24, '#ffc93c', 10, INK, 6); };
export default (g, rays, finish) => ({
  voice() { rays('#fff6c8', '#ffc93c', '#ffffff3c'); at(g, 540, 500, () => { sweater(g, ['#8ad8ff', '#3a9ae0', '#22609c', '#143a66']); guy(g, { look: [0, 0], smile: 1, mouth: .55 }); phones(g); }, 0, 1.55); at(g, 800, 850, () => grip(g, KID, () => mic(g)), -.28, 1.35); finish(); },
  hush() { rays('#e6fbff', '#5fd0f5', '#ffffff44'); at(g, 540, 510, () => { sweater(g, CLOTH.mustard); guy(g, { look: [.5, -.1], smile: .5 }); shh(g); }, 0, 1.55); finish(); },
  pair() { rays('#fff0f6', '#ff9fc4', '#ffffff48'); at(g, 730, 520, () => emir(g, { dir: 1, look: [-.7, 0], smile: .3 }), 0, 1.25); at(g, 370, 590, () => leyla(g, { look: [.3, 0], smile: .5 }), 0, 1.25); finish(); },
});
