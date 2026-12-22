// Пароход: обшивка по сечениям. cut=true — ближний борт снят, видно трюм.
import { THREE, M, mat, tex, box, cyl, inst, rng, flat, speckle } from './kit.js';
import { fire, smoke, glow } from './fx.js';
const L = 34, half = x => 5.2 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x / L), 3.4)), .62) + .08;
const sheer = x => 4.6 + Math.pow(Math.abs(x / L), 2.4) * 2.1;
function side(s, m) {
  const p = [], uv = [], ix = [], N = 44, K = 8;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= K; j++) {
    const v = j / K, x = (i / N * 2 - 1) * L * (.93 + .07 * v), b = half(x / (.93 + .07 * v)) * Math.pow(Math.min(1, v * 1.5 + .12), .5);
    p.push(x, -3 + (sheer(x) + 3) * v, s * b); uv.push(i / N * 10, v);
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const a = i * (K + 1) + j, b = a + K + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  const o = new THREE.Mesh(g, m); o.castShadow = true; return o;
}
function deck(y0, m, k = 1) {
  const sh = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const x = (i / 20 - 1) * L * k; sh[i ? 'lineTo' : 'moveTo'](x, half(x)); }
  for (let i = 40; i >= 0; i--) { const x = (i / 20 - 1) * L * k; sh.lineTo(x, -half(x)); }
  const o = new THREE.Mesh(new THREE.ShapeGeometry(sh), m); o.rotation.x = -Math.PI / 2; o.position.y = y0; o.receiveShadow = true; return o;
}
export function ship({ cut = false, burning = true } = {}) {
  const o = new THREE.Group(), r = rng(5), hullTex = tex(256, 256, (g, w, h, q) => {
    speckle('#3a3f4c', 1500)(g, w, h, q); g.fillStyle = '#5b2a26'; g.fillRect(0, h * .62, w, h * .38); g.fillStyle = 'rgba(0,0,0,.35)';
    for (let y = 0; y < h; y += 36) g.fillRect(0, y, w, 2); for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 2, h);
    for (let i = 0; i < 24; i++) { g.fillStyle = 'rgba(120,58,30,.3)'; g.fillRect(q() * w, q() * h * .6, 3, 20 + q() * 60); }
  });
  const hm = mat(hullTex, { side: THREE.DoubleSide }), wood = M('#6d5540'), white = M('#a9a49a'), dark = M('#23252d');
  o.add(side(-1, hm)); if (!cut) o.add(side(1, hm));
  if (!cut) o.add(deck(4.6, wood, .97));
  else {
    const steel = M('#474c5c', { side: THREE.DoubleSide }); o.add(deck(4.6, steel, .97), deck(1.1, steel, .95), deck(-2.5, steel, .86));
    for (const x of [-24, -13, 1, 13, 24]) o.add(box(.25, 7.1, half(x) * 1.8, steel, x, 1, -.5));
    const crate = mat(tex(128, 128, (g, w, h, q) => { speckle('#9a6a3a', 700)(g, w, h, q); g.strokeStyle = '#4b2f18'; g.lineWidth = 9; g.strokeRect(4, 4, w - 8, h - 8); g.beginPath(); g.moveTo(0, 0); g.lineTo(w, h); g.stroke(); g.fillStyle = '#c62f2a'; g.fillRect(38, 48, 52, 32); }));
    const l = []; for (const [a, b] of [[-23, -14], [-12, 0], [14, 23]]) for (const [y, n] of [[-2.5, 3], [1.1, 3]]) for (let x = a + .7; x < b; x += 1.12) for (let j = 0; j < n; j++) for (let z = 0; z < 3; z++) if (half(x) > 2 + z * .4) l.push([x, y + .55 + j * 1.05, 1.6 - z * 1.3, (r() - .5) * .12]);
    o.add(inst(new THREE.BoxGeometry(1.02, 1.02, 1.02), crate, l));
    for (const x of [-18, -6, 18]) { const p = new THREE.PointLight('#ff4a2a', 34, 14, 1.6); p.position.set(x, 1, 5); o.add(p); }
    o.add(box(10, 5.5, 5, M('#5c4a42'), 7, -.2, -1.6)); o.add(cyl(1.5, 1.5, 8, dark, 7, 0, 1.2).rotateZ(Math.PI / 2)); o.add(glow('#ff7a2e', 6, 7, 0, 2.6, .7));
  }
  const barrels = []; for (let x = -26; x < 27; x += 1.05) if (Math.abs(x - 6) > 7.5) for (const z of [-1.5, -.5, .5, 1.5]) if (r() > .16) barrels.push([x, 5.1, z * 1.05]);
  o.add(inst(new THREE.CylinderGeometry(.42, .42, 1.05, 10), M('#7a4433', { roughness: .6 }), barrels));
  o.add(box(11, 3, 7, white, 6, 6.1, 0), box(7, 2.6, 6, white, 5, 8.8, 0), box(8, .25, 8, dark, 5, 10.2, 0));
  const w = flat('#ffb35c'); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) o.add(box(.7, .7, .05, w, 1.6 + i * 1.75, 6.4, s * 3.52), box(.6, .8, .05, w, 2.3 + i * 1.1, 9, s * 3.02));
  o.add(cyl(1.15, 1.25, 7, dark, 8.5, 13, 0), cyl(1.2, 1.2, 1.2, M('#8a2f28'), 8.5, 14.6, 0));
  for (const x of [-15, 20]) { o.add(cyl(.18, .28, 17, dark, x, 13, 0, 8)); for (const s of [-1, 1]) { const b = cyl(.1, .1, 11, dark, x + s * 3, 9.5, 0, 6); b.rotation.z = s * .7; o.add(b); } }
  for (let x = -30; x <= 30; x += 2) for (const s of [-1, 1]) o.add(cyl(.04, .04, 1.1, dark, x, sheer(x) + .5, s * half(x) * .97, 5));
  o.ticks = [];
  if (burning) {
    [[-20, 11, 16], [-13, 14, 20], [-7, 11, 15], [-24, 8, 10], [-16, 17, 13], [0, 8, 9], [15, 7, 8], [-10, 9, 22]].forEach(([x, a, b], i) => { const f = fire(a, b * (cut ? .62 : 1), i + 1); f.position.set(x, 4.3, (i % 3 - 1) * 1.4); o.add(f); o.ticks.push(f.tick); });
    const s = smoke({ n: 46, h: 95, w: 9, grow: 34, drift: [46, -12] }); s.position.set(-13, 14, 0); o.add(s); o.ticks.push(s.tick);
    const g = glow('#ff6a1e', 62, -13, 13, 2, .55); o.add(g); o.ticks.push(t => { g.material.opacity = .5 + Math.sin(t * 11) * .04 + Math.sin(t * 17) * .04; });
    const p = new THREE.PointLight('#ff7a2e', 2100, 170, 1.7); p.position.set(-12, 17, 12); o.add(p); o.ticks.push(t => { p.intensity = 2100 * (1 + Math.sin(t * 13) * .08 + Math.sin(t * 21) * .07); });
  }
  o.tick = (t, cam) => o.ticks.forEach(f => f(t, cam)); return o;
}
