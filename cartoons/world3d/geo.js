// Сборка форм: слияние, «оболочка» вокруг головы (волосы, шапки, борода), неподвижные здания одним куском.
import { THREE, sat } from './util.js';
import { mesh } from './mat.js';
export function merge(list) {
  let n = 0, q = 0; list.forEach(g => { n += g.attributes.position.count; q += g.index ? g.index.count : g.attributes.position.count; });
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), C = new Float32Array(n * 3).fill(1), I = new Uint32Array(q); let o = 0, k = 0;
  for (const g of list) { const a = g.attributes, c = a.position.count; P.set(a.position.array, o * 3); N.set(a.normal.array, o * 3); if (a.uv) U.set(a.uv.array, o * 2); if (a.color) C.set(a.color.array, o * 3); if (g.index) for (let i = 0; i < g.index.count; i++) I[k++] = g.index.array[i] + o; else for (let i = 0; i < c; i++) I[k++] = i + o; o += c; }
  const g = new THREE.BufferGeometry(), at = (s, a, z) => g.setAttribute(s, new THREE.BufferAttribute(a, z)); at('position', P, 3); at('normal', N, 3); at('uv', U, 2); at('color', C, 3); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
}
// Сфера, где радиус зависит от направления: f(x, y, z, a) -> радиус; a — угол от лица (0 спереди, ±π сзади)
export function shell(f, w = 72, h = 48) { const g = new THREE.SphereGeometry(1, w, h), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = f(x, y, z, Math.atan2(x, z)); p.setXYZ(i, x * r, y * r, z * r); } g.computeVertexNormals(); return g; }
export const edge = (m, w = .1) => { const k = sat(m / w); return k * k * (3 - 2 * k); };
// Снежная шапка w × h × d, низ в начале координат
export const snowGeo = (w, h, d) => { const g = new THREE.SphereGeometry(1, 18, 7, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position, q = (v, e) => Math.sign(v) * Math.abs(v) ** e; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setXYZ(i, q(x, .45) * w / 2 * (1 + .03 * Math.sin(i * 1.7)), Math.abs(p.getY(i)) ** .7 * h * (1 + .14 * Math.sin(x * 7 + z * 5 + w * 9)), q(z, .45) * d / 2); } g.computeVertexNormals(); return g; };
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
export class Build {
  constructor() { this.parts = new Map(); this.at = new THREE.Matrix4(); }
  // geo с мировой развёрткой: рисунок одинаковой крупности на всех стенах, us метров на повтор
  add(mat, geo, x = 0, y = 0, z = 0, { rot = [0, 0, 0], scale = [1, 1, 1], us = 2, keep = false } = {}) {
    const g = geo.clone(); g.applyMatrix4(M.compose(new THREE.Vector3(x, y, z), Q.setFromEuler(E.set(...rot)), new THREE.Vector3(...scale)));
    if (!keep) { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const a = Math.abs(n.getX(i)), b = Math.abs(n.getY(i)), c = Math.abs(n.getZ(i)), X = p.getX(i), Y = p.getY(i), Z = p.getZ(i); b > a && b > c ? u.setXY(i, X / us, Z / us) : a > c ? u.setXY(i, Z / us, Y / us) : u.setXY(i, X / us, Y / us); } }
    g.applyMatrix4(this.at); if (!this.parts.has(mat)) this.parts.set(mat, []); this.parts.get(mat).push(g); return this;
  }
  box(mat, x, y, z, w, h, d, o) { return this.add(mat, new THREE.BoxGeometry(w, h, d), x, y, z, o); }
  snow(mat, x, y, z, w, h, d) { return this.add(mat, snowGeo(w, h, d), x, y, z); }
  done(parent, o = {}) { const r = []; for (const [mat, l] of this.parts) r.push(mesh(merge(l), mat, parent, { ink: 0, cast: !mat.isMeshBasicMaterial, ...o })); return r; }
}
