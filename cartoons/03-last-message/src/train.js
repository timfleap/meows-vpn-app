// Паровоз и вагоны, едут вдоль +x; рельсы.
import { THREE, M, mat, tex, box, cyl, inst, flat, planks } from './kit.js';
import { smoke, glow } from './fx.js';
export function rails(len, z = 0) {
  const o = new THREE.Group(), l = []; for (let x = -len / 2; x < len / 2; x += .75) l.push([x, .06, z]);
  o.add(inst(new THREE.BoxGeometry(.26, .14, 2.5), M('#3b2d25'), l)); const st = M('#8b8f9b', { roughness: .35, metalness: .6 });
  for (const s of [-.72, .72]) o.add(box(len, .14, .09, st, 0, .2, z + s)); return o;
}
export function train(cars = 4) {
  const o = new THREE.Group(), k = M('#191b22', { roughness: .5, metalness: .3 }), red = M('#7d2620'), wheels = [], wg = new THREE.CylinderGeometry(1, 1, .16, 20), spoke = tex(64, 64, (g, w) => { g.fillStyle = '#23252e'; g.fillRect(0, 0, w, w); g.strokeStyle = '#6b6f7c'; g.lineWidth = 5; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(32, 32); g.lineTo(32 + Math.cos(i * .785) * 30, 32 + Math.sin(i * .785) * 30); g.stroke(); } g.beginPath(); g.arc(32, 32, 28, 0, 7); g.stroke(); });
  const wm = mat(spoke); const wheel = (x, r) => { for (const s of [-.8, .8]) { const m = new THREE.Mesh(wg, wm); m.scale.set(r, 1, r); m.rotation.x = Math.PI / 2; const h = new THREE.Group(); h.position.set(x, r + .26, s); h.add(m); h.r = r; o.add(h); wheels.push(h); } };
  const boiler = cyl(.88, .88, 6.4, k, 1.2, 2.35, 0, 24); boiler.rotation.z = Math.PI / 2; o.add(boiler, cyl(.95, .95, .3, M('#3a3d48'), 4.4, 2.35, 0, 24).rotateZ(Math.PI / 2));
  for (const x of [-1, .8, 2.6]) o.add(cyl(.91, .91, .1, M('#8d7441', { metalness: .6, roughness: .4 }), x, 2.35, 0, 24).rotateZ(Math.PI / 2));
  o.add(cyl(.34, .24, 1.3, k, 3.7, 3.75, 0), cyl(.3, .34, .6, M('#8d7441'), 1.8, 3.45, 0), box(2.3, 2.5, 2.5, k, -3.1, 2.55, 0), box(2.7, .14, 2.9, k, -3.1, 3.86, 0), box(9.4, .3, 1.9, red, .4, 1.25, 0));
  o.add(box(1, .9, .06, flat('#ffb45e'), -3.1, 3, 1.27)); const plow = new THREE.Mesh(new THREE.CylinderGeometry(.25, 1.05, 1.1, 3), red); plow.rotation.set(0, Math.PI / 2, 0); plow.scale.set(1, 1, .9); plow.position.set(5.2, .72, 0); o.add(plow);
  o.add(cyl(.32, .32, .4, k, 4.7, 3.5, 0).rotateZ(Math.PI / 2)); const lamp = glow('#ffe2a8', 2.6, 5, 3.5, 0, .85); o.add(lamp);
  const beam = new THREE.SpotLight('#ffdfa0', 500, 60, .45, .7, 1.5); beam.position.set(5, 3.5, 0); beam.target.position.set(22, 0, 0); o.add(beam, beam.target);
  [2.6, .7, -1.2].forEach(x => wheel(x, .78)); [4.2, -3.2].forEach(x => wheel(x, .46));
  o.add(box(3.6, 1.9, 2.3, k, -6.6, 2, 0), box(3.4, .5, 2, M('#0c0d11'), -6.6, 3, 0)); [-5.6, -7.6].forEach(x => wheel(x, .48));
  const wall = mat(tex(128, 64, planks('#5a2f2a', 8)));
  for (let c = 0; c < cars; c++) {
    const x = -16.4 - c * 14.2; o.add(box(13.4, 1.25, 2.7, wall, x, 1.75, 0), box(13.4, .55, 2.7, wall, x, 3.75, 0), box(13.6, .3, 2.9, M('#2a2c35'), x, 4.15, 0), box(13, .3, 2, M('#2a2c35'), x, 4.4, 0), box(13.4, .16, 2.4, k, x, 1.05, 0));
    for (let i = 0; i <= 9; i++) for (const s of [-1.3, 1.3]) o.add(box(.24, 1.2, .1, wall, x - 6.58 + i * 1.462, 2.95, s));
    o.add(box(13.2, 1.1, .05, flat('#ffb765'), x, 2.93, 0)); [-4.8, -3.7, 3.7, 4.8].forEach(d => wheel(x + d, .42));
    const p = new THREE.PointLight('#ffa850', 26, 9, 1.8); p.position.set(x, 2.6, 3); if (c < 2) o.add(p);
  }
  o.headsAt = c => -16.4 - c * 14.2; const st = smoke({ n: 26, h: 9, w: 1, grow: 6.5, drift: [-26, 0], hot: '#b9a7a0', cold: '#5b5866', speed: .35, alpha: .75, seed: 9 }); st.position.set(3.7, 4.3, 0); o.add(st); o.steam = st;
  o.tick = (t, dist) => { wheels.forEach(w => { w.rotation.z = -dist / w.r; }); st.tick(t); }; return o;
}
