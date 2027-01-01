// Материалы: мягкий «крашеный» свет, холодный или тёплый ободок по краю и чернильный контур вывернутой оболочкой.
import { THREE } from './util.js';
import { tex } from './tex.js';
export const RIM = { value: new THREE.Color('#5a7cff') }, RIMK = { value: .5 }, VIEW = { value: new THREE.Vector2(1080, 1920) }, INKW = { value: 1 };
export function paint(mat, rim = 1) {
  mat.onBeforeCompile = s => {
    s.uniforms.rimC = RIM; s.uniforms.rimK = RIMK;
    s.fragmentShader = 'uniform vec3 rimC; uniform float rimK;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `float rr = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.6); outgoingLight += rimC * rr * rimK * ${rim.toFixed(2)} * (.35 + .65 * diffuseColor.rgb);\n#include <opaque_fragment>`);
  }; mat.customProgramCacheKey = () => 'rim' + rim; return mat;
}
// m('#a33', 'cloth', { k: повтор рисунка, b: сила рельефа, r: шероховатость, v: цвет из вершин, rim })
export function m(c, t, { k = 1, ky = k, b = 1, r = .85, metal = 0, v = false, rim = 1, glow = 0, side = THREE.FrontSide } = {}) {
  const o = { color: c, roughness: r, metalness: metal, vertexColors: v, side }; if (glow) { o.emissive = new THREE.Color(c); o.emissiveIntensity = glow; }
  if (t) { const T = tex(t), f = q => { if (k === 1 && ky === 1) return q; const n = q.clone(); n.repeat.set(k, ky); n.needsUpdate = true; return n; }; o.map = f(T.map); o.bumpMap = f(T.bump); o.bumpScale = b; }
  return paint(new THREE.MeshStandardMaterial(o), rim);
}
export const lamp = (c, k = 2, map) => { const x = new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), map: map ?? null }); return x; };
const hull = {};
const hullMat = w => hull[w] ??= new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { view: VIEW, ink: INKW, w: { value: w } }, vertexShader: 'uniform vec2 view; uniform float w, ink; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); vec3 n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * p; float d = max(.2, -p.z); vec2 q = (projectionMatrix * vec4(n, 0.)).xy; float l = length(q); if (l > 1e-4) gl_Position.xy += q / l * clamp(w * ink * 13. / d, 1.1, 6.5) * 2. / view * gl_Position.w; gl_Position.z += .0006 * gl_Position.w; }', fragmentShader: 'void main(){ gl_FragColor = vec4(.012, .007, .016, 1.); }' });
// Предмет с тенью и контуром
export function mesh(geo, mat, parent, { ink = 1, cast = true, recv = true, pos, rot, scale } = {}) {
  const o = new THREE.Mesh(geo, mat); o.castShadow = cast; o.receiveShadow = recv; if (ink) { const h = new THREE.Mesh(geo, hullMat(ink)); h.frustumCulled = false; o.add(h); } if (pos) o.position.set(...pos); if (rot) o.rotation.set(...rot); if (scale !== undefined) Array.isArray(scale) ? o.scale.set(...scale) : o.scale.setScalar(scale); parent?.add(o); return o;
}
