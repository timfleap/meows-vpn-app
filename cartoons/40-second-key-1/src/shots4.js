// Под лупой: одна засечка, две засечки, стенка, пустой гвоздь, титр.
import { H, TENSE, W, arm, at, blink, box, breath, clamp, dark, ease, el, fore, glow, jolt, lerp, lg, line, one, out, path, push, red, rim, rng, scene, text, warm } from './kit.js';
import { INK, PLAID, SKIN, german, nina, tihon } from './people.js';
import { BRASS, STEEL, grip, key, outline, pinch, soap } from './keys.js';
import { bench, inside, lampShade } from './booth.js';
import { field, glints, pair, panel } from './wall.js';
import { landing } from './past.js';
import { LATE, over } from './shots1.js';
const glass = (g, x, y, r, fn) => { g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); fn(); g.fillStyle = '#c0f0ff18'; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); el(g, x, y, r, r, null, 0, INK, 44); el(g, x, y, r, r, null, 0, '#c89a50', 26); path(g, `M${x - r * .7} ${y - r * .4} Q${x - r * .5} ${y - r * .75} ${x - r * .1} ${y - r * .82}`, null, '#ffffffaa', 14); };
export default {
  lens(g, { t, T }) { const k = ease(t, .35, .6); one(g, T, t, LATE, q => tihon(q, { dir: -1, look: [-.2, .35], lp: k, sad: .3 }), { s: 2.4, y: 1010, x: 560, z: .08, light: TENSE }); if (k > .95) glow(g, 500, 920, 200, '#c0f0ff', .3); },
  mark(g, { t, T }) { // засечки: сначала одна, потом две, оба ключа рядом
    const a = ease(t, 1.9, 2.3), b = ease(t, 3.6, 4.1); over(g, T, t * .3, g => {
      if (a < .5) { at(g, 420, 960, () => { key(g, { c: BRASS, n: t > .9 ? 1 : 0 }); }, 0, 1.75); const u = t % .3 / .3; at(g, 390 + u * 40, 740 - u * 50, () => { box(g, -26, -420, 52, 470, lg(g, -26, 0, 26, 0, '#e4eaf2', '#8a94a4'), 6, INK, 7); for (let i = 0; i < 18; i++) line(g, [[-22, -400 + i * 24], [22, -384 + i * 24]], '#5a6474', 4); }, .12); } else {
        at(g, 400, 760, () => key(g, { c: BRASS, n: 1 }), 0, 1.3 * (.7 + a * .3)); g.save(); g.globalAlpha = b; at(g, 400, 1110 + (1 - b) * 200, () => key(g, { c: BRASS, n: 2 }), 0, 1.3); g.restore(); const P = (y, q, k) => { if (k > 0) { const x = 400 + 1.3 * 82 * Math.cos(q), Y = y + 1.3 * 82 * Math.sin(q); glow(g, x, Y, 110, '#ffd060', .9 * k); } }; P(760, -1.75, a * (1 - b * .6)); P(1110, -1.98, b); P(1110, -1.52, b); text(g, '1', 160, 760, 150, '#fff0d0'); g.globalAlpha = b; text(g, '2', 160, 1110, 150, '#ffd23e'); g.globalAlpha = 1; }
    }, { x: 860 });
  },
  stolen(g, { t, T }) { one(g, T, t, landing(0, 9), q => nina(q, { dir: 1, look: [.2, 0], fear: .3, sad: .3, blink: blink(T, 1) }), { s: 1.55, x: 440, y: 880, z: .07, light: { x: 200, y: 240, amb: '#8a84b0', a: .6 } }); fore(g, q => { at(q, 1130, 1230, () => { german(q, { dir: -1 }); q.globalCompositeOperation = 'source-atop'; box(q, -500, -500, 1000, 1700, '#0e0a22f4'); q.globalCompositeOperation = 'source-over'; }, 0, 1.75); }, 8, 1); red(g, .16, 980, 900); },
  turn(g, { t, T }) { lit(g, T, t, 0, ease(t, .5, 2.3)); },
  two(g, { t, T }) { lit(g, T, 2.5 + t, out(t, 0, .25), 1); red(g, .12); },
  face(g, { t, T }) { one(g, T, t, LATE, q => tihon(q, { dir: -1, look: [-.05, .1 - t * .05], fear: 1, sad: .7, sweat: 1, lp: 1 - ease(t, .1, .5) }), { s: 2.6, y: 1030, x: 560, z: .1, light: TENSE }); red(g, .22); },
  open(g, { t, T }) { const k = ease(t, .1, 1); g.save(); push(g, 1.05 + t * .1); field(g, { name: 'w' }); glints(g, T, 14); warm(g, T, { x: 860, y: 300, amb: '#5a5488', a: .5 }); panel(g, k); g.restore(); fore(g, q => at(q, 700, 1330, () => backview(q), 0, 1.5), 3, .75); red(g, .14); },
  nobody(g, { t, T }) { // он один перед стенкой, в окне за спиной стоит шляпа
    g.save(); push(g, 1.16 - t * .05, 540, 900); field(g, { s: .62, name: 'far' }); glints(g, T, 20); warm(g, T, { x: 540, y: 420, amb: '#6a6090', a: .6 }); rim(g, q => at(q, 540, 1240 + breath(T), () => backview(q), 0, 1.15), { rim: '#ffd090' }); g.restore(); red(g, .1 + t * .04);
  },
  nail(g, { t, T }) { // последний кадр без слов: на ключе Нины мыло, рядом пустой гвоздь
    const k = ease(t, 1.3, 2.4); g.save(); push(g, 1.02 + t * .05 + k * .2, lerp(540, 800, k), lerp(900, 640, k)); field(g, { s: 1.9, blur: 7, name: 'near', gap: [2, 5] }); warm(g, T, { x: 860, y: 220, amb: '#7a6a98', a: .7 }); fore(g, q => pair(q, T, { sw: Math.sin(T * 1.7) * .02 }), Math.max(0, k - .5) * 8, 1); if (k > .3) { el(g, 770, 610, 19, 19, '#e8e8f0', 0, INK, 6); glow(g, 770, 610, 260, '#ff5a4a', .55 * k); } g.restore();
  },
  title(g, { t, T }) { box(g, 0, 0, W, H, '#0c0814'); const r = rng(6); for (let i = 0; i < 50; i++) el(g, r() * W, (r() * H + T * 14) % H, 2 + r() * 3, 2 + r() * 3, '#ffd8a044'); const a = out(t, .1, .6), b = out(t, .7, 1.1), c = out(t, 1.2, 1.6); glow(g, 540, 700, 700, '#ffb050', .22 * a); g.globalAlpha = a; at(g, 380, 560, () => key(g, { c: BRASS, n: 2 }), 0, 1.1); text(g, 'ВТОРОЙ КЛЮЧ', 540, 830, 118, '#ffd23e'); g.globalAlpha = b; text(g, 'КТО БЫЛ ЗА СТЕНКОЙ?', 540, 990, 74, '#ffffff'); g.globalAlpha = c; box(g, 160, 1090, 760, 120, '#c8283a', 60); text(g, 'ПРОДОЛЖЕНИЕ СЛЕДУЕТ', 540, 1153, 52, '#fff'); g.globalAlpha = 1; },
};
export function backview(g) { // Тихон со спины
  path(g, 'M-66 200 C-170 250 -290 260 -330 370 C-360 480 -350 760 -350 1200 L350 1200 C350 760 360 480 330 370 C290 260 170 250 66 200 Z', lg(g, -330, 220, 330, 800, ...PLAID), INK, 7); for (let i = -6; i < 7; i++) line(g, [[i * 52, 250 + Math.abs(i) * 12], [i * 56, 1200]], '#1c101855', 14); for (let y = 330; y < 1200; y += 66) line(g, [[-338, y], [338, y]], '#1c101855', 14); for (const s of [-1, 1]) { path(g, `M${s * 150} 262 L${-s * 190} 900`, null, INK, 34); path(g, `M${s * 150} 262 L${-s * 190} 900`, null, '#7a4a30', 21); }
  path(g, 'M-104 60 L-96 236 C-50 270 50 270 96 236 L104 60 Z', lg(g, -100, 60, 100, 240, SKIN.warm.base, SKIN.warm.dark), INK, 6); for (const s of [-1, 1]) path(g, `M${s * 138} -40 C${s * 196} -70 ${s * 200} 50 ${s * 142} 54 Z`, SKIN.warm.mid, INK, 6); path(g, 'M-146 -140 C-160 0 -150 100 -96 160 C-40 184 40 184 96 160 C150 100 160 0 146 -140 Z', lg(g, -150, -100, 150, 160, '#a8a29c', '#6a6464', '#3c3840'), INK, 7); for (let i = -6; i < 7; i++) line(g, [[i * 20, -100], [i * 15, 150]], '#d8d2c866', 4); path(g, 'M-164 -100 C-190 -260 -90 -330 0 -330 C90 -330 190 -260 164 -100 C80 -70 -80 -70 -164 -100 Z', lg(g, -160, -320, 170, -90, '#8a8478', '#5e5a54', '#38353a'), INK, 7); for (let i = -7; i < 8; i++) line(g, [[i * 22, -318 + i * i * 2], [i * 23, -86]], '#1c181e44', 5); path(g, 'M-164 -108 C-80 -78 80 -78 164 -108', null, '#1c181e', 9);
}
function lit(g, T, t, on, k) { // мыло под лупой, лампа едет, тени заполняют засечки
  over(g, T, t * .5, g => { at(g, 560, 1010, () => soap(g, { n: 2, lit: 0 }), -.03, 1.25); const x = 480, y = 830, z = 2.7; glow(g, lerp(1100, 420, k), 640, 420, '#ffe0a0', .5); glass(g, x, y, 350, () => { box(g, 0, 300, W, 1100, '#c98f50'); at(g, x + 160 * z * 1.0 + 46 * z * 0, y + 72 * z + 10 * z, () => soap(g, { n: 2, lit: on }), 0, z); const s = g.createLinearGradient(x - 350, 0, x + 350, 0), q = clamp(1 - k); s.addColorStop(0, `rgba(30,14,20,${.1 + q * .75})`); s.addColorStop(1, `rgba(30,14,20,${q * .5})`); g.fillStyle = s; if (q > 0) g.fillRect(x - 350, y - 350, 700, 700); }); rim(g, q => { line(q, [[x + 260, y + 260], [x + 420, y + 420]], INK, 78); line(q, [[x + 260, y + 260], [x + 420, y + 420]], '#7a4a30', 54); at(q, x + 480, y + 500, () => grip(q, SKIN.warm), .7, 1.35); }); }, { x: lerp(1000, 300, k), y: 240, amb: '#6a5e8c' });
}
