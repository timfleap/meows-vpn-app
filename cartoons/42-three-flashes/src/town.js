// Вечер на площади целиком: свет, небо, старик, девушка с телефоном, толпа.
import { THREE, V } from '../../world3d/util.js';
import { RIM, RIMK, mesh } from '../../world3d/mat.js';
import { person } from '../../world3d/person.js';
import { square, ground } from './square.js';
import { beam, glow, sky, snowfall } from './fx.js';
import { ACT, FOLK, GIRL, OLD } from './folk.js';
import { phone, sparkler, strap, torch } from './props.js';
export function town() {
  const s = new THREE.Scene(), sq = square(), sk = sky(), sn = snowfall(); s.fog = new THREE.FogExp2('#3a2f5c', .014); s.add(sq, sk, sn);
  const key = new THREE.DirectionalLight('#ffb970', 2.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.normalBias = .025; key.shadow.bias = -.0004; key.shadow.camera.near = 1; key.shadow.camera.far = 50; s.add(key, key.target); const moon = new THREE.DirectionalLight('#6f8cff', .9), hemi = new THREE.HemisphereLight('#7488f0', '#6a4460', 1.15); s.add(moon, hemi); const pts = Array.from({ length: 4 }, () => { const p = new THREE.PointLight('#ff9a45', 0, 9, 1.7); s.add(p); return p; });
  const old = person(OLD, s), girl = person(GIRL, s), crowd = FOLK.map(f => person(f, s)), T = strap(torch()); old.hands.R.add(T); T.position.set(0, .055, .043); T.rotation.z = Math.PI / 2; T.scale.setScalar(1.15);
  const pic = new THREE.WebGLRenderTarget(380, 790, { type: THREE.HalfFloatType }), ph = phone(pic.texture); const sp = [2, 5].map(i => { const q = sparkler(); crowd[i].hands.R.add(q); q.position.set(0, .055, .043); q.rotation.z = Math.PI / 2; return q; }), phones = crowd.map(c => { const p = phone(null, '#3a3c4c'); c.hands.R.add(p); p.position.set(.0, .055, .05); p.rotation.set(0, 0, Math.PI / 2); return p; });
  const star = glow('#eaf2ff', 2.6), up = [...crowd, girl].map(() => { const b = beam(16, .02, .8); s.add(b); return b; }), fL = new THREE.PointLight('#cfe0ff', 0, 4, 1.5), camP = new THREE.PerspectiveCamera(24, .48, .1, 160), drop = mesh(new THREE.SphereGeometry(1, 18, 14), new THREE.MeshStandardMaterial({ color: '#d8efff', emissive: '#4a86b8', emissiveIntensity: .5, roughness: .05 }), old.head, { ink: .4, cast: false }); s.add(star, fL); s.add(ph);
  const api = { scene: s, old, star, girl, crowd, torch: T, phone: ph, pic, phones, sp, moon, key, hemi, ground,
    // at — куда светим, a — с какой стороны тёплый свет, R — размер тени
    light(at, { a = [-5, 5.5, 7], R = 6, k = 2.5, warm = '#ffb970', cool = 1.15, pt = [] } = {}) { key.color.set(warm); key.intensity = k; key.position.set(at[0] + a[0], a[1], at[2] + a[2]); key.target.position.set(...at); Object.assign(key.shadow.camera, { left: -R, right: R, top: R, bottom: -R }); key.shadow.camera.updateProjectionMatrix(); moon.position.set(at[0] + 6, 9, at[2] - 8); moon.target.position.set(...at); moon.target.updateMatrixWorld(); hemi.intensity = cool; pts.forEach((p, i) => { const q = pt[i]; p.intensity = q ? q[3] ?? 9 : 0; if (q) p.position.set(q[0], q[1], q[2]); }); },
    // список [номер, действие, x, z, поворот, добавки]
    people(t, L) { crowd.forEach(c => c.pose({ show: false })); phones.forEach(p => p.visible = false); sp.forEach(q => q.visible = false); for (const [i, act, x, z, yaw, o = {}] of L) { const sd = i * 1.7, T = t + sd * .37; crowd[i].pose({ pos: [x, ground(x, z), z], yaw, t, seed: i, ...ACT[act](T, sd), ...o }); if (act === 'film' || act === 'light') phones[i].visible = true; if (act === 'spark') { const q = sp[i === 2 ? 0 : 1]; q.visible = true; q.tick(t); } } },
    // что видит телефон: пишем кадр в его экран
    live(from, to, fov, t) { api.shoot = r => { camP.position.copy(from); camP.fov = fov; camP.updateProjectionMatrix(); camP.lookAt(to); camP.updateMatrixWorld(); ph.visible = girl.root.visible = false; sk.tick(t, camP); sn.tick(t, camP); r.setRenderTarget(pic); r.render(s, camP); ph.visible = girl.root.visible = true; }; },
    one(P, p) { const h = P.hands.R; p.position.copy(h.localToWorld(V(0, .055, .05))); p.rotation.set(0, P.root.rotation.y, 0); p.visible = true; },
    beams(k, t) { [...phones, ph].forEach((p, i) => { up[i].position.copy(p.getWorldPosition(V())).add(V(0, .05, 0)); up[i].rotation.set(-.12 + (i % 3) * .05, 0, .12 - (i % 5) * .06); up[i].set(k * .75, t); }); },
    drop(P, t, t0) { const k = Math.max(0, t - t0), y = -.07 - Math.min(.2, k * .13), x = .33 + k * .03; drop.visible = k > 0; drop.position.set(x, y, Math.sqrt(1 - x * x - y * y) * .985); drop.scale.set(.036, .05 + k * .008, .026); },
    faceLight(P, k) { fL.position.copy(P.root.localToWorld(V(.2, 2.1, 1.0))); fL.intensity = k; },
    reset() { star.set(0); up.forEach(b => b.set(0)); fL.intensity = 0; drop.visible = ph.visible = false; ph.led(0); ph.smile(-1); phones.forEach(p => p.led(0)); api.shoot = null; T.set(0); RIM.value.set('#7a90ff'); RIMK.value = .55; },
    tick(t, cam, k = 1) { sq.tick(t); sk.tick(t, cam); sn.tick(t, cam, k); } };
  return api;
}
