// База: математика, случайность, текстуры, материалы.
import * as THREE from 'three';
export { THREE };
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = k => (k = clamp(k), k * k * (3 - 2 * k));
export const ease = (t, a, b) => smooth((t - a) / (b - a));
export const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
export function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }

export function tex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h, rng(w * 7 + h));
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
export const speckle = (base, n = 2600, amp = 26) => (g, w, h, r) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    const v = r() < .5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${r() * amp / 255})`;
    const s = 1 + r() * 5; g.fillRect(r() * w, r() * h, s, s * .7);
  }
};
export const planks = (base, step = 32) => (g, w, h, r) => {
  speckle(base, 900)(g, w, h, r);
  for (let y = 0; y < h; y += step) {
    g.fillStyle = `rgba(255,255,255,${r() * .06})`; g.fillRect(0, y, w, step);
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, y, w, 3);
    g.fillRect(r() * w, y, 2, step);
  }
};
export const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .9, ...o });
export const mat = (map, o = {}) => new THREE.MeshStandardMaterial({ map, roughness: .92, ...o });
export const flat = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });

export function box(w, h, d, m, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o;
}
export function cyl(r1, r2, h, m, x = 0, y = 0, z = 0, seg = 16) {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o;
}
export function inst(geo, m, list) { // [x,y,z, rotY, sx,sy,sz]
  const o = new THREE.InstancedMesh(geo, m, list.length), d = new THREE.Object3D();
  list.forEach(([x, y, z, ry = 0, sx = 1, sy = sx, sz = sx], i) => { d.position.set(x, y, z); d.rotation.set(0, ry, 0); d.scale.set(sx, sy, sz); d.updateMatrix(); o.setMatrixAt(i, d.matrix); });
  o.castShadow = o.receiveShadow = true; o.frustumCulled = false; return o;
}
export const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}`;
