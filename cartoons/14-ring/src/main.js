// Режиссура: семь планов, жёсткие склейки, в каждом медленный наезд.
import { g, use, at, draw, rect, oval, line, INK, ease, back, lerp, sin, blinkAt, wash, clamp } from './pen.js';
import { viseme } from './face.js';
import { street, car } from './street.js';
import { room, back as behind, counter } from './shop.js';
import { counterTop } from './ring.js';
import { windshield } from './windshield.js';
import { owner, ownerEyes, sweat } from './owner.js';
import { clientHead, jacket, arm, palm, thumb } from './client.js';
import { zoyaEyes } from './zoya.js';
const CUT = [0, 3, 5, 6.5, 8, 11, 13.5, 14.8, 15]; let W;
const say = (who, t) => viseme(W[who], t);
function push(t, i, cx, cy, amp, fn, from = 1) { const k = (t - CUT[i]) / (CUT[i + 1] - CUT[i]), s = from + amp * k; at(cx, cy, () => at(-cx, -cy, fn), { s }); }
function ask(t) {   // «Сколько дадите?»
  room(t); const br = sin(t * 3) * 4, nod = ease(t, 5.2, 5.5) - ease(t, 5.9, 6.3);
  at(560, 880 + br, () => { jacket(t); at(0, 14 * nod, () => clientHead(t, { m: say('client', t), smile: .75, side: 1, brow: ease(t, 5.6, 5.9), look: [0, .05], blinks: [5.12, 6.32], lid: .28 }), { r: .05 - .07 * nod }); }, { s: 1.22 }); counter(1640);
}
function wife(t) {   // «Жена дала. Вон, в машине сидит.»
  room(t); const up = back(t, 8.08, 8.4) * (1 - ease(t, 9.0, 9.35)), pt = back(t, 9.15, 9.55), jab = pt * 16 * Math.max(0, sin((t - 9.5) * 11)) * (t < 10.5), br = sin(t * 3) * 4;
  at(566, 900 + br, () => { at(0, -46 * up, () => { jacket(t);
    arm(`M352 500L${lerp(420, 400, up)} 860L${lerp(330, 372, up)} ${lerp(1000, 660, up)}`); if (up > .15) palm(lerp(330, 372, up), lerp(980, 600, up), .3, 1);
    const L = pt > .05; arm(`M-352 500L-410 860L${L ? lerp(-380, -350, pt) - jab : lerp(-330, -372, up)} ${L ? lerp(760, 610, pt) : lerp(1000, 660, up)}`); if (L) thumb(lerp(-380, -354, pt) - jab, lerp(700, 545, pt), lerp(0, -.75, pt), 1); else if (up > .15) palm(lerp(-330, -372, up), lerp(980, 600, up), -.3, -1); });
    at(0, 20 * up, () => clientHead(t, { m: say('client', t), smile: .55, side: -1, brow: up * .9 + .3 * ease(t, 9.9, 10.2), look: [-.7 * pt * (1 - ease(t, 10.25, 10.45)), .02], blinks: [8.5, 9.2, 10.35], lid: .27 }), { r: .09 * up - .07 * pt }); }, { s: 1.06 }); counter(1700);
}
function fear(t) {   // «Откуда оно у вас?»
  behind(t); const f = back(t, 6.62, 6.95); at(540, 860, () => owner(t, { m: say('owner', t), fear: f, look: [0, lerp(.5, 0, ease(t, 6.55, 6.75))], blinks: [6.62], tilt: -.02 + .03 * sin(t * 1.4), drop: clamp((t - 6.95) / 1.05), shake: .25 * f }), { s: 1.62 });
}
function strips(t) {
  g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(1080, 0); g.lineTo(1080, 925); g.lineTo(0, 995); g.clip(); g.fillStyle = '#b79aa0'; g.fillRect(0, 0, 1080, 1000); g.fillStyle = '#8f7280'; g.fillRect(760, 0, 340, 1000);
  push(t, 6, 540, 480, .07, () => { at(540, 500, () => { zoyaEyes(t, { blink: blinkAt(t, [14.25]) }); line('M-10 70Q-22 100 -14 130M22 74q8 24 4 50', 7); draw('M-190 -200H190V-128C100 -96 30 -110 -40 -150C-90 -120 -130 -100 -150 -104C-164 -20 -158 60 -152 170H-190Z', '#14131c', 9); draw('M-190 -200H-110C-160 -120 -160 40 -154 170H-178C-186 40 -190 -80 -190 -200Z', '#e9edf2', 7); draw('M150 -140C172 -40 166 80 158 170H200V-200Z', '#14131c', 9); }, { s: 3.3 }); }); g.restore();
  g.save(); g.beginPath(); g.moveTo(0, 995); g.lineTo(1080, 925); g.lineTo(1080, 1920); g.lineTo(0, 1920); g.clip(); g.fillStyle = '#d99a72'; g.fillRect(0, 900, 1080, 1020); g.fillStyle = '#b5714f'; g.fillRect(830, 900, 260, 1020);
  push(t, 6, 540, 1440, .1, () => at(540 + 4 * sin(t * 83), 1460 + 3 * sin(t * 67), () => { for (const y of [-128, -148]) line(`M-60 ${y}Q0 ${y - 22} 60 ${y}`, 6, '#b5714f'); ownerEyes(t, { fear: 1.08, shake: 1.4, look: [.12 * sin(t * 9), 0] }); draw('M-36 40C-58 80 -60 140 -60 200H60C60 140 58 80 36 40', '#d99a72', 9); sweat(-158, -90 + 130 * clamp((t - 13.5) / 1.2), .62); sweat(150, -128 + 60 * clamp((t - 13.7) / 1.2), .45); }, { s: 3.0 })); g.restore();
  line('M-20 996L1100 924', 30);
}
window.seek = t => {
  use(document.getElementById('c').getContext('2d')); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 1920); if (t >= CUT[7]) return;
  const i = CUT.findIndex((c, k) => t >= c && t < CUT[k + 1]);
  [() => push(t, 0, 760, 1000, .12, () => street(t)), () => push(t, 1, 540, 1100, .09, () => counterTop(t)), () => push(t, 2, 560, 860, .06, () => ask(t)), () => push(t, 3, 540, 860, .09, () => fear(t)), () => push(t, 4, 560, 860, .07, () => wife(t)), () => push(t, 5, 520, 850, .16, () => windshield(t)), () => strips(t)][i]();
  const v = g.createRadialGradient(540, 900, 620, 540, 900, 1250); v.addColorStop(0, '#0000'); v.addColorStop(1, '#050a10aa'); g.fillStyle = v; g.fillRect(0, 0, 1080, 1920);
};
Promise.all([fetch('out/words.json').then(r => r.json()), document.fonts.load('900 100px MB', 'ЛОМБАРД')]).then(([w]) => { W = w; window.ready = true; });
