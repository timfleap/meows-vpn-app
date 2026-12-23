// Концовка первой части: Линда не дышит — удар сердца — глаза — «Продолжение следует».
import { W, H, at, cam, clamp, ease, glow, inn, text } from '../../04-zero-gravity/src/kit.js';
import { dark, dust, glitch } from './atmo.js';
import { ecg, pillow } from './hospital.js';
import { face } from './emily.js';
import { scan } from './shots-1.js';
export const BEAT = [3.5, 4.15], OPEN = 4.75, CARD = 6.3;
// Титр «Продолжение следует»: буквы проступают вразнобой, за ними едва видно лицо
export function card(g, t, part, line) {
  g.fillStyle = '#05060a'; g.fillRect(0, 0, W, H); const v = ease(t, .5, 3); g.save(); g.globalAlpha = .1 + .42 * v; at(g, 540, 1130, () => face(g, { t, mouth: .05 + .12 * v, look: [0, -.3 * v] }), Math.sin(t * .8) * .03, 2.5 + v * .35); g.restore(); dark(g, .3); glow(g, 540, 560, 900, '#a01020', .28 + .06 * Math.sin(t * 7)); dust(g, t, 50, '#ffb0b0', .4);
  g.font = '900 102px MB'; g.textBaseline = 'middle'; g.textAlign = 'left'; ['ПРОДОЛЖЕНИЕ', 'СЛЕДУЕТ'].forEach((s, j) => { let x = 540 - g.measureText(s).width / 2; [...s].forEach((c, i) => { const q = .15 + ((i * 7 + j * 5) % 11) * .09, a = clamp((t - q) / .12) * (t < q + .5 && Math.sin(t * 60 + i) > .5 ? .25 : 1); g.save(); g.globalAlpha = a; g.shadowColor = '#ff1a2e'; g.shadowBlur = 36; g.fillStyle = '#fff'; g.fillText(c, x, 430 + j * 130); g.restore(); x += g.measureText(c).width; }); });
  g.save(); g.globalAlpha = ease(t, 1.3, 1.8); text(g, part, 540, 720, 76, '#ff4552'); g.globalAlpha = ease(t, 1.7, 2.2); text(g, line, 540, 815, 50, '#e8d8d8', 'center', '800'); g.restore(); scan(g, t, '#ff5a66'); glitch(g, t, t < .25 ? .7 : Math.sin(t * 3.1) > .97 ? .5 : 0);
}
export default { nosub: 1, shake: () => OPEN, draw(g, { t, d }) {
  if (t < .9) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); return; }
  if (t < CARD) { const o = t > OPEN, z = 1 + (t - .9) * .05 + inn(t, OPEN + .3, CARD) * 1.5; g.save(); cam(g, 540, 700, z, 0, 760); pillow(g, t, { blink: !o, fear: o ? 1 : 0, look: [0, 0], mouth: o ? .35 : 0 }, { red: o && t > CARD - .5 }); g.restore(); dark(g, .42 * (1 - ease(t, 3.3, 3.6)) + .1 + (1 - ease(t, .9, 1.6)) * .5); if (!o) ecg(g, 1330, t, BEAT, t < BEAT[0] ? '#ff5a66' : '#5affb0'); scan(g, t); glitch(g, t, o && t < OPEN + .2 ? .5 : t > CARD - .15 ? .9 : 0); return; }
  card(g, t - CARD, 'ЧАСТЬ 2', '«Чужой голос»');
} };
