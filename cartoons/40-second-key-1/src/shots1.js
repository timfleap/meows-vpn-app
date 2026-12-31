// Крючок и знакомство: мыло, отпечаток, незнакомец, дочь; будка у вокзала; что ключник читает по ключам.
import { H, NIGHT, TENSE, W, arm, at, blink, box, breath, clamp, ease, el, fore, glow, jolt, lerp, lg, limb, line, one, out, path, push, red, rim, rng, scene, text, warm } from './kit.js';
import { COLD, GLOVE, INK, PLAID, COAT, SKIN, german, nina, tihon } from './people.js';
import { BRASS, STEEL, fist, grip, key, pinch, soap } from './keys.js';
import { bench, inside, keysFore, kiosk, lampShade, machine, table } from './booth.js';
import { landing } from './past.js';
export const IN = inside(9), LATE = inside(12, 1);
export const over = (g, T, t, fn, { z = .05, x = 850, y = 260, amb = '#8a7898', a = .7, cx = 540, cy = 900 } = {}) => { g.save(); push(g, 1.03 + t * z, cx, cy); table(g, T); warm(g, T, { x, y, amb, a }); fn(g); g.restore(); };
export const plate = (g, s, t, y = 300, w = 620) => { const k = out(t, 0, .3); if (k <= 0) return; at(g, 540, y, () => { box(g, -w / 2, -66, w, 132, '#14101cd9', 16, '#ffd23e', 6); text(g, s, 0, 5, 84, '#ffd23e'); }, 0, 1.25 - .25 * k, 1.25 - .25 * k); };
const face3 = [{ kind: 'messy', tone: 'red', stubble: 1, tired: 1, sad: .5 }, { kind: 'slick', tone: 'black', smile: .5 }, { kind: 'bob', tone: 'black', fem: 1, fear: .8 }];
export default {
  soap(g, { t, T }) { // чёрная перчатка кладёт мыло на прилавок
    const k = clamp(t / .3), y = lerp(-700, 0, k * k); over(g, T, t, g => { g.translate(jolt(t - .3, 26), 0); at(g, 540, 940 + y, () => soap(g), -.06, 1.12); const u = out(t, .55, 1.3); rim(g, q => { const x = lerp(760, 1500, u), Y = 860 + y - u * 260; arm(q, [1500, Y - 700], [1330, Y - 330], [x + 120, Y - 60], 190, COAT); at(q, x, Y, () => grip(q, GLOVE), -.5, 1.55); }, { rim: '#ff9a7a' }); }, { x: 180, amb: '#6a5a8c' }); red(g, .16, 900, 300);
  },
  print(g, { t, T }) { over(g, T, t, g => { at(g, 500, 950, () => soap(g), -.06, 1.75); glow(g, lerp(100, 1000, ease(t, 0, 2.2)), 900, 420, '#ffd890', .5); }, { z: .07, x: 180, amb: '#6a5a8c' }); },
  ger0(g, { t, T }) { one(g, T, t, LATE, q => german(q, { dir: -1, look: [-.05, .1], smile: .55, blink: false }), { s: 2.05, y: 1010, z: .08, light: { ...TENSE, x: 220 }, rm: { rim: '#ff8a6a' } }); red(g, .28, 980, 600); },
  nina0(g, { t, T }) { one(g, T, t, landing(0, 7), q => nina(q, { dir: 1, look: [.15, .1], smile: .35, blink: blink(T, 1) }), { s: 1.8, y: 930, x: 520, z: .05, light: { x: 860, y: 220, amb: '#c0a8b4' } }); },
  eyes(g, { t, T }) { one(g, T, t, LATE, q => tihon(q, { dir: -1, look: [-.1, .1], fear: .85, sad: .5 }), { s: 3.2, y: 1000, x: 600, z: .14, light: { ...TENSE, x: 200 } }); red(g, .2); },
  out(g, { t, T }) { g.save(); push(g, 1.02 + t * .1, 480, 1120); kiosk(g, T, { who: q => at(q, -100, 40, () => { q.save(); q.beginPath(); q.rect(-166, -226, 322, 274); q.clip(); at(q, 0, -20, () => tihon(q, { dir: -1 }), 0, .42); q.restore(); }) }); g.restore(); plate(g, 'МАЙ 1994', t - .25, 330); },
  work(g, { t, T }) { scene(g, T, t, IN, q => { at(q, 430, 720, () => tihon(q, { dir: 1, look: [.3, .7], lp: 1 }), .04, 1.25); }, { post: q => { bench(q, 1330); at(q, 640, 1190, () => machine(q, T), 0, 1.05); } }); },
  cramp(g, { t, T, m }) { // полбудки занимает он сам: стены жмут с двух сторон
    scene(g, T, t, IN, q => at(q, 540, 860 + breath(T), () => tihon(q, { dir: t > 2.4 ? 1 : -1, look: [t > 2.4 ? .4 : -.4, 0], smile: ease(t, 2.4, 3) * .5, blink: blink(T) }), 0, 1.72), { z: -.03, z0: 1.12, post: q => { for (const s of [-1, 1]) { const x = 540 + s * lerp(640, 545, out(t, 2.2, 3)); box(q, s < 0 ? x - 400 : x, -200, 400, H + 400, lg(q, x - 60, 0, x + 60, 0, '#7a8a68', '#3c4c44'), 0, INK, 10); for (let i = 1; i < 4; i++) line(q, [[x + s * i * 96, -200], [x + s * i * 96, H + 200]], '#141c1c88', 7); } lampShade(q, 540, -40); } });
  },
  drop(g, { t, T }) { // ключи один за другим падают на прилавок
    const P = [[300, 640, .4, BRASS, .2], [700, 760, -.5, STEEL, .5], [330, 1010, -.2, STEEL, .8], [690, 1120, .7, BRASS, 1.05], [420, 860, 1.5, BRASS, 1.3]]; over(g, T, t, g => { P.forEach(([x, y, r, c, q], i) => { const k = clamp((t - q + .2) / .2); if (k > 0) at(g, x, y - (1 - k * k) * 1100, () => key(g, { h: [.2 + i * .15, .7, .3, .9 - i * .12, .5], c, tag: i % 2 }), r + (1 - k) * 2, .92); }); }, { z: .03 });
  },
  bent(g, o) { client(g, o, 0, q => key(q, { bend: .62, c: STEEL }), -.1); },
  ring(g, o) { client(g, o, 1, q => { el(q, -120, 10, 92, 92, null, 0, INK, 26); el(q, -120, 10, 92, 92, null, 0, '#8a5a3a', 13); for (let i = 0; i < 9; i++) el(q, -120 + Math.cos(i) * 92, 10 + Math.sin(i) * 92, 6, 4, '#5a3a2a'); key(q, { c: ['#fff6c0', '#ffd050', '#c08020'] }); glow(q, 160, -10, 160, '#fff0b0', .5 + .4 * Math.sin(o.T * 5)); }, -.05); },
  three(g, o) { client(g, o, 2, q => { for (const [r, k] of [[.42, 2], [.16, 1], [-.12, 0]]) at(q, -40, 0, () => at(q, 40, 0, () => key(q, { h: [.5, .3 + k * .2, .8, .2, .6 - k * .15], c: [BRASS, STEEL, BRASS][k] })), r); }, 0); },
  glance(g, { t, T }) { const k = ease(t, .25, .6); one(g, T, t, IN, q => tihon(q, { dir: -1, look: [-.3, .3], lp: k, smile: .2 }), { s: 2.5, y: 1000, x: 560, z: .07 }); at(g, 210, 1180 + breath(T, 2), () => pinch(g, SKIN.warm, () => at(g, 0, 0, () => key(g), -.3, -.8, .8)), -.2, 1.05); if (k > .9) glow(g, 500, 900, 240, '#c0f0ff', .35); },
  mill(g, { t, T }) { // режет по памяти, глаза закрыты
    scene(g, T, t, IN, q => at(q, 470, 690 + jolt((t * 3) % 1, 5, .8), () => tihon(q, { dir: 1, blink: t > .9, look: [.3, .6], smile: .35 }), .03, 1.4), { z: .05, post: q => { bench(q, 1330); at(q, 560, 1230, () => machine(q, T), 0, 1.25); } }); keysFore(g, T);
  },
};
import { TONE, head } from '../../warm/src/head.js';
import { sweater, CLOTH } from '../../warm/src/wear.js';
function client(g, { t, T }, i, fn, r) { // рука с ключом в резкости, хозяин ключа за ней мягко
  const f = face3[i], bg = IN; g.save(); push(g, 1.03 + t * .05); bg(g, T); warm(g, T, NIGHT); fore(g, g => at(g, 620, 700 + breath(T, i), () => { sweater(g, [CLOTH.olive, CLOTH.black, CLOTH.wine][i]); head(g, { ...f, tone: TONE[f.tone], dir: -1, look: [-.2, .4], blink: blink(T, i) }); }, i ? 0 : Math.sin(T * 1.5) * .05, 1.25), 5, 1); const k = out(t, 0, .35);
  rim(g, q => at(q, 640, lerp(1900, 1130, k), () => { at(q, 0, 0, () => pinch(q, SKIN.warm, () => at(q, 0, 0, () => at(q, -20, 0, () => fn(q), 0, -1.12, 1.12), r + .12)), 0, 1.25); }, -.06)); g.restore();
}
