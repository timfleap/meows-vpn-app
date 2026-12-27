// Голова «тёплого» стиля: вполоборота, широкая челюсть, чистый контур, румянец, мягкая тень.
// Начало — переносица. Смотрит влево; dir = 1 — вправо. Подбородок y = 184, макушка y ≈ -290.
import { at, clamp, el, lerp, lg, line, path, rg, rng } from '../../04-zero-gravity/src/kit.js';
export const INK = '#1d1420';
export const SKIN = { warm: { hi: '#ffd9ad', base: '#efb98a', mid: '#d99a72', dark: '#9c6058', blush: '#e8624a', line: '#a8604c' }, grey: { hi: '#e6e8e4', base: '#c3c8c6', mid: '#9aa2a4', dark: '#5c6670', blush: '#8c8f98', line: '#6a7278' } };
const F = 'M-124 -170 C-128 -80 -130 -10 -124 52 C-118 118 -92 170 -30 182 C34 192 98 164 124 104 C136 62 134 -60 132 -170 Z', clip = (g, d, fn) => { g.save(); g.clip(new Path2D(d)); fn(); g.restore(); };
const spikes = P => P.map((p, i) => { if (!i) return `M${p[0]} ${p[1]}`; const a = P[i - 1], k = p[2] ?? .12; return `Q${(a[0] + p[0]) / 2 - (p[1] - a[1]) * k} ${(a[1] + p[1]) / 2 + (p[0] - a[0]) * k} ${p[0]} ${p[1]}`; }).join(' ') + ' Z';
const HAIR = {
  messy: spikes([[-130, -58], [-146, -160], [-172, -212], [-128, -210], [-128, -266], [-80, -250], [-58, -306], [-8, -272], [44, -312], [66, -266], [126, -284], [130, -232], [176, -212], [156, -156], [168, -40], [140, -4], [124, -60], [116, -128], [84, -92], [70, -140], [30, -90], [6, -146], [-34, -98], [-52, -148], [-84, -94], [-100, -140]]),
  crop: 'M-128 -96 C-144 -170 -120 -232 -40 -244 C50 -254 128 -232 146 -170 C158 -120 156 -50 146 -2 L128 -8 C128 -60 124 -110 108 -146 C60 -176 -60 -180 -104 -150 C-118 -136 -122 -118 -128 -96 Z',
  short: 'M-132 -70 C-156 -140 -150 -232 -76 -262 C6 -286 120 -272 152 -196 C170 -136 168 -56 152 2 L128 -6 C128 -56 122 -104 104 -134 C70 -150 2 -146 -50 -178 C-84 -160 -116 -128 -132 -70 Z',
  bob: 'M-138 40 C-176 -110 -160 -262 -10 -288 C150 -296 196 -150 184 40 C182 110 176 150 160 190 C136 150 132 60 128 -20 C126 -72 112 -104 92 -124 C30 -92 -50 -96 -108 -84 C-126 -50 -126 0 -138 40 Z',
  slick: 'M-130 -52 C-152 -150 -146 -240 -64 -268 C16 -294 136 -278 160 -186 C174 -124 170 -60 154 0 L128 -6 C126 -60 124 -98 104 -130 C62 -166 -18 -178 -84 -150 C-110 -136 -120 -98 -130 -52 Z',
};
function hair(g, kind, c) {
  const D = HAIR[kind]; path(g, D, lg(g, -150, -280, 150, -60, c[0], c[1], c[2])); clip(g, D, () => { g.globalAlpha *= .75;
    for (let i = 0; i < 17; i++) { const x = -150 + i * 20; kind !== 'messy' && kind !== 'bob' ? path(g, `M${-134 + i * 6} ${-70 - i * 9} C${-100 + i * 8} ${-200 - i * 4} ${20 + i * 8} ${-236 - i * 2} ${166 - i * 2} ${-60 - i * 11}`, null, i % 3 ? c[3] : c[4], i % 3 ? 4 : 3) : path(g, `M${10 + (x - 10) * .55} -320 C${x * .9} -240 ${x * 1.04} -180 ${x * 1.1} -70`, null, i % 3 ? c[3] : c[4], i % 3 ? 4.5 : 3.5); } }); path(g, D, null, INK, 7);
}
export const TONE = { black: ['#4a3a40', '#2e242c', '#1c151d', '#17111a', '#8a6f66'], brown: ['#6b4a38', '#4a3128', '#2e1f1e', '#241817', '#b08660'], grey: ['#a8a29c', '#7a7472', '#4c4850', '#3a363c', '#d8d2c8'], white: ['#f2f0ea', '#cfcfcd', '#9a9ca2', '#84868e', '#ffffff'], red: ['#a8603a', '#7c3e28', '#4e2620', '#3e1c18', '#e09a5c'], slate: ['#4a4f58', '#2c3038', '#1b1e25', '#15181d', '#9aa4ae'] };
function eye(g, x, y, w, s, o) { // s: -1 дальний глаз, 1 ближний
  const { L, look, fear, rage, smile, blink, iris, hurt } = o, h = blink ? 1 : (lerp(15, 25, fear) - rage * 2 - smile * 5) * (hurt ? .62 : 1), top = y - h * (1.15), E = `M${x - w} ${y + 5} C${x - w * .5} ${top} ${x + w * .45} ${top} ${x + w} ${y + 1} C${x + w * .5} ${y + h * .95} ${x - w * .45} ${y + h} ${x - w} ${y + 5} Z`;
  path(g, `M${x - w * .7} ${top + 1} Q${x} ${top - 10} ${x + w * .9} ${top + 4}`, null, L.line + 'aa', 3.5); path(g, E, '#fff8ec'); clip(g, E, () => { const X = x + look[0] * 15, Y = y - 1 + look[1] * 9; el(g, X, Y, 16, 16.5, rg(g, X, Y + 5, 18, iris[0], iris[1], iris[2])); el(g, X, Y, lerp(8, 5, fear), lerp(8, 5, fear), '#0c0810'); el(g, X + 5, Y - 6, 4.6, 4.6, '#fff'); path(g, `M${x - w} ${y - 40} H${x + w} V${y - h * .35} Q${x} ${y - h * .95} ${x - w} ${y - h * .2} Z`, '#3a203055'); });
  path(g, `M${x - w - 3} ${y + 6} C${x - w * .5} ${top - 2} ${x + w * .45} ${top - 2} ${x + w + 3} ${y} L${x + w + 12} ${y - 7} C${x + w * .5} ${top - 13} ${x - w * .5} ${top - 11} ${x - w - 3} ${y + 6} Z`, INK, INK, 2); path(g, `M${x - w * .6} ${y + h * .8 + 2} Q${x} ${y + h + 4} ${x + w * .75} ${y + h * .6 + 2}`, null, INK + '99', 3);
}
export function head(g, { L = SKIN.warm, dir = -1, kind = 'messy', tone = TONE.black, look = [0, 0], fear = 0, rage = 0, smile = 0, sad = 0, mouth = 0, teeth = 0, blink = false, bruise = 0, tired = 0, stubble = 0, age = 0, sweat = 0, iris = ['#b8c48a', '#6d7a4a', '#2c3322'], brow, fem = 0, under, mid, over } = {}) {
  at(g, 0, 0, () => {
    const lk = [look[0] * -dir, look[1]]; under?.(g); path(g, `M-56 120 L-62 246 C-20 282 24 282 66 246 L76 120 Z`, lg(g, 0, 130, 0, 250, L.dark, L.mid), INK, 6);
    const j = 1 + mouth * .05; g.save(); g.translate(0, -170); g.scale(1, j); g.translate(0, 170); path(g, F, lg(g, -130, -80, 140, 80, L.hi, L.base, L.mid)); clip(g, F, () => {
      path(g, 'M150 -190 L88 -190 C104 -80 112 20 70 102 C48 146 6 166 -44 176 L150 210 Z', L.dark + '4d'); path(g, 'M150 -190 L118 -190 C126 -60 128 40 92 120 C70 160 40 176 0 186 L150 210 Z', L.dark + '55'); path(g, 'M-130 -180 H140 V-92 C60 -124 -60 -122 -130 -86 Z', L.dark + '55');
      for (const [x, y, r] of [[-88, 34, 40], [52, 38, 50]]) { g.fillStyle = rg(g, x, y, r, L.blush + '66', L.blush + '00'); g.fillRect(x - r, y - r, r * 2, r * 2); } el(g, -40, -120, 60, 18, '#ffffff22');
      if (stubble) { g.fillStyle = L.dark + '30'; path(g, 'M-130 60 C-90 84 -80 62 -34 64 C20 62 50 84 130 40 L130 210 L-130 210 Z', L.dark + '26'); const r = rng(5); for (let i = 0; i < 120; i++) { const x = -114 + r() * 230, y = 58 + r() * 122; if (Math.abs(x + 26) < 48 && y < 122 && y > 74) continue; el(g, x, y, 2.3, 2.3, '#7a4038' + (r() < .5 ? 'cc' : '88')); } } });
    path(g, F, null, INK, 7); path(g, 'M-116 -60 C-120 0 -120 50 -108 92 C-94 142 -60 168 -20 174', null, '#ffe6bb88', 4); g.restore();
    if (tired) for (const [x, w] of [[-70, 28], [26, 34]]) path(g, `M${x - w} -10 Q${x} 26 ${x + w} -12 Q${x} 10 ${x - w} -10 Z`, '#7a4a5a55');
    if (bruise) { el(g, 32, -14, 56, 42, rg(g, 32, -8, 56, '#4a2c58ee', '#5e3a6acc', '#6a3a5a00')); el(g, 60, 12, 24, 12, '#8a4a5a66', -.4); }
    mid?.(g); const o = { L, look: lk, fear, rage, smile, blink, iris }; eye(g, -70, -26, 29, -1, o); eye(g, 28, -26, 36, 1, { ...o, hurt: bruise });
    const bc = brow ?? tone[1], b = -74 - fear * 15 + rage * 12, q = rage * 15 - (sad + fear * .4) * 13; if (fem) path(g, `M-44 ${b + q + 2} Q-78 ${b - 20} -110 ${b + 6} M-2 ${b + q} Q38 ${b - 24} 80 ${b + 8}`, null, bc, 9); else { path(g, `M-40 ${b + q + 4} L-46 ${b + q - 14} C-66 ${b - 22} -92 ${b - 18} -112 ${b + 6} C-88 ${b - 4} -64 ${b - 2} -40 ${b + q + 4} Z`, bc, INK, 3); path(g, `M-6 ${b + q + 4} L-2 ${b + q - 16} C24 ${b - 26} 58 ${b - 20} 82 ${b + 8} C54 ${b - 4} 26 ${b - 2} -6 ${b + q + 4} Z`, bc, INK, 3); }
    if (rage > .3) for (const x of [-30, -16]) path(g, `M${x} -70 q${x < -20 ? 5 : -5} 14 0 26`, null, L.line, 4);
    path(g, 'M-26 -46 L-52 38 L-12 44 Z', L.hi + 'cc'); path(g, 'M-26 -46 L-12 44 L6 34 C2 4 -12 -20 -26 -46 Z', L.dark + '3a'); path(g, 'M-54 36 Q-46 50 -36 44 M-20 48 Q-6 50 2 36', null, L.line, 5);
    const X = -28, W = 38 + rage * 8;
    if (fem && mouth <= .1) path(g, `M${X - 32} ${95 - smile * 13} Q${X - 8} ${86} ${X} ${91} Q${X + 8} ${86} ${X + 38} ${93 - smile * 16} Q${X} ${118 + smile * 12} ${X - 32} ${95 - smile * 13} Z`, '#d0525c'); if (fem && mouth > .1) el(g, X + 1, 96 + mouth * 16, W - 2, 16 + mouth * 20, '#d0525c');
    if (teeth) { const D = `M${X - W - 6} 80 Q${X} 70 ${X + W + 10} 78 Q${X + W + 12} 112 ${X + W} 120 Q${X} 128 ${X - W} 120 Q${X - W - 10} 106 ${X - W - 6} 80 Z`; path(g, D, '#fff4e0'); clip(g, D, () => { line(g, [[X - 70, 99], [X + 70, 98]], '#5a3038', 4); for (let i = -3; i < 4; i++) line(g, [[X + i * 15, 70], [X + i * 15, 130]], '#5a303888', 3); }); path(g, D, null, INK, 6); }
    else if (mouth > .1) { const h = 10 + mouth * 34, D = `M${X - W + 6} 92 Q${X} ${84 - smile * 4} ${X + W} 90 Q${X + W - 6} ${92 + h} ${X} ${94 + h} Q${X - W + 8} ${92 + h} ${X - W + 6} 92 Z`; path(g, D, '#4a141e'); clip(g, D, () => { path(g, `M${X - 60} 70 H${X + 60} V${96 + h * .1} H${X - 60} Z`, '#fff4e0'); el(g, X, 98 + h, 24, 13, '#c8545c'); }); path(g, D, null, INK, 5.5); }
    else { const u = smile * 15, v = sad * 9 + rage * 6; path(g, `M${X - W + 4} ${96 - u + v} Q${X} ${97 + u - v} ${X + W + smile * 12} ${93 - u * 1.4 + v}`, null, '#4a1c26', 6); if (smile > .2 && !fem) path(g, `M${X + W + 14 + smile * 10} ${68 - u} q12 16 2 34 M${X - W - 10} ${76 - u} q-9 12 -2 26`, null, L.line, 4.5); }
    path(g, `M${X - 14} ${122 + mouth * 34} Q${X} ${128 + mouth * 34} ${X + 16} ${121 + mouth * 34}`, null, L.line + 'aa', 4);
    if (age) { path(g, 'M-84 56 Q-98 78 -90 104 M34 54 Q56 78 48 112', null, L.line, 4.5); for (const y of [-112, -130]) path(g, `M-70 ${y + 3} Q-10 ${y - 5} 60 ${y + 2}`, null, L.line + '99', 3.5); }
    hair(g, kind, tone); if (!fem) { path(g, 'M126 -34 C140 -62 178 -58 180 -18 C182 22 160 50 136 42 C124 30 122 -8 126 -34 Z', lg(g, 124, -40, 184, 40, L.base, L.mid), INK, 6.5); path(g, 'M142 -24 C156 -40 168 -24 164 -6 C162 6 150 8 152 22', null, L.line, 5); }
    if (sweat) for (const [x, y] of [[-108, -92], [94, -60], [-104, 66], [108, 70]].slice(0, Math.ceil(sweat * 4))) path(g, `M${x} ${y - 15} q12 19 0 26 q-12 -7 0 -26 Z`, '#dff4ff', '#5a8ab0', 3); over?.(g);
  }, 0, dir < 0 ? 1 : -1, 1);
}
