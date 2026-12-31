// «Рисованное 3D»: объёмная модель, закрашенная как картинка — две ступени тени, мазки, чернильный контур вывернутой оболочкой.
import * as THREE from './lib/three.module.min.js';
export { THREE };
export const INK = '#3b1b46', col = c => new THREE.Color().setStyle(c, THREE.LinearSRGBColorSpace);
export const NOISE = `
float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.5453); }
float vn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ return vn(p)*.55+vn(p*2.1)*.3+vn(p*4.3)*.15; }`;
export const mat = (uniforms, vertexShader, fragmentShader, o = {}) => new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader: NOISE + fragmentShader, ...o });
const SV = `varying vec3 P, N, V; uniform float hull; void main(){ P=position; vec3 q=position+normal*hull; N=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.); }`;
export const plain = (c, d = c) => mat({ hull: { value: 0 }, c: { value: col(c) }, d: { value: col(d) } }, SV, `varying vec3 P,N; uniform vec3 c,d; void main(){ float k=smoothstep(-.05,.2,dot(normalize(N),normalize(vec3(-.4,.8,.5)))); gl_FragColor=vec4(mix(d,c,k),1.); }`);
export const hull = (w, c = INK) => mat({ hull: { value: w }, c: { value: col(c) } }, SV, `uniform vec3 c; void main(){ gl_FragColor=vec4(c,1.); }`, { side: THREE.BackSide });
export function stage(W, H) { // ортокамера: единица = пиксель, y вниз, как на холсте
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setSize(W, H, false); r.setClearColor(0, 0); const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(0, W, 0, -H, -4000, 4000); cam.position.z = 1; return { scene, draw(g) { r.render(scene, cam); g.drawImage(r.domElement, 0, 0); } };
}
export const keys = (K, t) => { // плавная кривая через точки [время, значение]
  if (t <= K[0][0]) return K[0][1]; const n = K.length - 1; if (t >= K[n][0]) return K[n][1]; let i = 0; while (t > K[i + 1][0]) i++; const [a, p] = K[i], [b, q] = K[i + 1], m = j => j <= 0 || j >= n ? 0 : (K[j][1] - K[j - 1][1]) * (K[j + 1][1] - K[j][1]) <= 0 ? 0 : (K[j + 1][1] - K[j - 1][1]) / (K[j + 1][0] - K[j - 1][0]), d = b - a, k = (t - a) / d, k2 = k * k, k3 = k2 * k; return p * (2 * k3 - 3 * k2 + 1) + m(i) * d * (k3 - 2 * k2 + k) + q * (3 * k2 - 2 * k3) + m(i + 1) * d * (k3 - k2);
};
