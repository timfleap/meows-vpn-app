// Лица тушью: глаз, рот, голова анфас и в профиль. Начало координат — переносица, полуширина головы ~165.
import { C, at, feather, lerp, mir, ring, shape, stroke } from './pen.js';
// Свет: lit — освещённая кожа, shade — тень, line — контур, white — белок глаза, lip — губы
export const LIGHT = {
  cold: { lit: '#dfe0d2', shade: '#5f7f98', deep: '#2b4460', white: '#fbf6e8', lip: '#a8484c', man: '#8a6f6b' },
  red: { lit: '#e8392f', shade: '#5a1226', deep: '#2b0a16', white: '#ffd9c2', lip: '#7a1220', man: '#a3241f' },
  warm: { lit: '#f3cf8e', shade: '#a45a3a', deep: '#4b1f36', white: '#fff3d6', lip: '#93382f', man: '#b0693f' },
  dead: { lit: '#dfe6dc', shade: '#7d98a0', deep: '#2f4557', white: '#fffdf0', lip: '#43202e', man: '#43202e' },
};
export function eye(g, x, y, s, { open = 1, look = [0, 0], iris = '#3f7d86', L = LIGHT.cold, dark = false, brow = 0, frown = 0, lash = false, wide = 0, pupil = 8, hair = C.ink } = {}) {
  at(g, x, y, () => {
    const h = 25 * open + wide * 13, T = [[-46, 9, 1], [-18, -h], [16, -h * 1.02], [50, -5, 1]], P = [...T, [20, h * .66], [-16, h * .72]];
    shape(g, [[-54, 6], [-34, -46 - wide * 8], [10, -56 - wide * 8], [60, -34], [64, 4], [10, -20]], L.shade, { w: 0, s: 2 });
    if (open < .12) { stroke(g, [[-46, 6], [0, 16], [50, 2]], 12, C.ink, { taper: [.2, .2] }); } else {
      shape(g, P, dark ? L.lit : L.white, { w: 0, s: 3, step: 5, inside: () => { const X = 2 + look[0] * 20 * s, Y = -2 + look[1] * 12; shape(g, ring(X, Y, 21, 21, 8), iris, { w: 5, s: 4 }); shape(g, ring(X, Y, pupil, pupil, 6), C.ink, { w: 0 }); shape(g, ring(X - 8 * s, Y - 9, 5.5, 5.5, 6), '#fff', { w: 0 }); shape(g, [[-60, -60, 1], [70, -60, 1], [60, -h + 12], [0, -h + 9], [-50, 4]], L.deep, { w: 0 }); } });
      stroke(g, [[-50, 13], ...T.slice(1, 3), [54, -8]], 14, C.ink, { taper: [.35, .12], step: 5 }); if (lash) stroke(g, [[40, -10], [58, -16], [72, -28]], 9, C.ink, { taper: [.05, .7], step: 5 }); stroke(g, [[-30, h * .72 + 6], [8, h * .8 + 7], [46, h * .3]], 5, C.ink, { taper: [.5, .4], step: 6 });
    }
    stroke(g, [[-50, -52 - brow * 20 + frown * 26], [-6, -78 - brow * 16 + frown * 8], [64, -58 - brow * 4 - frown * 10]], lash ? 17 : 26, hair, { taper: [.12, .6], step: 6 });
  }, 0, s, 1);
}
export function mouth(g, y, { j = 0, L = LIGHT.cold, w = 44, sad = 0, man = 0 } = {}) { // j — раскрытие 0..1; man — губы тоньше и без цвета
  const c = man ? L.man : L.lip, u = man ? 9 : 17, v = man ? 9 : 19, o = 6 + j * 46, d = sad * 10; shape(g, [[-w, y + d, 1], [-16, y - 5], [16, y - 5], [w, y + d, 1], [24, y + o], [-24, y + o]], '#1b070d', { w: 0, step: 5, inside: () => { if (j > .15) { shape(g, [[-30, y - 12, 1], [30, y - 12, 1], [26, y + 9], [-26, y + 9]], C.bone, { w: 0 }); shape(g, ring(0, y + o + 8, 24, 16, 8), '#8f2a34', { w: 0 }); } } });
  shape(g, [[-w - 2, y + d, 1], [-18, y - u], [0, y - u * .65], [18, y - u], [w + 2, y + d, 1], [0, y - 1]], c, { w: 4, step: 5 }); shape(g, [[-w + 10, y + o - 2 + d * .5], [0, y + o + 3], [w - 10, y + o - 2 + d * .5], [18, y + o + v], [-18, y + o + v]], c, { w: 3, step: 5 }); stroke(g, [[-20, y + o + 32], [4, y + o + 36], [24, y + o + 30]], 5, L.deep, { step: 6 });
}
// Голова анфас: контур, тень по костям черепа с пером по краю. side — теневая сторона
export function skull(g, { L = LIGHT.cold, side = 1, j = 0, man = 0, inside } = {}) {
  const q = j * 34, F = mir([[0, -266], [98, -254], [160, -176], [172, -64], [lerp(160, 166, man), 40], [lerp(146, 158, man), 104, 1], [lerp(90, 112, man), 204 + q], [lerp(38, 62, man), 250 + q, 1], [0, 256 + q]]);
  shape(g, F, L.lit, { w: 11, s: 5, inside: () => {
    inside?.(); at(g, 0, 0, () => { const E = [[88, -320, 1], [96, -190], [122, -116, 1], [66, -78], [30, -44, 1], [30, 40], [44, 100, 1], [76, 66], [118, 34, 1], [88, 132], [46, 186, 1], [34, 330, 1]]; shape(g, [...E, [320, 330, 1], [320, -320, 1]], L.shade, { w: 0, s: 6 }); feather(g, [[118, 34], [88, 132], [46, 186]], 2.75, 30, 9, L.shade, 3); feather(g, [[88, -300], [96, -190], [122, -116]], 3.3, 26, 10, L.shade, 4); shape(g, [[320, -320, 1], [150, -300, 1], [150, -120], [164, 0], [128, 120], [90, 330, 1], [320, 330, 1]], L.deep, { w: 0, s: 7 }); feather(g, [[150, -260], [150, -120], [164, 0], [128, 120], [96, 240]], 3.2, 34, 9, L.deep, 5); shape(g, [[-150, 236 + q, 1], [-40, 212 + q], [40, 212 + q], [150, 236 + q, 1], [150, 330, 1], [-150, 330, 1]], L.shade, { w: 0, s: 8 }); }, 0, side, 1);
  } });
}
export function nose(g, side, L) { shape(g, [[side * 8, 92], [side * 40, 84], [side * 26, 108], [side * -4, 114], [side * -20, 104]], L.deep, { w: 0, s: 9, step: 5 }); stroke(g, [[side * 26, -30], [side * 24, 20], [side * 38, 70], [side * 34, 92]], 8, C.ink, { s: 10, taper: [.7, .1] }); stroke(g, [[-side * 20, 88], [-side * 26, 100], [-side * 12, 106]], 6, C.ink, { step: 4 }); }
