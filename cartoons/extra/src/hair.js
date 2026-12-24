// Причёски силуэтом, как в «Последнем звонке»: тёмная форма, несколько светлых линий, пряди-чёлка. back — до тела, front — после лица.
import { at, el, line, path } from '../../04-zero-gravity/src/kit.js';
import { strands } from '../../06-last-call/src/emily.js';
const shine = (g, c, n, fn, w = 3, a = .6) => { g.save(); g.strokeStyle = c; g.lineWidth = w; g.globalAlpha *= a; g.lineCap = 'round'; for (let i = 0; i < n; i++) { g.beginPath(); fn(i); g.stroke(); } g.restore(); };
export function back(g, c, G, t = 0) {
  const [d, l] = c.hair, a = -G.sy * 18; at(g, a, 0, () => {
    if (c.id === 'lena') { path(g, 'M-112 40 C-146 -90 -96 -176 0 -178 C96 -176 146 -90 112 40 C84 92 -84 92 -112 40 Z', d); path(g, 'M-62 -150 C-92 -208 -40 -246 6 -238 C56 -248 92 -204 58 -150 Z', d); shine(g, l, 4, i => { g.moveTo(-46 + i * 26, -160); g.quadraticCurveTo(-64 + i * 34, -214, -10 + i * 10, -230); }); path(g, 'M-34 -166 C-36 -204 -18 -216 0 -216 C18 -216 36 -204 34 -166 L24 -184 L14 -164 L2 -184 L-12 -164 L-22 -184 Z', '#15101a', '#6a5560', 3); }
    if (c.id === 'sergey') path(g, 'M-116 20 C-140 -120 -90 -172 6 -174 C100 -172 140 -110 114 20 Z', d);
    if (c.id === 'anya') path(g, 'M-110 84 C-146 -80 -92 -170 0 -172 C92 -170 146 -80 110 84 C70 110 -70 110 -110 84 Z', d);
    if (c.id === 'misha') path(g, 'M-116 62 C-146 -90 -92 -172 0 -174 C92 -172 146 -90 116 62 C80 86 -80 86 -116 62 Z', d);
  });
}
export function braid(g, c, x, y, len, s, t) { const [d, l] = c.hair, n = 8, h = len / n; for (let i = 0; i < n; i++) { const k = i / n, w = 20 * (1 - k * .35), X = x + s * 10 * Math.sin(k * 2.4) + Math.sin(t * 1.1 + i * .4) * 2 * k, Y = y + i * h; el(g, X - w * .3, Y, w * .62, h * .8, d, -.5); el(g, X + w * .3, Y + h * .4, w * .62, h * .8, d, .5); line(g, [[X - w * .5, Y - 6], [X + w * .1, Y + h * .4]], l, 3); if (i === n - 1) { path(g, `M${X - 9} ${Y + h * .7} h18 l5 ${h * 1.5} l-14 -8 l-13 8 Z`, d); line(g, [[X - 9, Y + h * .7], [X + 9, Y + h * .7]], '#4a6f9c', 8); } } }
export function front(g, c, G, t = 0) {
  const [d, l] = c.hair, a = -G.sy * 6; at(g, a, 0, () => {
    if (c.id === 'sergey') { path(g, 'M-112 -10 C-126 -130 -70 -176 6 -176 C92 -176 128 -120 110 -10 C104 -62 96 -88 70 -98 C20 -78 -40 -110 -76 -88 C-98 -72 -104 -50 -112 -10 Z', d); strands(g, 7, -60, 50, -102, 52, t, d, 8, 7, 3); shine(g, l, 5, i => { g.moveTo(-70 + i * 30, -104); g.quadraticCurveTo(-80 + i * 34, -150, -20 + i * 14, -168); }); }
    if (c.id === 'lena') { path(g, 'M-114 66 C-146 -90 -90 -178 0 -180 C90 -178 146 -90 114 66 C112 -10 96 -66 40 -100 C10 -80 -70 -80 -98 -30 C-108 0 -110 34 -114 66 Z', d); shine(g, l, 6, i => { g.moveTo(10 + i * 6, -168); g.bezierCurveTo(-60 - i * 6, -148, -112, -80, -114 + i * 5, 36); }); strands(g, 2, -104, -98, 20, 100, t, d, 6, 5, 5); strands(g, 2, 98, 104, 20, 90, t, d, 6, 8, 5); }
    if (c.id === 'anya') { for (const s of [-1, 1]) { path(g, `M${s * -3} -172 C${s * 92} -172 ${s * 146} -80 ${s * 112} 88 C${s * 112} 0 ${s * 92} -72 0 -108 Z`, d); shine(g, l, 5, i => { g.moveTo(s * 4, -166 + i * 11); g.bezierCurveTo(s * (60 + i * -4), -150 + i * 10, s * (112 - i * 3), -90, s * (112 - i * 2), 40); }); } }
    if (c.id === 'kostya') { let D = 'M-108 -14 C-112 -50 -118 -76 -110 -96'; for (let i = 0; i <= 14; i++) { const q = Math.PI * (1 - i / 14), x = Math.cos(q) * 114, y = -80 - Math.sin(q) * 88; D += ` L${x} ${y} L${x + 7 + Math.cos(q) * 10} ${y - 17 * Math.sin(q) - 4}`; } path(g, D + ' C118 -76 112 -50 108 -14 C102 -60 92 -82 66 -96 C30 -108 -30 -108 -66 -96 C-92 -82 -102 -60 -108 -14 Z', d); strands(g, 9, -70, 70, -106, 24, t, d, 7, 3, 1); shine(g, l, 13, i => { const x = -84 + i * 14, y = -118 - Math.sin((x + 90) / 180 * 3.1) * 30; g.moveTo(x, y); g.lineTo(x + 3, y - 18); }, 3.4, .5); }
    if (c.id === 'misha') { path(g, 'M-116 74 C-148 -84 -92 -174 0 -176 C92 -174 148 -84 116 74 C112 20 108 -20 100 -46 L84 -40 L70 -50 L48 -38 L26 -48 L4 -36 L-18 -48 L-40 -38 L-62 -50 L-82 -40 L-100 -46 C-108 -20 -112 20 -116 74 Z', d); strands(g, 9, -86, 86, -84, 48, t, d, 9, 6, 2); shine(g, l, 11, i => { const k = i / 10 - .5; g.moveTo(k * 30, -168); g.bezierCurveTo(k * 130, -150, k * 200, -100, k * 186, -52); }, 4, .55); }
  });
}
export function extras(g, c, { X, sy, ay, dy }) { // круглые очки Ани
  if (c.id !== 'anya') return; const R = 40, k = s => s * sy > 0 ? 1 - ay * .24 : 1; for (const s of [-1, 1]) { const x = X(s * 47); el(g, x, 4 + dy, R * k(s), R, '#cfe6ff12', 0, '#c9c2b4', 5); path(g, `M${x - R * k(s) * .6} ${dy - 12} q6 -14 20 -18`, null, '#ffffffaa', 4); line(g, [[x + s * R * k(s), dy], [s * 106, dy - 4]], '#a9a294', 5); } path(g, `M${X(-47) + R * k(-1)} ${dy} Q${X(0)} ${dy - 12} ${X(47) - R * k(1)} ${dy}`, null, '#c9c2b4', 5);
}
