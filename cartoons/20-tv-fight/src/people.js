// Мужик в майке и диктор. Головы, торсы и кисти — из ../warm/src, здесь только их приметы и позы.
import { at, box, el, lg, line, path, rg } from '../../04-zero-gravity/src/kit.js';
import { INK, SKIN, TONE, head } from '../../warm/src/head.js';
import { arm, cap, suit, tank } from '../../warm/src/body.js';
export const S = [SKIN.warm.hi, SKIN.warm.base, SKIN.warm.mid, SKIN.warm.dark], GR = [SKIN.grey.hi, SKIN.grey.base, SKIN.grey.mid, SKIN.grey.dark], SLEEVE = ['#aab2bc', '#646c77', '#3c424c', '#23272e'], CUFF = ['#fff', '#f2f0e8', '#c9c8c4', '#8d8d90'];
export const man = (g, o = {}) => { if (o.body !== false) tank(g); head(g, { stubble: 1, tired: 1, dir: 1, sad: .4, ...o }); };
export const anchor = (g, { wear = 'suit', ...o } = {}) => { wear === 'tank' ? tank(g, SKIN.grey) : suit(g); head(g, { L: SKIN.grey, kind: 'slick', tone: TONE.slate, age: 1, iris: ['#d0d8d8', '#7a868a', '#2a3036'], ...o }); };
export function manBack(g) { // со спины: затылок, уши, майка
  tank(g, SKIN.warm, { back: true }); path(g, 'M-70 110 L-76 244 C-30 276 30 276 76 244 L70 110 Z', lg(g, -70, 0, 80, 0, S[1], S[2], S[3]), INK, 6.5); for (const s of [-1, 1]) path(g, `M${s * 136} -40 C${s * 180} -64 ${s * 192} 8 ${s * 144} 44 Z`, s < 0 ? S[1] : S[2], INK, 6.5);
  const D = 'M-144 40 C-162 -70 -166 -150 -178 -214 Q-154 -200 -134 -212 Q-140 -246 -128 -268 Q-100 -246 -80 -252 Q-74 -288 -56 -308 Q-30 -270 -8 -274 Q16 -304 46 -312 Q50 -280 68 -268 Q100 -284 126 -284 Q120 -250 132 -234 Q156 -226 176 -212 C166 -140 162 -60 144 40 Q120 120 84 176 Q70 130 44 128 Q30 170 10 190 Q-10 150 -30 130 Q-50 160 -78 172 Q-110 120 -144 40 Z';
  path(g, D, lg(g, -160, -260, 160, 120, '#5a4850', '#33282f', '#1a141c')); g.save(); g.clip(new Path2D(D)); for (let i = -8; i < 9; i++) path(g, `M${i * 7} -330 C${i * 22} -180 ${i * 21} 0 ${i * 13} 200`, null, i % 3 ? '#17111a' : '#8a6f66', i % 3 ? 4.5 : 3); g.restore(); path(g, D, null, INK, 7);
}
const PANT = ['#c4c2ba', '#8f8e8a', '#64646a', '#3c3d46'];
export function hopping(g, t, foot, slip) { // в полный рост на одной ноге; начало — опорная ступня, рост ~880
  const y = -Math.abs(Math.sin(t * 9)) * 30, F = [foot[0], foot[1] - y]; at(g, 0, y, () => {
    cap(g, [44, -400], [62, -210], 104, PANT); cap(g, [62, -210], [24, -66], 90, PANT); slip(g, 14, -18); cap(g, [-44, -400], [-150, -330], 104, PANT); cap(g, [-150, -330], [F[0] + 46, F[1] - 26], 88, PANT);
    at(g, F[0], F[1], () => { path(g, 'M52 -34 C10 -44 -60 -22 -100 6 C-112 28 -90 38 -50 34 L44 40 C72 34 76 -16 52 -34 Z', lg(g, 0, -40, 0, 40, S[0], S[1], S[2]), INK, 5.5); for (let i = 0; i < 4; i++) line(g, [[-94 + i * 15, 8 - i * 4], [-88 + i * 15, 22 - i * 3]], INK, 3.5); }, .18);
    path(g, 'M-128 -520 L128 -520 L116 -390 C60 -340 -60 -340 -116 -390 Z', lg(g, -120, 0, 120, 0, PANT[0], PANT[1], PANT[2]), INK, 6);
    arm(g, [128, -720], [214, -800], [236, -930], 58, S); g.save(); g.beginPath(); g.rect(-400, -1500, 800, 1010); g.clip(); at(g, 0, -900, () => man(g, { fear: 1, mouth: .8, look: [-.9, .6], dir: -1, sweat: 1 }), 0, .47); g.restore(); line(g, [[-118, -492], [118, -492]], INK, 7); arm(g, [-128, -720], [-222, -690], [-270, -810], 58, S);
    for (const [x, y] of [[236, -950], [-274, -830]]) { for (let i = -2; i < 3; i++) cap(g, [x, y], [x + i * 17, y - 44 + Math.abs(i) * 7], 15, S, { ink: 4 }); el(g, x, y, 27, 27, S[1], 0, INK, 5); }
  });
}
