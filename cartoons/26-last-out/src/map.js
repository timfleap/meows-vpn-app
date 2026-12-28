// Схема фойе сверху: куда бежит толпа и где настоящий выход
import { g, C, cl, out, pop, at, txt } from '../../25-diamonds/src/lib.js';
const wall = (p, col = 'rgba(150,185,255,.85)') => { g.strokeStyle = col; g.lineWidth = 9; g.lineJoin = 'round'; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.stroke(); };
export function map(q, t, o) {   // o.wrong / o.right: 0..1 — сколько людей пошло туда; o.key: дверь зелёная
  at(540, 660, .92 + .08 * pop(q / .3), () => {
    g.translate(-540, -660); g.save(); g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 60; g.fillStyle = 'rgba(9,16,40,.95)'; g.beginPath(); g.roundRect(60, 250, 960, 800, 44); g.fill(); g.restore();
    g.strokeStyle = 'rgba(120,160,255,.13)'; g.lineWidth = 2; for (let i = 1; i < 16; i++) { g.beginPath(); g.moveTo(60 + i * 60, 260); g.lineTo(60 + i * 60, 1040); g.stroke(); if (i < 13) { g.beginPath(); g.moveTo(70, 250 + i * 60); g.lineTo(1010, 250 + i * 60); g.stroke(); } }
    wall([[250, 620], [120, 620], [120, 980], [640, 980], [640, 860]]); wall([[640, 740], [640, 620], [390, 620], [390, 330], [250, 330], [250, 620]]); wall([[640, 740], [960, 740], [960, 980], [780, 980]], 'rgba(63,224,122,.6)'); wall([[640, 860], [760, 860]], 'rgba(63,224,122,.6)');
    txt('ФОЙЕ', 370, 930, 48, '#9fb4e6'); const bad = cl(o.dead ?? 0); if (bad) { g.fillStyle = `rgba(255,59,63,${.3 * bad * (.7 + .3 * Math.sin(t * 9))})`; g.fillRect(255, 335, 130, 280); }
    txt('ТУАЛЕТЫ', 570, 372, 46, bad ? C.r : '#9fb4e6'); if (bad) txt('ТУПИК', 570, 450, 70, C.r, { glow: '#ff2020' });
    txt('ЭКСПО', 862, 928, 46, C.g, o.right || o.key ? { glow: '#1ea653' } : {}); const d = o.key ? C.g : C.r; g.save(); g.strokeStyle = d; g.shadowColor = d; g.shadowBlur = 30; g.lineWidth = 16; g.beginPath(); g.moveTo(640, 746); g.lineTo(640 + 90 * cl(o.key || 0), 746 + 108 - 60 * cl(o.key || 0)); g.stroke(); g.restore(); txt('ДВЕРЬ', 760, 690, 42, d);
    for (let i = 0; i < 46; i++) {   // люди-точки
      const r = k => k - Math.floor(k), u = r(i * .7549), v = r(i * .5698), x0 = 160 + 430 * u, y0 = 670 + 200 * v, dl = r(i * .77) * .45; let x = x0 + 5 * Math.sin(t * 6 + i), y = y0 + 5 * Math.cos(t * 7 + i);
      const go = (k, a, b) => { k = cl((k - dl) / .55); const s = cl(k * 2), e = cl(k * 2 - 1); x = x + (a[0] - x) * s; y = y + (a[1] - y) * s; x += (b[0] - a[0]) * e; y += (b[1] - a[1]) * e; };
      if (o.wrong) go(o.wrong, [320 + 45 * (u - .5) * 2, 640], [320 + 48 * (v - .5) * 2, 360 + 220 * u]); if (o.right) go(o.right, [650, 800 + 30 * (u - .5)], [800 + 130 * u, 770 + 90 * v]);
      g.fillStyle = o.right ? C.g : o.wrong > .5 ? '#ff8a6b' : '#dfe8ff'; g.shadowColor = g.fillStyle; g.shadowBlur = 14; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.shadowBlur = 0;
    }
  });
}
export function card(x, y, s, col, t, rot = -.08) {   // служебная карточка
  at(x, y, s, () => { g.save(); g.shadowColor = col; g.shadowBlur = 70; g.fillStyle = '#f3f6ff'; g.beginPath(); g.roundRect(-230, -145, 460, 290, 30); g.fill(); g.restore(); g.fillStyle = '#1c2a55'; g.fillRect(-230, -92, 460, 52); txt('СЛУЖЕБНАЯ', -196, 6, 50, '#1c2a55', { al: 'left', sh: 0 }); g.fillStyle = '#c9a23a'; g.beginPath(); g.roundRect(110, 40, 84, 64, 12); g.fill(); g.strokeStyle = 'rgba(28,42,85,.35)'; g.lineWidth = 8; for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(-196, 66 + i * 30); g.lineTo(-20 + 40 * i, 66 + i * 30); g.stroke(); } }, 1, rot + .025 * Math.sin(t * 2));
}
export function chevrons(x, y, t, col, rot = 0) { at(x, y, 1, () => { for (let i = 0; i < 3; i++) { const k = (t * 1.5 + i / 3) % 1; g.save(); g.globalAlpha = Math.sin(Math.PI * k); g.strokeStyle = col; g.lineWidth = 20; g.lineCap = g.lineJoin = 'round'; g.shadowColor = col; g.shadowBlur = 28; g.beginPath(); g.moveTo(-60 + 150 * k - 30, -62); g.lineTo(150 * k - 40, 0); g.lineTo(-60 + 150 * k - 30, 62); g.stroke(); g.restore(); } }, 1, rot); }
