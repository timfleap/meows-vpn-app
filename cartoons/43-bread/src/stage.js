// Две сцены: кафе сейчас и комната тогда. Герои, хлеб, платок и то, что с ними можно делать.
import { THREE, V, wob } from '../../world3d/util.js';
import { RIM, RIMK, mesh } from '../../world3d/mat.js';
import { person } from '../../world3d/person.js';
import { phone } from '../../42-three-flashes/src/props.js';
import { cafe } from './cafe.js';
import { room } from './room.js';
import { rig } from './rig.js';
import { GRAN, GREEN, KID, MUM1, MUM2, RED, YELLOW } from './cast.js';
import { bun, chunk, crumbs, hanky, medal, slice } from './props.js';
const tears = s => { const d = [0, 1].map(() => mesh(new THREE.SphereGeometry(1, 18, 14), new THREE.MeshStandardMaterial({ color: '#d8efff', emissive: '#4a86b8', emissiveIntensity: .5, roughness: .05 }), s, { ink: .4, cast: false })), off = () => d.forEach(o => { o.visible = false; s.add(o); }); off(); const f = (P, t, t0, i = 0, sd = 1) => { const k = Math.max(0, t - t0), y = -.09 - Math.min(.34, k * .2), x = .35 - k * .02, o = d[i]; P.head.add(o); o.visible = k > 0; o.position.set(x * sd, y, Math.sqrt(1 - x * x - y * y) * .985); o.scale.set(.036, .05 + k * .01, .026); }; f.off = off; return f; };
const base = (s, rest) => ({ scene: s, light: rig(s), drop: tears(s), shake: (t, k = .008) => [wob(t * 1.1, 1) * k, wob(t * 1.3, 5) * k, wob(t * .9, 9) * k], rest: [], put(o, p, r = [0, 0, 0], k = 1) { o.visible = true; o.position.set(...(p.isVector3 ? p.toArray() : p)); o.rotation.set(...r); o.scale.setScalar(k); return o; }, ...rest });
const hide = l => l.forEach(o => { if (o.pose) o.pose({ show: false }); else o.visible = false; });
export function now() {
  const s = new THREE.Scene(), c = cafe(); s.add(c.g); s.background = new THREE.Color('#0c1230'); const P = { gran: person(GRAN, s), red: person(RED, s), green: person(GREEN, s), yellow: person(YELLOW, s), mum: person(MUM1, s), kid: person(KID, s) }; P.kid.root.scale.setScalar(.72); const md = medal(); md.position.set(.085, .36, .168); md.rotation.set(-.1, .28, 0); md.scale.setScalar(1.15); P.gran.spine.add(md);
  const o = { bun: bun(.105), big: chunk(.215, 1), small: chunk(.14, 4), cr: crumbs(12, .055), fly: crumbs(16, .1, '#ffe0a8', 7), hk: hanky(.34), ph: phone(null), ph2: phone(null, '#c83a5a'), piece: chunk(.07, 2) }; s.add(...Object.values(o));
  return base(s, { ...P, ...o, c, medal: md, phones: [o.ph, o.ph2], reset() { hide([...Object.values(P), ...Object.values(o)]); md.gl.set(0); c.glass.material.opacity = .25; RIM.value.set('#ffb98a'); RIMK.value = .35; this.drop.off(); }, tick: t => c.tick(t) });
}
export function then() {
  const s = new THREE.Scene(), r = room(); s.add(r.g); s.background = new THREE.Color('#0a0e18'); const P = { mum1: person(MUM1, s), mum2: person(MUM2, s), kid: person(KID, s) }; P.kid.root.scale.setScalar(.72);
  const o = { big: slice(.13, .05, .09), small: slice(.075, .046, .07), cr: crumbs(9, .045, '#9a6a40', 2), hk: hanky(.3), dish: null }; delete o.dish; const saved = Array.from({ length: 7 }, (_, i) => slice(.07, .04, .06)); s.add(...Object.values(o), ...saved);
  return base(s, { ...P, ...o, saved, r, reset() { hide([...Object.values(P), ...Object.values(o), ...saved]); RIM.value.set('#7fa4ff'); RIMK.value = .5; this.drop.off(); }, tick() {} });
}
