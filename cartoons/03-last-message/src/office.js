// Телеграфная: стол, ключ, лампа, часы, окно с горящим кораблём.
import { THREE, M, mat, tex, box, cyl, flat, planks } from './kit.js';
import { sky, water, glow, embers } from './fx.js';
import { ship } from './ship.js';
export function telegraph() { // латунный ключ на доске; key.lever — рычаг
  const o = new THREE.Group(), br = M('#c99a4a', { metalness: .75, roughness: .3 }), wd = M('#4a2d1e', { roughness: .5 }), blk = M('#15161b', { roughness: .4 });
  o.add(box(.24, .025, .15, wd, 0, .0125, 0), box(.17, .012, .075, br, 0, .031, 0)); o.lever = new THREE.Group(); o.lever.position.set(.02, .07, 0); o.add(o.lever);
  o.lever.add(box(.19, .011, .014, br, -.015, 0, 0), cyl(.024, .02, .014, blk, -.1, .017, 0, 20), cyl(.006, .006, .03, br, -.1, .004, 0, 8)); for (const s of [-1, 1]) o.add(box(.018, .05, .012, br, .02, .058, s * .027));
  o.add(cyl(.007, .007, .03, br, -.045, .045, 0, 10), cyl(.007, .007, .03, br, .07, .045, 0, 10));
  for (const s of [-1, 1]) { o.add(cyl(.022, .022, .055, M('#7b3b22', { roughness: .4 }), .2, .055, s * .03, 18)); } o.add(box(.09, .018, .15, wd, .2, .012, 0), box(.02, .012, .1, br, .2, .09, 0)); return o;
}
export function clockFace(h, m, s) { return tex(512, 512, g => { g.fillStyle = '#efe3c6'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.fillStyle = g.strokeStyle = '#1c1a1a'; g.font = '900 54px MB'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 1; i <= 12; i++) g.fillText(i, 256 + Math.sin(i * .5236) * 192, 260 - Math.cos(i * .5236) * 192); for (let i = 0; i < 60; i++) { const a = i * .10472; g.lineWidth = i % 5 ? 3 : 8; g.beginPath(); g.moveTo(256 + Math.sin(a) * 236, 256 - Math.cos(a) * 236); g.lineTo(256 + Math.sin(a) * 246, 256 - Math.cos(a) * 246); g.stroke(); }
  const hand = (a, l, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(256 - Math.sin(a) * 30, 256 + Math.cos(a) * 30); g.lineTo(256 + Math.sin(a) * l, 256 - Math.cos(a) * l); g.stroke(); }; const M_ = m + s / 60;
  hand((h + M_ / 60) * .5236, 118, 18, '#1c1a1a'); hand(M_ * .10472, 178, 11, '#1c1a1a'); hand(s * .10472, 196, 4, '#c5271f'); g.fillStyle = '#1c1a1a'; g.beginPath(); g.arc(256, 256, 13, 0, 7); g.fill(); }); }
export function clock(R) { const o = new THREE.Group(), rim = new THREE.Mesh(new THREE.TorusGeometry(R, R * .11, 12, 40), M('#4a2d1e', { roughness: .4 })); o.face = new THREE.Mesh(new THREE.CircleGeometry(R, 40), new THREE.MeshStandardMaterial({ roughness: .7 })); o.add(rim, o.face); o.set = (h, m, s) => { const k = `${h}:${m}:${s}`; if (o.k === k) return; o.k = k; o.face.material.map?.dispose(); o.face.material.map = clockFace(h, m, s); o.face.material.needsUpdate = true; }; return o; }
export function office() {
  const s = new THREE.Scene(); s.ticks = []; const on = o => { s.add(o); if (o.tick) s.ticks.push(o.tick); return o; };
  s.fog = new THREE.Fog('#2b2434', 60, 300); on(sky('#12131f', '#33293a', '#7a4636', [0, .3, -1]));
  const out = on(ship()); out.position.set(-4, -7, -62); on(water(300, 200, '#1c2233', '#ff7a2c', [-14, -60], 1)).position.set(0, -8, -110);
  const wall = mat(tex(512, 512, planks('#4d4a44', 40), 1, 1)), trim = M('#33241b'), X = -.55, W = 1.5, Y0 = 1.15, Y1 = 2.75; // окно
  s.add(box(3, 3.6, .15, wall, X - W / 2 - 1.5, 1.8, -1.6), box(4, 3.6, .15, wall, X + W / 2 + 2, 1.8, -1.6), box(W, Y0, .15, wall, X, Y0 / 2, -1.6), box(W, .85, .15, wall, X, Y1 + .425, -1.6));
  for (const [w, h, x, y] of [[.09, 1.7, X - W / 2, 1.95], [.09, 1.7, X + W / 2, 1.95], [.05, 1.6, X, 1.95], [W, .05, X, 1.95], [1.7, .1, X, Y0], [1.7, .1, X, Y1]]) s.add(box(w, h, .2, trim, x, y, -1.56)); s.add(box(1.75, .05, .34, trim, X, Y0 + .05, -1.42));
  s.add(box(8, .1, 6, mat(tex(256, 256, planks('#4a3626', 32), 3, 3)), 0, -.05, 0), box(8, .1, 6, M('#1d1a1c'), 0, 3.4, 0), box(.1, 3.6, 6, wall, -3.2, 1.8, 0), box(8, .09, .05, trim, 0, 1.0, -1.5));
  const top = mat(tex(256, 256, planks('#6b4529', 64), 1, 1), { roughness: .55 }); s.add(box(2.1, .07, .95, top, -.55, .76, -.95)); for (const x of [-1.5, .4]) s.add(box(.45, .74, .85, M('#3d281a'), x, .37, -.95));
  s.key = telegraph(); s.key.position.set(-.5, .795, -.82); s.key.rotation.y = 1.35; s.add(s.key); s.add(box(.3, .012, .21, M('#e9dcc0'), -.95, .803, -.85).rotateY(.2), box(.27, .012, .2, M('#d8c8a5'), -.93, .815, -.88).rotateY(-.1));
  s.add(cyl(.07, .09, .03, M('#8d6b34', { metalness: .6, roughness: .35 }), .2, .81, -1.1), cyl(.012, .012, .36, M('#8d6b34', { metalness: .6 }), .2, 1, -1.1)); const shade = new THREE.Mesh(new THREE.CylinderGeometry(.06, .17, .13, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#2f7a4c', emissive: '#1d5a34', side: THREE.DoubleSide })); shade.position.set(.2, 1.2, -1.1); s.add(shade, glow('#ffd08a', .7, .2, 1.13, -1.08, .75));
  const l = new THREE.PointLight('#ffca8a', 2.3, 5, 1.6); l.position.set(.2, 1.08, -1); s.add(l); s.lamp = l; const f = new THREE.SpotLight('#ff7a36', 26, 14, .7, .6, 1.2); f.position.set(-2.4, 3.1, -6); f.target.position.set(.3, .6, .8); f.castShadow = true; f.shadow.mapSize.set(2048, 2048); f.shadow.normalBias = .02; f.shadow.bias = -.001; s.add(f, f.target); s.fireL = f; s.add(new THREE.HemisphereLight('#6474a8', '#1c1416', 1.1));
  s.clock = clock(.24); s.clock.position.set(.95, 2.35, -1.5); s.add(s.clock); s.chair = new THREE.Group(); s.chair.add(box(.44, .05, .42, trim, 0, .47, 0), box(.42, .5, .04, trim, 0, .78, .2)); for (const x of [-.18, .18]) for (const z of [-.17, .17]) s.chair.add(box(.04, .47, .04, trim, x, .23, z)); s.chair.position.set(-.55, 0, -.12); s.add(s.chair);
  const e = on(embers(50, [3, 2.6, 3], '#ffb36b', 1, .012)); e.position.set(-.4, .4, -.4); s.tick = (t, cam) => { s.ticks.forEach(q => q(t, cam)); f.intensity = 26 * (1 + Math.sin(t * 13) * .12 + Math.sin(t * 23) * .1); }; return s;
}
