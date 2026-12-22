// Силуэты людей и кот: шарнирная кукла из капсул, контур света по краю.
import { THREE, lerp } from './kit.js';
const silhouette = new THREE.ShaderMaterial({
  fog: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { base: { value: new THREE.Color('#0e111d') }, rim: { value: new THREE.Color('#ff9550') }, dir: { value: new THREE.Vector3(0, .3, -1) }, k: { value: 1 } }]),
  vertexShader: `varying vec3 n;varying vec3 v;varying vec3 wn;
#include <fog_pars_vertex>
    void main(){vec4 mvPosition=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);wn=normalize(mat3(modelMatrix)*normal);v=normalize(-mvPosition.xyz);gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`,
  fragmentShader: `uniform vec3 base,rim,dir;uniform float k;varying vec3 n;varying vec3 v;varying vec3 wn;
#include <fog_pars_fragment>
    void main(){float f=pow(1.-max(dot(normalize(n),v),0.),3.2);float l=max(dot(normalize(wn),normalize(dir)),0.);gl_FragColor=vec4(base+rim*f*l*k+rim*l*.035*k,1.);
    #include <colorspace_fragment>
    #include <fog_fragment>
    }`,
});
export const setRim = (color, dir, k = 1) => { silhouette.uniforms.rim.value.set(color); silhouette.uniforms.dir.value.set(...dir); silhouette.uniforms.k.value = k; };
const G = {}; const geo = (k, f) => (G[k] ||= f());
const mesh = (g, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(g, silhouette); m.position.set(x, y, z); m.castShadow = true; return m; };
const limb = (r, l) => { const j = new THREE.Group(); j.add(mesh(geo(`c${r},${l}`, () => new THREE.CapsuleGeometry(r, l - r, 4, 10)), 0, -l / 2, 0)); return j; };
const joint = (p, x, y, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };

export function person({ hat = 'cap', coat = false, scale = 1 } = {}) {
  const root = new THREE.Group(), hips = joint(root, 0, .92), torso = joint(hips, 0, 0), J = { root, hips, torso };
  const body = mesh(geo('torso', () => new THREE.CapsuleGeometry(.17, .34, 5, 12)), 0, .31, 0); body.scale.set(1.14, 1, .78); torso.add(body);
  const pel = mesh(geo('pelvis', () => new THREE.SphereGeometry(.17, 14, 10)), 0, .02, 0); pel.scale.set(1.08, .95, .8); hips.add(pel);
  for (const x of [-1, 1]) { const q = mesh(geo('delt', () => new THREE.SphereGeometry(.082, 10, 8)), x * .19, .49, 0); torso.add(q); }
  if (!coat && hat !== 'lady') torso.add(mesh(geo('jacket', () => new THREE.CylinderGeometry(.185, .225, .42, 14)), 0, .04, 0));
  if (coat) torso.add(mesh(geo('coat', () => new THREE.CylinderGeometry(.19, .3, .62, 14)), 0, -.12, 0));
  J.head = joint(torso, 0, .62); J.head.add(mesh(geo('neck', () => new THREE.CylinderGeometry(.055, .07, .14, 8)), 0, -.02, .01));
  const skull = mesh(geo('head', () => new THREE.SphereGeometry(.115, 16, 14)), 0, .14, .02); skull.scale.set(.88, 1.14, 1); J.head.add(skull);
  if (hat === 'cap') { J.head.add(mesh(geo('cap', () => new THREE.CylinderGeometry(.135, .118, .075, 16)), 0, .25, 0)); J.head.add(mesh(geo('peak', () => new THREE.BoxGeometry(.17, .015, .11)), 0, .222, .13)); }
  if (hat === 'bowler') { J.head.add(mesh(geo('brim', () => new THREE.CylinderGeometry(.18, .18, .015, 18)), 0, .21, 0)); const d = mesh(geo('dome', () => new THREE.SphereGeometry(.12, 14, 10)), 0, .23, 0); J.head.add(d); }
  if (hat === 'lady') { J.head.add(mesh(geo('ladyhat', () => new THREE.CylinderGeometry(.1, .22, .09, 18)), 0, .23, 0)); torso.add(mesh(geo('skirt', () => new THREE.CylinderGeometry(.17, .36, .86, 16)), 0, -.42, 0)); }
  for (const [s, k] of [[-1, 'L'], [1, 'R']]) {
    J['arm' + k] = limb(.058, .3); J['arm' + k].position.set(s * .22, .5, 0); torso.add(J['arm' + k]);
    J['fore' + k] = limb(.05, .29); J['fore' + k].position.y = -.29; J['arm' + k].add(J['fore' + k]);
    J['leg' + k] = limb(.092, .45); J['leg' + k].position.set(s * .1, 0, 0); hips.add(J['leg' + k]);
    J['shin' + k] = limb(.07, .44); J['shin' + k].position.y = -.44; J['leg' + k].add(J['shin' + k]);
    J['shin' + k].add(mesh(geo('foot', () => new THREE.BoxGeometry(.1, .075, .26)), 0, -.44, .06));
  }
  root.scale.setScalar(scale); return Object.assign(root, { J });
}
const legs = (J, ph, swing, bend) => ['L', 'R'].forEach((k, i) => {
  const p = ph + i * Math.PI; J['leg' + k].rotation.x = -Math.sin(p) * swing - swing * .12; J['shin' + k].rotation.x = Math.max(0, Math.cos(p + .35)) * bend + .06;
});
export function run(o, t, sp = 1, lean = .3) {
  const J = o.J, ph = t * 9.6 * sp; legs(J, ph, .92, 1.75); J.torso.rotation.x = lean; J.hips.position.y = .9 + Math.abs(Math.sin(ph)) * .07; J.head.rotation.x = -lean * .7;
  ['L', 'R'].forEach((k, i) => { const p = ph + i * Math.PI; J['arm' + k].rotation.x = Math.sin(p) * .95; J['fore' + k].rotation.x = -1.45; });
}
export function walk(o, t, sp = 1, lean = .05) {
  const J = o.J, ph = t * 5.6 * sp; legs(J, ph, .46, .85); J.torso.rotation.x = lean; J.hips.position.y = .905 + Math.abs(Math.sin(ph)) * .025;
  ['L', 'R'].forEach((k, i) => { const p = ph + i * Math.PI; J['arm' + k].rotation.x = Math.sin(p) * .42; J['fore' + k].rotation.x = -.22; });
}
export function stand(o, t, seed = 0) {
  const J = o.J; J.torso.rotation.x = .02 + Math.sin(t * 1.3 + seed) * .012; J.torso.rotation.y = Math.sin(t * .5 + seed * 3) * .07; J.head.rotation.x = -.12; J.head.rotation.y = Math.sin(t * .7 + seed * 5) * .2;
  J.armL.rotation.set(.04, 0, -.09); J.armR.rotation.set(.04, 0, .09); J.foreL.rotation.x = J.foreR.rotation.x = -.15; J.legL.rotation.z = -.04; J.legR.rotation.z = .04;
}
export function point(o, k) { o.J.armR.rotation.set(lerp(.04, -1.5, k), 0, .15); o.J.foreR.rotation.x = lerp(-.15, -.05, k); }
export function sit(o, t, tap = 0) {
  const J = o.J; J.hips.position.y = .52; J.legL.rotation.x = J.legR.rotation.x = -1.5; J.shinL.rotation.x = 1.42; J.shinR.rotation.x = 1.55;
  J.torso.rotation.x = .24 + Math.sin(t * 1.7) * .012; J.head.rotation.x = .22; J.armL.rotation.set(-.62, 0, .12); J.foreL.rotation.x = -.95; J.armR.rotation.set(-.72, 0, -.06); J.foreR.rotation.x = -.8 + tap * .1;
}
export function hand() { // кисть с предплечьем, опорная точка — кончики пальцев
  const o = new THREE.Group(), f = geo('finger', () => new THREE.CapsuleGeometry(.0095, .055, 4, 8)); for (let i = 0; i < 4; i++) { const m = mesh(f, -.026 + i * .018, .022 + (i === 0 || i === 3 ? .004 : 0), .022); m.rotation.x = .75; o.add(m); }
  const p = mesh(geo('palm', () => new THREE.SphereGeometry(.043, 16, 12)), 0, .055, .072); p.scale.set(1.05, .6, 1.25); o.add(p); const th = mesh(f, -.045, .03, .06); th.rotation.set(.5, 0, .5); o.add(th);
  const a = mesh(geo('farm', () => new THREE.CylinderGeometry(.032, .06, .42, 14)), .03, .085, .31); a.rotation.set(Math.PI / 2 + .1, 0, -.12); o.add(a); const c = mesh(geo('cuff', () => new THREE.CylinderGeometry(.045, .05, .05, 14)), .008, .066, .135); c.rotation.set(Math.PI / 2 + .1, 0, -.12); o.add(c); return o;
}
export function cat(eye = '#8dff2a') {
  const o = new THREE.Group(), b = mesh(geo('catb', () => new THREE.SphereGeometry(.13, 16, 12)), 0, .15, 0); b.scale.set(.85, 1.25, 1); o.add(b);
  const h = joint(o, 0, .36, .05); const s = mesh(geo('cath', () => new THREE.SphereGeometry(.09, 16, 12))); s.scale.set(1.08, .92, .95); h.add(s);
  for (const x of [-1, 1]) {
    const e = mesh(geo('ear', () => new THREE.ConeGeometry(.036, .085, 4)), x * .055, .095, 0); e.rotation.z = -x * .25; h.add(e);
    const y = new THREE.Mesh(geo('eye', () => new THREE.SphereGeometry(.021, 10, 8)), new THREE.MeshBasicMaterial({ color: eye, fog: false, toneMapped: false })); y.position.set(x * .037, .012, .078); y.scale.set(1, .8, .5); h.add(y);
    o.add(mesh(geo('paw', () => new THREE.CapsuleGeometry(.026, .12, 3, 8)), x * .045, .08, .1));
  }
  o.tail = joint(o, 0, .06, -.1); for (let i = 0; i < 7; i++) o.tail.add(mesh(geo('tail', () => new THREE.SphereGeometry(.028, 8, 6)), Math.sin(i * .42) * .1 + i * .035, i * .012, -.02 * i));
  o.headJ = h; return o;
}
