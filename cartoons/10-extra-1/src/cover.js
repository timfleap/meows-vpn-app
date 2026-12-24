// Обложка серии 1: одно лицо и три слова. Важное держим в y 300..1600 — сетка профиля срезает верх и низ.
import { W, H, glow, light, text } from '../../04-zero-gravity/src/kit.js';
import { dust, finish } from '../../06-last-call/src/atmo.js';
import { family, rest } from '../../extra/src/family.js';
const big = (g, s, y, size, c) => { g.font = `900 ${size}px MB`; size *= Math.min(1, 960 / g.measureText(s).width); g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${size}px MB`; g.lineJoin = 'round'; g.shadowColor = '#000'; g.shadowBlur = 40; g.strokeStyle = '#07060c'; g.lineWidth = 26; g.strokeText(s, W / 2, y + 6); g.shadowBlur = 0; g.fillStyle = c; g.fillText(s, W / 2, y); g.restore(); };
export default function cover(g) {
  const reset = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }; reset(); g.fillStyle = '#070b14'; g.fillRect(0, 0, W, H); g.save();
  family(g, { t: .4, T: 1.3 }, { at: [750, 962, 3.9, 850], soft: 2, who: ['misha'], food: [], mugs: 0, arms: { misha: rest, kostya: [{ side: 1, to: [72, 330] }] }, st: { misha: { look: [0, 0], noblink: 1, open: 1.04, light: { x: -1, k: 1.15 } }, kostya: { yaw: .3, look: [.8, 0], light: { x: -1, k: 1 } } } }); g.restore(); reset();
  light(g, '#34344e', [{ x: 250, y: 660, r: 720, c: '#f0b67c' }, { x: 470, y: 720, r: 420, c: '#6a5040' }]); glow(g, 60, 420, 520, '#ff9a3c', .35); dust(g, 2, 40, '#ffe2b0', .4); finish(g, 5, .8, .92); reset();
  big(g, 'ЧЕЙ ЭТО', 1262, 170, '#fff'); big(g, 'МАЛЬЧИК?', 1430, 190, '#e8241f'); text(g, 'ЛИШНИЙ · СЕРИЯ 1', 540, 1572, 44, '#ffd9a0', 'center', '800');
}
