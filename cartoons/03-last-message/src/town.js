// Порт Галифакса: вода (z<0), причал, пути, станция, дома на склоне.
import { THREE, M, mat, tex, box, cyl, inst, rng, flat, planks, speckle } from './kit.js';
import { sky, water, glow, embers, smoke, fire } from './fx.js';
import { ship } from './ship.js';
import { rails } from './train.js';
export const STATION = [-26, 0, 27];
const wallTex = (c, lit) => { const draw = em => (g, w, h, r) => {
  if (em) { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); } else planks(c, 14)(g, w, h, r);
  for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) { const on = (x * 5 + y * 3 + lit) % 4 < 2, X = 24 + x * 80, Y = 34 + y * 116; if (!em) { g.fillStyle = '#c9c0ae'; g.fillRect(X - 6, Y - 6, 52, 76); } g.fillStyle = on ? '#ffb055' : em ? '#000' : '#1b2030'; g.fillRect(X, Y, 40, 64); if (!em || on) { g.fillStyle = em ? '#000' : '#c9c0ae'; g.fillRect(X + 18, Y, 4, 64); g.fillRect(X, Y + 30, 40, 4); } }
}; return { map: tex(256, 256, draw(false)), emissiveMap: tex(256, 256, draw(true)), emissive: new THREE.Color('#ffffff'), emissiveIntensity: .8 }; };
function house(i, w = 7, h = 6, d = 7) {
  const cols = ['#6d6a72', '#7a5548', '#5a6470', '#857a62', '#5e4a50'], o = new THREE.Group(), m = new THREE.MeshStandardMaterial({ ...wallTex(cols[i % 5], i), roughness: .95 });
  o.add(box(w, h, d, m, 0, h / 2, 0)); const s = new THREE.Shape(); s.moveTo(-w / 2 - .4, 0); s.lineTo(0, 2.6); s.lineTo(w / 2 + .4, 0); const g = new THREE.ExtrudeGeometry(s, { depth: d + .8, bevelEnabled: false }); g.translate(0, h, -d / 2 - .4);
  const roof = new THREE.Mesh(g, M('#2e2c37')); roof.castShadow = true; o.add(roof, box(.8, 2, .8, M('#5d3a33'), w * .25, h + 2.2, 0)); return o;
}
export const slope = z => z < 44 ? 0 : (z - 44) * .3;
export function station() {
  const o = new THREE.Group(), m = mat(tex(256, 256, planks('#7a4a38', 16), 3, 1)), dark = M('#2b2933');
  o.add(box(15, 4, 7, m, 0, 2.3, 0), box(17, .3, 11, M('#4b4038'), 0, .2, -1.2)); const s = new THREE.Shape(); s.moveTo(-6, 0); s.lineTo(0, 2.6); s.lineTo(4.6, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 17, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(-8.5, 4.3, -.6); const roof = new THREE.Mesh(g, dark); roof.castShadow = true; o.add(roof);
  for (const x of [-7.5, -2.5, 2.5, 7.5]) o.add(cyl(.12, .12, 4, dark, x, 2.2, -5.6, 8)); const f = flat('#ffbd6b');
  for (const x of [-5, 5]) { o.add(box(1.5, 1.7, .1, f, x, 2.6, -3.52), box(.09, 1.7, .16, dark, x, 2.6, -3.54), box(1.5, .09, .16, dark, x, 2.6, -3.54)); }
  o.add(box(1.3, 2.7, .1, flat('#ffcf8a'), 0, 1.7, -3.52)); const l = new THREE.PointLight('#ffb566', 90, 18, 1.6); l.position.set(0, 3.2, -5.5); o.add(l, glow('#ffb566', 3.4, 0, 3.6, -4.6, .6));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(6, .95), new THREE.MeshBasicMaterial({ map: tex(512, 80, (q, w, h) => { q.fillStyle = '#15161d'; q.fillRect(0, 0, w, h); q.strokeStyle = '#d8c9a4'; q.lineWidth = 4; q.strokeRect(5, 5, w - 10, h - 10); q.fillStyle = '#f0e3c2'; q.font = '900 48px MB'; q.textAlign = 'center'; q.fillText('RICHMOND', w / 2, 57); }) })); sign.position.set(0, 4.7, -6.1); sign.rotation.y = Math.PI; o.add(sign); return o;
}
export function town() {
  const s = new THREE.Scene(), r = rng(21); s.ticks = []; const on = o => { s.add(o); if (o.tick) s.ticks.push(o.tick); return o; };
  s.fog = new THREE.Fog('#2b2434', 45, 290); s.sky = on(sky('#12131f', '#2c2839', '#6a3f38', [-.1, .35, -1]));
  s.hemi = new THREE.HemisphereLight('#6478b0', '#2a2028', 1.9); s.add(s.hemi); const d = new THREE.DirectionalLight('#ff9656', 1.05); s.sun = d; d.position.set(-20, 26, -45); d.target.position.set(-8, 0, 20); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -55, right: 55, top: 40, bottom: -40, far: 140 }); d.shadow.bias = -.002; d.shadow.normalBias = .06; s.add(d, d.target);
  const w = on(water(700, 420, '#1c2233', '#ff7a2c', [2, -22], .85)); w.position.set(0, -2.2, -211);
  s.ship = on(ship()); s.ship.position.set(14, -1.6, -24); s.ship.rotation.y = .06;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(420, 46), mat(tex(512, 512, speckle('#57504f', 9000, 60), 60, 7))); ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, 22); ground.receiveShadow = true; s.add(ground, box(420, 3, 1.2, M('#3c3535'), 0, -1.5, -.6));
  const hill = new THREE.Mesh(new THREE.PlaneGeometry(420, 170), mat(tex(256, 256, speckle('#3f3b3c', 4000, 40), 50, 20))); hill.rotation.x = -Math.PI / 2 - Math.atan(.3); hill.position.set(0, 23.9, 125); s.add(hill);
  s.add(box(13, .7, 17, mat(tex(256, 256, planks('#6b5442', 20), 1, 2)), 12, .05, -8)); const piles = []; for (let z = -16; z < 0; z += 3) for (const x of [6, 18]) piles.push([x, -1.6, z]); s.add(inst(new THREE.CylinderGeometry(.35, .35, 4.6, 8), M('#33271f'), piles));
  [10, 15, 20].forEach(z => s.add(rails(300, z)));
  s.freight = new THREE.Group(); for (const [x, z, c] of [[24, 15, '#6b3329'], [34.5, 15, '#4d5a4a'], [45, 15, '#6b3329'], [-62, 10, '#5c5348'], [-72.5, 10, '#6b3329']]) { s.freight.add(box(9.6, 2.9, 2.7, mat(tex(128, 64, planks(c, 8))), x, 2.4, z), box(9.9, .25, 3, M('#25242c'), x, 3.95, z), box(9, .4, 1.6, M('#17181e'), x, .75, z)); } s.add(s.freight);
  s.station = station(); s.station.position.set(...STATION); s.add(s.station);
  s.houses = new THREE.Group(); let n = 0; for (let row = 0; row < 7; row++) for (let i = -12; i <= 12; i++) { if (r() < .14) continue; const z = 47 + row * 15 + r() * 3, h = house(n % 10, 6 + r() * 2.5, 5 + r() * 2.5, 7); h.position.set(i * 11 + r() * 3 + (row % 2) * 5, slope(z) - .8, z); s.houses.add(h); n++; } s.add(s.houses);
  const poles = []; for (let x = -140; x < 140; x += 17) poles.push([x, 3.8, 23.5]); s.poles = inst(new THREE.CylinderGeometry(.1, .15, 7.6, 7), M('#2a211c'), poles); s.add(s.poles, inst(new THREE.BoxGeometry(.12, .12, 1.8), M('#2a211c'), poles.map(p => [p[0], 7, p[2]])));
  s.lamps = []; for (const x of [-46, -10, 8, 30]) { s.lamps.push(glow('#ffc47a', 3, x, 5, 24.4, .8)); s.add(cyl(.07, .1, 5, M('#1b1c22'), x, 2.5, 24.4, 7), s.lamps.at(-1)); }
  const e = on(embers(170, [70, 26, 40])); e.position.set(-2, 0, 2);
  s.tick = (t, cam) => s.ticks.forEach(f => f(t, cam)); return s;
}
export function ruin(s) { // после взрыва: дома снесены, обломки, пожары
  s.houses.visible = s.station.visible = s.freight.visible = false; s.ship.visible = false; s.fog.color.set('#6b6568'); s.fog.near = 10; s.fog.far = 135; s.sky.visible = false; const g2 = sky('#66616a', '#857b7c', '#a8968c'); s.add(g2); s.ticks.push(g2.tick); s.hemi.intensity = 3.4; s.hemi.color.set('#a3aac4'); s.sun.color.set('#ffd2a8'); s.sun.intensity = 1.6;
  const r = rng(77), l = [], b = []; for (let i = 0; i < 2100; i++) { const z = 6 + r() * 110; l.push([(r() - .5) * 190, slope(z) + r() * .5, z, r() * 6.3, 1 + r() * 4.5, .12 + r() * .2, .2 + r() * .4]); } for (let i = 0; i < 300; i++) { const z = 24 + r() * 90; b.push([(r() - .5) * 180, slope(z) + .3, z, r() * 6, .5 + r() * 1.6, .4 + r() * 1.2, .5 + r()]); }
  s.add(inst(new THREE.BoxGeometry(1, 1, 1), M('#5b4c43'), l), inst(new THREE.BoxGeometry(1, 1, 1), M('#4c3a37'), b));
  for (let i = 0; i < 26; i++) { const z = 30 + r() * 70, h = 2 + r() * 4, w = box(.35, h, 2 + r() * 4, M('#57443c'), (r() - .5) * 130, slope(z) + h / 2, z); w.rotation.set((r() - .5) * .3, r() * 3, (r() - .5) * .3); s.add(w); if (i % 2) s.add(box(.9, 4 + r() * 3, .9, M('#5d3a33'), (r() - .5) * 120, slope(z) + 2.5, z)); }
  for (let i = 0; i < 9; i++) { const z = 34 + r() * 55, x = (r() - .5) * 90, f = fire(5 + r() * 5, 5 + r() * 7, i), k = smoke({ n: 12, h: 26, w: 2, grow: 11, drift: [12, 0], cold: '#3b3840', seed: i + 2, alpha: .6 }); f.position.set(x, slope(z), z); k.position.set(x, slope(z) + 3, z); s.add(f, k); s.ticks.push(f.tick, k.tick); }
}
