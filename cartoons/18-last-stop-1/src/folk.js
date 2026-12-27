// Герои «Конечной». Лицо рисует human() из «Последнего звонка», здесь — приметы: шапка, седина, усы, морщины, одежда.
import { at, el, lerp, lg, line, path, rg, rng } from '../../04-zero-gravity/src/kit.js';
import { human } from '../../06-last-call/src/people.js';
export const BODY = 'M-270 430 C-250 262 -140 222 -58 196 L58 196 C140 222 250 262 270 430 L300 900 L-300 900 Z';
export const solo = (g, o, shaved) => { // shaved — без щетины: human() ставит её точками 2.4 x 4, пропускаем их
  g.save(); if (shaved) { const f = g.fillRect; g.fillRect = (x, y, w, h) => w === 2.4 || f.call(g, x, y, w, h); } human(g, o); delete g.fillRect; g.restore();
};
export const inside = (g, d, fn) => { g.save(); g.clip(new Path2D(d)); fn(); g.restore(); };
const INK = '#141022';
export function hairs(g, n, seed, box, cols, len, w = 2.4) { // пучки волос: короткие штрихи внутри области box
  const r = rng(seed); g.save(); g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const x = lerp(box[0], box[2], r()), y = lerp(box[1], box[3], r()); g.globalAlpha = .25 + r() * .5; g.strokeStyle = cols[i % cols.length]; g.lineWidth = w * (.6 + r()); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + len[0] * .5 + (r() - .5) * 8, y + len[1] * .4, x + len[0], y + len[1]); g.stroke(); }
  g.restore();
}
function beanie(g) { // горчичная шапка Виктора: по ней его узнаём и со спины
  const c = lg(g, -120, -240, 120, -90, '#f2b544', '#d58a26', '#8a4d1e');
  const D = 'M-124 -96 C-140 -230 -70 -268 2 -270 C76 -268 142 -230 124 -96 Z'; path(g, D, c);
  inside(g, D, () => { g.globalAlpha *= .4; for (let i = -4; i <= 4; i++) path(g, `M${i * 12} -272 C${i * 27} -230 ${i * 31} -170 ${i * 30} -122`, null, '#7a3f18', 5); }); path(g, D, null, INK, 5);
  path(g, 'M-130 -92 C-132 -134 -126 -146 -112 -150 C-40 -170 40 -170 112 -150 C126 -146 132 -134 130 -92 C60 -116 -60 -116 -130 -92 Z', lg(g, -130, 0, 130, 0, '#ffc85c', '#e09a30', '#96551f'), INK, 5);
  g.save(); g.globalAlpha *= .5; for (let i = -6; i <= 6; i++) line(g, [[i * 19, -158 + Math.abs(i) * 1.6], [i * 19.6, -114 + Math.abs(i) * 2.6]], '#8a4d1e', 4); g.restore();
}
function beard(g, m) {
  const y = 96 + m * 32; path(g, `M-106 -8 C-112 70 -112 150 -76 190 C-40 224 40 224 76 190 C112 150 112 70 106 -8 C98 36 86 60 60 72 C48 ${y} 26 ${y + 8} 0 ${y + 8} C-26 ${y + 8} -48 ${y} -60 72 C-86 60 -98 36 -106 -8 Z`, lg(g, -100, 0, 100, 200, '#4a3428', '#2e2019', '#1c1310'));
  path(g, 'M0 52 C-24 44 -52 54 -70 84 C-48 82 -26 78 0 68 C26 78 48 82 70 84 C52 54 24 44 0 52 Z', '#3a291f'); hairs(g, 90, 4, [-84, 100, 84, 176], ['#6b4c38', '#241812'], [2, 26]);
}
// Виктор. photo — старый снимок: борода, без шапки
export function viktor(g, t, { photo = false, mouth = 0, fear = 0, ...o } = {}) {
  path(g, BODY, lg(g, -270, 0, 270, 0, '#3f6d6c', '#28494f', '#16262f'), INK, 6);
  path(g, 'M-60 190 C-50 262 50 262 60 190 L96 214 C70 330 -70 330 -96 214 Z', '#c9774a', INK, 5); hairs(g, 40, 9, [-70, 240, 70, 300], ['#e39a68', '#8e4c2c'], [0, 16], 4);
  for (const s of [-1, 1]) { path(g, `M${s * 60} 186 C${s * 132} 190 ${s * 170} 236 ${s * 156} 300 C${s * 120} 330 ${s * 70} 380 ${s * 34} 452 C${s * 60} 360 ${s * 96} 280 ${s * 60} 186 Z`, lg(g, 0, 190, 0, 420, '#f0dcc0', '#b99a80'), INK, 5); hairs(g, 40, 12 + s, [s > 0 ? 80 : -140, 210, s > 0 ? 140 : -80, 320], ['#fff1da', '#a08168'], [6 * s, 14], 4); }
  line(g, [[0, 420], [0, 900]], '#0d1920', 9); line(g, [[4, 430], [4, 900]], '#b9a27a', 3);
  solo(g, { t, mouth, fear, tone: '#2e2019', fringe: !photo ? false : true, ...o });
  if (photo) beard(g, mouth); else beanie(g);
  line(g, [[-62, 34], [-74, 60], [-70, 84]], '#7d575077', 4); line(g, [[62, 34], [74, 60], [70, 84]], '#7d575099', 4);
}
// Пассажир: седой, усы, тёмное пальто, бордовый шарф. ear — телефон у уха (со стороны ear: -1 | 1)
export function guest(g, t, { ear = 0, mouth = 0, fear = 0, grief = 0, ...o } = {}) {
  path(g, BODY, lg(g, -270, 0, 270, 0, '#3b3f5e', '#262a45', '#14162a'), INK, 6);
  path(g, 'M-86 176 C-60 230 60 230 86 176 L104 250 C60 312 -60 312 -104 250 Z', lg(g, -100, 0, 100, 0, '#a8364a', '#7a2238', '#481426'), INK, 5); path(g, 'M-20 270 L46 262 L78 560 L4 580 Z', lg(g, 0, 260, 0, 580, '#96304a', '#561a30'), INK, 5);
  for (let i = 0; i < 4; i++) line(g, [[-84 + i * 8, 200 + i * 16], [84 - i * 8, 204 + i * 16]], '#d8607033', 4);
  for (const s of [-1, 1]) path(g, `M${s * 92} 200 L${s * 176} 250 L${s * 132} 372 L${s * 164} 398 L${s * 66} 640 C${s * 96} 460 ${s * 104} 320 ${s * 92} 200 Z`, lg(g, 0, 200, 0, 600, '#4b5074', '#262a45'), INK, 5);
  solo(g, { t, mouth, fear, tone: '#aeb4c2', fringe: false, ...o }, true);
  const HR = 'M-116 -22 C-136 -150 -96 -216 0 -220 C100 -218 138 -150 116 -22 C112 -72 108 -104 88 -132 C40 -152 -30 -152 -84 -126 C-106 -100 -112 -70 -116 -22 Z'; path(g, HR, lg(g, -120, -200, 120, -40, '#f6f8fc', '#cdd3df', '#868da2'));
  inside(g, HR, () => { g.globalAlpha *= .55; for (let i = 0; i < 9; i++) path(g, `M${-84 + i * 20} -130 C${-74 + i * 18} -180 ${-34 + i * 13} -206 ${10 + i * 9} -210`, null, i % 2 ? '#8b93a6' : '#ffffff', 3); }); path(g, HR, null, INK, 4);
  for (const y of [-104, -86]) path(g, `M-46 ${y + 4} Q0 ${y - 5} 46 ${y + 4}`, null, '#8a655a66', 3.4); path(g, 'M-9 -62 L-5 -42 M9 -62 L6 -42', null, '#8a655a88', 3.4);
  for (const s of [-1, 1]) { for (let i = -1; i < 2; i++) line(g, [[s * 84, -26 + i * 9], [s * 98, -30 + i * 15]], '#8a655a88', 3); path(g, `M${s * 24} 34 C${s * 50} 48 ${s * 62} 70 ${s * 60} 104`, null, '#8a655a88', 4.5); path(g, `M${s * 30} -2 Q${s * 50} ${10 + grief * 3} ${s * 72} -4`, null, '#8a655a77', 3.4); }
  path(g, 'M0 46 C-20 40 -48 50 -62 84 C-44 86 -22 82 0 70 C22 82 44 86 62 84 C48 50 20 40 0 46 Z', lg(g, 0, 40, 0, 90, '#e8ecf3', '#a3aabb'), '#59607488', 3); hairs(g, 34, 3, [-46, 52, 46, 64], ['#ffffff', '#7f879b'], [0, 14], 2);
  if (ear) at(g, 0, 0, () => { path(g, 'M150 190 L262 170 L330 900 L170 900 Z', lg(g, 150, 0, 330, 0, '#3b3f5e', '#1b1e34'), INK, 6); at(g, 128, 18, () => { path(g, 'M-24 -92 Q-24 -108 -8 -108 L18 -108 Q32 -108 32 -92 L32 92 Q32 108 18 108 L-8 108 Q-24 108 -24 92 Z', '#0b0d18', '#5a668a', 4); line(g, [[-23, -90], [-23, 90]], '#8fe0ff', 5); }, .12); path(g, 'M112 40 C140 20 206 24 214 80 C222 140 206 196 176 206 C140 208 116 170 112 40 Z', rg(g, 150, 80, 130, '#e8c3a4', '#c0907a', '#7d5750'), INK, 4); for (let i = 0; i < 4; i++) { line(g, [[178, 34 + i * 30], [112, 28 + i * 31]], INK, 32); line(g, [[178, 34 + i * 30], [113, 28 + i * 31]], i % 2 ? '#d3a288' : '#dfb397', 25); } }, 0, ear, 1);
}
// Кисть на ободе руля или вокруг телефона: четыре пальца и большой. sleeve — цвет рукава
export function fist(g, x, y, r = 0, s = 1, sleeve = '#28494f', squeeze = 0) {
  at(g, x, y, () => {
    path(g, 'M-66 60 L70 60 L120 520 L-120 520 Z', lg(g, -100, 0, 110, 0, sleeve, '#111a26'), INK, 6); path(g, 'M-74 56 L78 56 L84 104 L-80 104 Z', '#c9774a', INK, 5);
    path(g, 'M-64 -20 C-70 60 -50 84 0 84 C54 84 74 60 68 -20 Z', rg(g, -10, 0, 120, '#e8c3a4', '#c0907a', '#8a6256'), INK, 5);
    for (let i = 0; i < 4; i++) { const X = -50 + i * 33; line(g, [[X, 16], [X + 2, -44]], INK, 41); line(g, [[X, 16], [X + 2, -44]], i % 2 ? '#d8aa8e' : '#e3b89a', 33); el(g, X + 1, -18, 13, 9, `rgba(255,238,222,${.18 + squeeze * .5})`); }
    line(g, [[-62, 34], [-86, -6], [-74, -40]], INK, 38); line(g, [[-62, 34], [-86, -6], [-74, -40]], '#d3a288', 30);
  }, r, s);
}
