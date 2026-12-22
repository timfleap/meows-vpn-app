// Сборка кадра: 3D -> смаз/размытие -> надписи. window.seek(t) рисует любой момент.
import { THREE, clamp, ease } from './kit.js';
import timing from '../out/timing.js';
import * as hud from './hud.js';
await Promise.all(['900 40px MB', '800 40px MB', '40px PM'].flatMap(f => [document.fonts.load(f, 'Привет'), document.fonts.load(f, 'Hi 09')]));
const { build } = await import('./shots.js');
const GW = 810, GH = 1440, gl = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); gl.setSize(GW, GH, false); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.15;
const cam = new THREE.PerspectiveCamera(50, 9 / 16, .02, 900), out = document.getElementById('c'), g = out.getContext('2d'), film = build();
const list = timing.shots.flatMap(s => s.id === 'tick' ? [s, { id: 'boom', start: s.start + 1.95 }] : [s]).map((s, i, a) => ({ ...s, end: a[i + 1]?.start ?? timing.total }));
const proj = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam); return { x: (v.x + 1) * 540, y: (1 - v.y) * 960, z: v.z }; };
window.total = timing.total;
window.seek = T => {
  const i = list.findLastIndex(s => T >= s.start - 1e-6), s = list[i], t = T - s.start, k = clamp(t / (s.end - s.start)), frame = Math.round(T * 30); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'none'; g.globalAlpha = 1;
  if (s.id === 'title') return hud.title(g, t);
  const d = film.shots[s.id], w = film.W[d.w]; film.reset(); d.act(t, k, T);
  const c = d.cam(t, k), sw = .006 * (d.w === 'office' || d.w === 'museum' ? .25 : 1); cam.fov = c.f; cam.position.set(...c.p); cam.lookAt(...c.l); cam.rotation.z += Math.sin(T * 1.1) * sw; cam.rotation.x += Math.sin(T * 1.7) * sw * .6; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); w.tick(T + 20, cam); gl.render(w, cam);
  const nx = list[i + 1], a = d.whip ? clamp(1 - t / .2) : 0, b = nx && film.shots[nx.id]?.whip ? clamp(1 - (s.end - T) / .13) : 0, m = Math.max(a * a, b * b), dir = (frameDir(a > b ? s.id : nx?.id)), sgn = a > b ? -1 : 1;
  if (d.blur) g.filter = `blur(${d.blur}px)`;
  if (m > .01) { const n = 14, L = 620 * m; for (let j = 0; j < n; j++) { const o = sgn * m * 260 + (j / (n - 1) - .5) * L; g.globalAlpha = 1 / (j + 1); const X = dir ? o : 0, Y = dir ? 0 : o; g.drawImage(gl.domElement, X, Y, 1080, 1920); g.drawImage(gl.domElement, X - Math.sign(X || 1) * (dir ? 1080 : 0), Y - Math.sign(Y || 1) * (dir ? 0 : 1920), 1080, 1920); } g.globalAlpha = 1; } else g.drawImage(gl.domElement, 0, 0, 1080, 1920);
  g.filter = 'none'; if (d.dim) { g.fillStyle = `rgba(8,8,14,${d.dim * ease(t, 0, .3)})`; g.fillRect(0, 0, 1080, 1920); }
  if (d.route) path(d.route(t)); hud.grade(g, frame, { white: d.flash?.(t) || 0, fade: Math.max(d.fade ? d.fade(t) : 0, d.fade2 ? d.fade2(t, k) : 0) });
  for (const [x, y, z, text, col, lt] of d.labels?.(t, k) || []) hud.label(g, proj(x, y, z), text, col, lt); if (d.big) hud.big(g, d.big(t));
  if (d.gram) hud.telegram(g, timing.lines.filter(l => l.start >= s.start && l.start < s.end), T, t);
  const line = timing.lines.findLast(l => T >= l.start - .1 && T < l.hold); if (line && !d.gram) hud.subtitle(g, line, T);
};
const frameDir = id => ['map', 'crowd', 'train', 'stop', 'back'].includes(id);
function path(t) { const pts = []; const e = clamp(t / 1.6); for (let j = 0; j <= 40; j++) pts.push(proj(-120 + 126 * e * j / 40, .4, 15)); const red = t > .95; g.save(); g.lineCap = g.lineJoin = 'round'; g.shadowColor = red ? '#ff3b3b' : '#ffcf3f'; g.shadowBlur = 24; g.strokeStyle = red ? '#ff3b3b' : '#ffcf3f'; g.lineWidth = 11; g.beginPath(); pts.forEach((p, j) => g[j ? 'lineTo' : 'moveTo'](p.x, p.y)); g.stroke(); const q = pts.at(-1), p = pts.at(-4), a = Math.atan2(q.y - p.y, q.x - p.x); g.translate(q.x, q.y); g.rotate(a); g.fillStyle = g.strokeStyle; g.beginPath(); g.moveTo(30, 0); g.lineTo(-10, -21); g.lineTo(-10, 21); g.fill(); g.restore(); }
seek(0); window.ready = true;
