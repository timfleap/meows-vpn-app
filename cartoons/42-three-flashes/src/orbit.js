// Орбита целиком: Земля, станция, двое в скафандрах, тросы, обломки.
import { THREE, V, hash, rng, wob } from '../../world3d/util.js';
import { RIM, RIMK, m, mesh } from '../../world3d/mat.js';
import { person } from '../../world3d/person.js';
import { SUN } from '../../world3d/suit.js';
import { through, tube } from '../../world3d/tube.js';
import { earth, stars, sunGlare } from './earth.js';
import { station } from './station.js';
import { glow } from './fx.js';
import { strap, torch } from './props.js';
const SUITE = { cut: 'suit', coat: '#eef0f5', glove: '#c9ced9', shoe: '#aeb5c4', armBands: [[.27, .32], [.35, .4]], legBands: [[.28, .32], [.35, .37]] };
export const HERO = { ...SUITE, skin: '#f2c6a6', dark: '#dc947a', dark2: '#a8654e', stripe: '#d8342e', hair: 'short', hairC: '#4a2e22', bushy: '#4a2e22', iris: '#2f66a8', iris2: '#7fbcf0' };
export const PAL = { ...SUITE, skin: '#f8d2b6', dark: '#e59c80', dark2: '#b8705a', stripe: '#2f6fd8', hair: 'curly', hairC: '#e2aa4c', browC: '#a8742c', brow: .06, freckles: 1, iris: '#3f7a52', iris2: '#8fd09a' };
const Q = new THREE.Quaternion(), E = new THREE.Euler();
export function orbit(T) {
  const s = new THREE.Scene(), er = earth(T), st = stars(), gl = sunGlare(), sta = station(); s.add(er, st, gl, sta); const key = new THREE.DirectionalLight('#fff0dc', 4.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.normalBias = .02; key.shadow.bias = -.0004; key.shadow.camera.far = 60; const hemi = new THREE.HemisphereLight('#20305e', '#5c8fe0', .9), fill = new THREE.PointLight('#8fb8ff', 0, 9, 1.5); s.add(key, key.target, hemi, fill);
  const hero = person(HERO, s), pal = person(PAL, s), mk = P => { const t = strap(torch({ long: 9 })); P.hands.R.add(t); t.position.set(0, .078, .06); t.rotation.z = Math.PI / 2; t.scale.setScalar(1.2); return t; }, tH = mk(hero), tP = mk(pal), lone = strap(torch({ frost: 1, long: 5 })); s.add(lone);
  const ropes = [0, 1, 2].map(i => { const g = tube(44, 8), o = mesh(g, m(i === 1 ? '#5a96f0' : '#f0743a', 'cloth', { ky: 9, b: 3 }), s, { ink: .7 }); o.line = pts => { o.visible = !!pts; if (pts) g.shape(through(pts), () => .016, V(0, 0, 1)); }; return o; });
  const hook = new THREE.Group(); mesh(new THREE.TorusGeometry(.055, .012, 12, 36, 4.9), m('#c9d0de', 0, { metal: .6, r: .3 }), hook, { ink: .7, scale: [.75, 1.25, 1] }); hook.gate = mesh(new THREE.CapsuleGeometry(.0105, .07, 6, 10), m('#d8342e', 0), hook, { ink: .6, pos: [.042, .0, 0] }); s.add(hook);
  const N = 90, str = new THREE.InstancedMesh(new THREE.CylinderGeometry(.5, .12, 1, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd9a0').multiplyScalar(5) }), N), K = 260, sh = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1), m('#6f86c8', 0, { metal: .4, r: .3 }), K), R = rng(4), D = Array.from({ length: K }, () => ({ d: V(R() - .5, R() - .5, R() - .35).normalize(), v: 1 + R() * 7, s: .02 + R() ** 3 * .16, a: R() * 9, w: 2 + R() * 9, o: V(R() * 6, (R() - .5) * 2.4, 0) })); str.frustumCulled = sh.frustumCulled = false; sh.castShadow = true; s.add(str, sh); const fl = [0, 1, 2, 3].map(i => { const g = glow(['#fff0d0', '#ffb060', '#ff8a4a', '#fff0d0'][i], 2); s.add(g); return g; }), M = new THREE.Matrix4(), P = V(), S = V();
  const drops = [0, 1, 2].map(() => mesh(new THREE.SphereGeometry(1, 20, 16), new THREE.MeshStandardMaterial({ color: '#cfeaff', emissive: '#3a7ab0', emissiveIntensity: .5, roughness: .05 }), hero.head, { ink: .5, cast: false })), town = glow('#fff0c8', 2); town.material.depthTest = false; s.add(town);
  const api = { scene: s, hero, pal, tH, tP, lone, earth: er, sta, ropes, hook, fill, stars: st, fl,
    light(at, { sun = [-.5, .45, .75], R = 4, k = 4.6, up = .9, glare = 1, fillAt, fk = 0 } = {}) { SUN.value.set(...sun).normalize(); key.target.position.set(...at); key.position.set(...at).addScaledVector(SUN.value, 25); key.intensity = k; Object.assign(key.shadow.camera, { left: -R, right: R, top: R, bottom: -R }); key.shadow.camera.updateProjectionMatrix(); hemi.intensity = up; api.glare = glare; fill.intensity = fk; if (fillAt) fill.position.set(...fillAt); },
    // тело вращается вокруг груди: c — где грудь
    at(c, yaw = 0, pitch = 0, roll = 0) { Q.setFromEuler(E.set(pitch, yaw, roll, 'YXZ')); const o = V(0, 1, 0).applyQuaternion(Q); return { pos: [c[0] - o.x, c[1] - o.y, c[2] - o.z], yaw, pitch, roll }; },
    legs: (t, k = 0) => ({ FR: [-.15, .16 + wob(t, k) * .05, -.16 + wob(t * .8, k + 2) * .08], FL: [.15, .24 + wob(t, k + 5) * .05, .02 + wob(t * .7, k + 7) * .08], fr: .5, fl: .35 }),
    world: (p, v) => p.root.localToWorld(V(...v)), local: (p, w) => p.root.worldToLocal(w.clone()).toArray(), chest: p => p.spine.localToWorld(V(0, .1, .24)),
    // обломки: q — секунды от удара (меньше нуля — летят издалека)
    wreck(q) { str.visible = q > -.6 && q < 2.2; if (str.visible) for (let i = 0; i < N; i++) { const k = (hash(i * 3.1) * 2.6 - .4), a = q - k, y = 1 + hash(i) * 7, z = -4 + hash(i + 50) * 7, x = -34 * a + 3, l = 1.2 + hash(i + 9) * 2.4; Q.setFromEuler(E.set(0, 0, Math.PI / 2 - .12)); str.setMatrixAt(i, M.compose(P.set(x, y + x * .12, z), Q, S.set(.022, l, .022))); } str.instanceMatrix.needsUpdate = true; sh.visible = q > 0; if (sh.visible) D.forEach((d, i) => { P.copy(d.d).multiplyScalar(d.v * (1 - Math.exp(-q * .9)) * 1.4).add(d.o).add(S.set(.6, 5.3, -1.6)); Q.setFromEuler(E.set(d.a + d.w * q, d.a * 2 + d.w * q * .7, 0)); sh.setMatrixAt(i, M.compose(P, Q, S.set(d.s * 1.5, d.s, d.s * .25))); }); sh.instanceMatrix.needsUpdate = true;
      sta.wings.forEach((w, i) => { const a = Math.max(0, q) * (i < 4 ? 0 : 1), j = i - 4; w.position.copy(w.home); w.rotation.set(0, 0, 0); if (i >= 4) { const u = 1 - Math.exp(-a * .6); w.position.add(V(u * (1 + j * 1.3), u * (j % 2 ? 2.2 : -1.4), u * (j - 1.2) * 1.7)); w.rotation.set(u * (1.4 + j), u * (j % 2 ? 1.8 : -1.1), u * (.7 - j * .5)); } }); fl.forEach((f, i) => { const a = q - i * .22; f.position.set(1.5 + i * 1.6, 5.3 + (i % 2) * .8 - .4, -1.4); f.set(a > 0 && a < .5 ? 5 * (1 - a / .5) ** 2 : 0, 1.6 + a * 5, .6); }); },
    wreckStay(q) { api.wreck(q); str.visible = false; },
    // слеза в невесомости: шарик отрывается от ресниц
    tear(t) { drops.forEach((d, i) => { const k = Math.max(0, t - i * .45); d.visible = k > 0; d.position.set((i % 2 ? -1 : 1) * (.3 + k * .05), -.06 + k * (.1 + i * .03), 1.02 + k * .13); d.scale.setScalar(Math.min(1, k * 4) * (.055 - i * .012) * (1 + .08 * Math.sin(t * 9 + i))); }); },
    // огонёк на ночной Земле: n — место в кадре
    city(n, cam, k, size) { const d = V(n[0], n[1] - .36, -1).normalize(), c = er.position, o = V(...cam).sub(c), b = o.dot(d), D = b * b - o.lengthSq() + 200.4 ** 2, L = -b - Math.sqrt(Math.max(0, D)); town.position.copy(V(...cam)).addScaledVector(d, L); town.set(k, size, .8); },
    reset() { [...ropes, ...drops, str, sh].forEach(x => x.visible = false); [...fl, town].forEach(x => x.set(0)); hook.visible = lone.visible = false; tH.visible = tP.visible = sta.visible = true; tH.set(0); tP.set(0); hero.head.glass.value = pal.head.glass.value = 0; fill.color.set('#8fb8ff'); fill.intensity = 0; api.glare = 1; sta.wings.forEach(w => { w.position.copy(w.home); w.rotation.set(0, 0, 0); }); api.rim(); },
    tick(t, cam) { st.tick(cam); gl.visible = api.glare > 0; gl.tick(cam, api.glare); } };
  lone.visible = hook.visible = false; api.rim = () => { RIM.value.set('#5f9cff'); RIMK.value = .9; }; return api;
}
