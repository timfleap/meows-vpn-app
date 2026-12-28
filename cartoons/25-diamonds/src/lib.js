// Детали инфографики: текст, кольца, кружки-узлы, связи, бирки, панели
export const cv = document.getElementById('c'), g = cv.getContext('2d'), W = 1080, H = 1920, IMG = {};
export const C = { y: '#ffc928', r: '#ff3b3f', g: '#3fe07a', b: '#58c7ff', w: '#fff', dark: '#0b1226' };
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), out = x => 1 - (1 - cl(x)) ** 3;
export const pop = x => { x = cl(x); return x === 0 ? 0 : 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2; };   // появление с лёгким перелётом
export const at = (x, y, s, f, a = 1, rot = 0) => { if (s <= 0 || a <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.globalAlpha *= a; f(); g.restore(); };
export function txt(s, x, y, size, col = C.w, o = {}) {
  g.save(); g.font = `${o.w || 900} ${size}px M`; g.textAlign = o.al || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.shadowColor = o.glow || 'rgba(0,0,0,.75)'; g.shadowBlur = o.glow ? 34 : 18; g.shadowOffsetY = o.glow ? 0 : 5; g.fillStyle = col; g.fillText(s, x, y);
  if (o.glow) g.fillText(s, x, y); g.restore();
}
export function ring(x, y, r, k, col, w = 22) {   // шкала-кольцо из делений, заполнена на k
  g.save(); g.fillStyle = 'rgba(9,14,32,.82)'; g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 50; g.beginPath(); g.arc(x, y, r + w, 0, 7); g.fill(); g.shadowBlur = 0; g.lineWidth = w;
  const n = 24, st = Math.PI * 2 / n; for (let i = 0; i < n; i++) { const on = (i + .5) / n < k; g.strokeStyle = on ? col : 'rgba(255,255,255,.12)'; g.shadowColor = col; g.shadowBlur = on ? 26 : 0; g.beginPath(); g.arc(x, y, r - w / 2, -Math.PI / 2 + i * st + .03, -Math.PI / 2 + (i + 1) * st - .03); g.stroke(); }
  g.restore();
}
export function node(im, x, y, r, col, s = 1, o = {}) {   // кружок с картинкой; o: какая часть картинки
  at(x, y, s, () => {
    g.save(); g.shadowColor = col; g.shadowBlur = 46; g.fillStyle = C.dark; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore();
    g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip(); const q = IMG[im], z = 2 * r / (q.width * (o.z || .8)); g.drawImage(q, -q.width * z * (o.x ?? .5), -q.height * z * (o.y ?? .45), q.width * z, q.height * z); g.restore();
    g.strokeStyle = col; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke();
  });
}
export function link(p, k, col) {   // ломаная связь, проведена на k, с бегущей искрой
  if (k <= 0) return; const L = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])), S = L.reduce((a, b) => a + b); let d = S * cl(k), x, y;
  g.save(); g.strokeStyle = col; g.lineWidth = 9; g.lineJoin = g.lineCap = 'round'; g.shadowColor = col; g.shadowBlur = 26; g.beginPath(); g.moveTo(...p[0]);
  for (let i = 0; i < L.length && d > 0; i++) { const q = Math.min(1, d / L[i]); x = p[i][0] + (p[i + 1][0] - p[i][0]) * q; y = p[i][1] + (p[i + 1][1] - p[i][1]) * q; g.lineTo(x, y); d -= L[i]; }
  g.stroke(); if (k < 1) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); } g.restore();
}
export function tag(s, x, y, size, k, col = C.r) {   // тёмная бирка с цветной меткой
  at(x, y, pop(k), () => { g.font = `900 ${size}px M`; const w = g.measureText(s).width + size * 1.9, h = size * 1.75; g.save(); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 30; g.fillStyle = 'rgba(9,14,32,.93)'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 12); g.fill(); g.restore(); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 3; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 12); g.stroke(); g.fillStyle = col; g.fillRect(-w / 2 + size * .5, -size * .3, size * .5, size * .6); txt(s, size * .42, 3, size); });
}
export function dim(a, col = '6,10,26') { g.fillStyle = `rgba(${col},${a})`; g.fillRect(0, 0, W, H); }
