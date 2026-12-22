// Отдельные декорации: разрез корабля, поезд в пути, музей, взрыв.
import { THREE, M, mat, tex, box, cyl, inst, rng, flat, planks, speckle, lerp, clamp } from './kit.js';
import { sky, water, glow, embers, smoke } from './fx.js';
import { ship } from './ship.js';
import { train, rails } from './train.js';
import { telegraph, clock } from './office.js';
import { cat, person } from './people.js';
const base = (fog, near, far) => { const s = new THREE.Scene(); s.ticks = []; s.fog = new THREE.Fog(fog, near, far); s.on = o => { s.add(o); if (o.tick) s.ticks.push(o.tick); return o; }; s.tick = (t, cam) => s.ticks.forEach(f => f(t, cam)); return s; };
export function cutScene() {
  const s = base('#10131f', 50, 200); s.on(sky('#0d0f18', '#241d2c', '#5b2f26', [-.3, .5, -1])); s.on(ship({ cut: true }));
  s.add(new THREE.HemisphereLight('#7f92d0', '#2a2230', 1.3)); const d = new THREE.DirectionalLight('#ffc79a', .8); d.position.set(-10, 14, 22); s.add(d);
  const w = s.on(water(400, 200, '#18203a', '#ff7a2c', [-10, -8], .8)); w.position.set(0, .3, -106); const sea = new THREE.Mesh(new THREE.PlaneGeometry(400, 60), flat('#0f1a30')); sea.position.set(0, -29.7, -5.9); s.add(sea); const e = s.on(embers(90, [60, 22, 16])); e.position.set(0, 3, 4); return s;
}
export function trainScene() {
  const s = base('#7d7688', 30, 230), r = rng(8); s.on(sky('#2b3350', '#5d6384', '#d39a78'));
  s.add(new THREE.HemisphereLight('#9fb0e0', '#4a3f40', 2.5)); const d = new THREE.DirectionalLight('#ffc79a', 2.2); d.position.set(30, 22, 18); d.castShadow = true; Object.assign(d.shadow.camera, { left: -40, right: 40, top: 30, bottom: -30, far: 120 }); d.shadow.mapSize.set(2048, 2048); d.shadow.normalBias = .06; s.add(d, d.target);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(900, 60), mat(tex(512, 512, speckle('#4c4a44', 9000, 50), 90, 6))); g.rotation.x = -Math.PI / 2; g.position.z = 4; g.receiveShadow = true; s.add(g); s.add(rails(420, 0), rails(420, 5)); const w = s.on(water(900, 300, '#29304a', '#e08a5a', [90, -60], .6)); w.position.set(0, -.6, -176);
  const c1 = [], c2 = []; for (let i = 0; i < 260; i++) { const x = (r() - .5) * 520, near = i % 3 === 0, z = near ? 14 + r() * 24 : -9 - r() * 15, h = .8 + r() * .9; c1.push([x, 2.6 * h, z, r() * 6, h]); c2.push([x, 4.6 * h, z, r() * 6, h * .72]); } const pine = M('#1d2a2a'); s.add(inst(new THREE.ConeGeometry(1.7, 5.2, 7), pine, c1), inst(new THREE.ConeGeometry(1.7, 5, 7), pine, c2));
  const hills = new THREE.Group(); for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(30, 16, 8), M('#2a2c3c')); m.scale.set(1.8, .34 + r() * .3, .6); m.position.set((i - 8) * 42, -3, -150 - r() * 30); hills.add(m); } s.add(hills);
  const poles = []; for (let x = -200; x < 200; x += 16) poles.push([x, 3.6, -4]); s.add(inst(new THREE.CylinderGeometry(.09, .13, 7.2, 7), M('#241d1a'), poles), inst(new THREE.BoxGeometry(.12, .12, 1.8), M('#241d1a'), poles.map(p => [p[0], 6.7, -4])));
  s.train = train(4); s.add(s.train); const sil = new THREE.Group(); for (let c = 0; c < 4; c++) for (let i = 0; i < 9; i++) { if ((i * 7 + c) % 9 === 0) continue; const p = person({ hat: ['bowler', 'lady', 'none', 'cap'][(i + c) % 4] }); p.scale.setScalar(.92); p.position.set(s.train.headsAt(c) - 5.85 + i * 1.462 + (i % 2 ? .28 : -.28), 1.32, .75); p.rotation.y = i % 2 ? 1.5 : -1.5; p.J.legL.visible = p.J.legR.visible = false; p.sway = i + c; sil.add(p); } s.train.add(sil); s.heads = sil; return s;
}
export function farSmoke(s) { const k = smoke({ n: 30, h: 120, w: 14, grow: 60, drift: [30, 0], hot: '#c98a6a', cold: '#5a5260', alpha: .85, speed: .03 }); k.position.set(230, 0, -110); k.children.forEach(c => { c.material.fog = false; }); s.on(k); return k; }
export function museum() {
  const s = base('#0a0b11', 3, 12); s.background = new THREE.Color('#0a0b11'); s.add(new THREE.HemisphereLight('#48537c', '#0c0a0c', .7)); const l = new THREE.SpotLight('#ffe0b0', 26, 6, .42, .6, 1.4); l.position.set(.3, 2.7, .8); l.target.position.set(0, .95, 0); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); s.add(l, l.target);
  s.add(box(1.5, .95, .75, mat(tex(256, 256, planks('#33241d', 64))), 0, .47, 0), box(1.36, .02, .62, M('#4a1f2a', { roughness: 1 }), 0, .955, 0)); const k = telegraph(); k.position.set(-.18, .966, .05); k.rotation.y = -.5; s.add(k);
  const w = clock(.055); w.set(9, 4, 35); w.rotation.set(-Math.PI / 2 + .12, 0, .3); w.position.set(.27, .985, .12); s.add(w); const pen = cyl(.006, .003, .16, M('#1a1a20', { roughness: .25 }), .22, .972, -.09, 10); pen.rotation.set(Math.PI / 2, 0, 1); s.add(pen);
  s.add(box(8, .1, 6, M('#1a181d', { roughness: .5 }), 0, -.05, 0), box(8, 4, .1, M('#1c1d28'), 0, 2, -1.8)); for (const x of [-1, 1]) for (const z of [-.36, .36]) s.add(box(.012, .5, .012, M('#8d7441', { metalness: .7 }), x * .74, 1.2, z));
  s.cat = cat(); s.cat.scale.setScalar(.72); s.cat.position.set(.4, .966, -.17); s.cat.rotation.y = -.3; s.add(s.cat, glow('#8dff2a', .13, .39, 1.235, -.09, .35)); const e = s.on(embers(60, [2, 1.6, 1.4], '#ffe2b0', 1, .006)); e.position.set(0, .8, 0); return s;
}
export function blast(s, at) { // огненный шар, волна, гриб
  const o = new THREE.Group(); o.position.set(...at); s.add(o); const core = glow('#fff2d0', 1, 0, 8, 0, 1), halo = glow('#ff8a3a', 1, 0, 14, 0, .9); const ring = new THREE.Mesh(new THREE.TorusGeometry(1, .05, 8, 80), flat('#ffe6c0', { transparent: true, fog: false })); ring.rotation.x = Math.PI / 2; ring.position.y = 4; o.add(core, halo, ring);
  const r = rng(4), puff = smoke({ n: 60, h: 1, w: 1, seed: 6 }); o.add(puff); const A = new THREE.Color('#ff9030'), B = new THREE.Color('#33262c');
  o.at = q => { o.visible = q > 0; if (q <= 0) return; core.scale.setScalar(30 + q * 260); core.material.opacity = clamp(1.4 - q * 1.6); halo.scale.setScalar(80 + q * 240); halo.material.opacity = clamp(1.5 - q); ring.scale.set(4 + q * 170, 4 + q * 170, 12); ring.material.opacity = clamp(1 - q * .75);
    puff.children.forEach((c, i) => { const a = i * 2.4, cap = i > 26, e = 1 - Math.exp(-q * 2.2), R = cap ? 24 * e * Math.sqrt((i - 26) / 34) : 6 * e, y = cap ? 58 * e + Math.sin(i * 1.7) * 9 * e : 58 * e * (i / 27); c.position.set(Math.cos(a) * R, y, Math.sin(a) * R); c.scale.setScalar((cap ? 34 : 18) * e + 6); c.material.fog = false; c.material.rotation = a + q; c.material.opacity = .95; c.material.color.copy(A).lerp(B, clamp(q * .75 + (cap ? 0 : .2))); }); };
  o.at(0); return o;
}
