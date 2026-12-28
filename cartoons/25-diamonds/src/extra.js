// Рисованные детали: спираль ДНК, пульт сигнализации, падающие бриллианты, луч датчика
import { g, W, H, C, cl, pop, at, txt } from './lib.js';
export function dna(t, k, a) {
  if (k <= 0) return; g.save(); g.globalAlpha = a; const n = 26, h = 720; g.lineCap = 'round';
  for (let i = 0; i < n * k; i++) {
    const y = 270 + i / (n - 1) * h, p = i * .42 + t * 2.4, x = Math.sin(p) * 200, z = Math.cos(p), col = i % 4 === 1 ? C.r : C.b;
    g.globalAlpha = a * (.35 + .3 * Math.abs(z)); g.strokeStyle = col; g.lineWidth = 9; g.beginPath(); g.moveTo(540 - x, y); g.lineTo(540 + x, y); g.stroke();
    for (const [s, c] of [[1, C.b], [-1, '#bfe9ff']]) { const f = .65 + .35 * z * s; g.globalAlpha = a * f; g.fillStyle = c; g.shadowColor = C.b; g.shadowBlur = 28; g.beginPath(); g.arc(540 + x * s, y, 21 * f, 0, 7); g.fill(); g.shadowBlur = 0; }
  }
  g.restore();
}
export function panel(q, t, zero) {   // пульт: линия датчика ровная, тревог ноль
  at(540, 690 + 500 * (1 - pop(q / .3)), 1, () => {
    g.save(); g.shadowColor = 'rgba(0,0,0,.9)'; g.shadowBlur = 70; g.fillStyle = '#0c1430'; g.beginPath(); g.roundRect(-370, -400, 740, 800, 60); g.fill(); g.restore(); g.strokeStyle = 'rgba(190,205,240,.65)'; g.lineWidth = 9; g.beginPath(); g.roundRect(-370, -400, 740, 800, 60); g.stroke();
    txt('СИГНАЛИЗАЦИЯ', 0, -310, 56); g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.roundRect(-310, -240, 620, 240, 26); g.fill();
    g.save(); g.beginPath(); g.rect(-310, -240, 620, 240); g.clip(); g.strokeStyle = C.g; g.shadowColor = C.g; g.shadowBlur = 22; g.lineWidth = 7; g.beginPath(); for (let x = -310; x <= 310; x += 5) g.lineTo(x, -120 + 5 * Math.sin(x * .05 + t * 9)); g.stroke(); const s = -310 + ((t * 520) % 620); g.fillStyle = '#fff'; g.beginPath(); g.arc(s, -120, 11, 0, 7); g.fill(); g.restore();
    txt('ТРЕВОГ', -300, 110, 62, '#aeb8d0', { al: 'left' }); const k = pop(zero); if (k > 0) at(220, 108, k, () => txt('0', 0, 0, 170, C.r, { glow: '#ff2020' }));
    g.fillStyle = C.g; g.beginPath(); g.arc(-280, 290, 19, 0, 7); g.fill(); txt('ВСЁ СПОКОЙНО', -240, 293, 48, C.g, { al: 'left' });
  });
}
export function drop(t, n, a = 1) {   // бриллианты летят вниз, вращаясь
  if (a <= 0) return; for (let i = 0; i < n; i++) {
    const r = (k => k - Math.floor(k)), u = r(i * .618), v = r(i * .377), z = .4 + .8 * r(i * .73), y = ((v + t * (.16 + .22 * z)) % 1.1) * H - 60, x = u * W + 20 * Math.sin(t * 2 + i), s = 30 * z, f = Math.cos(t * (2 + v * 2) + i);
    g.save(); g.translate(x, y); g.rotate(Math.sin(t + i) * .5); g.scale(Math.max(.25, Math.abs(f)), 1); g.globalAlpha = a * (.4 + .5 * z) * .85; g.shadowColor = '#bfe8ff'; g.shadowBlur = 24; g.fillStyle = f > 0 ? '#e9f8ff' : '#9fd4f5';
    g.beginPath(); g.moveTo(-s, -s * .25); g.lineTo(-s * .55, -s * .7); g.lineTo(s * .55, -s * .7); g.lineTo(s, -s * .25); g.lineTo(0, s); g.closePath(); g.fill(); g.shadowBlur = 0; g.strokeStyle = 'rgba(40,90,140,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-s, -s * .25); g.lineTo(s, -s * .25); g.moveTo(-s * .4, -s * .25); g.lineTo(0, s); g.lineTo(s * .4, -s * .25); g.stroke(); g.restore();
  }
}
export function scan(q) {   // луч датчика ходит по двери
  const y = 960 + 420 * Math.sin(q * 2.6), l = g.createLinearGradient(0, y - 90, 0, y + 6); l.addColorStop(0, 'rgba(255,50,60,0)'); l.addColorStop(1, 'rgba(255,50,60,.4)'); g.fillStyle = l; g.fillRect(0, y - 90, W, 96); g.fillStyle = 'rgba(255,120,120,.9)'; g.fillRect(0, y + 4, W, 4);
}
