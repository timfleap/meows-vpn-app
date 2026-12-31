// Объёмный герой: рисованные слои натянуты на формы из карт высот (relief.py). Поворачивается по-настоящему, свет ходит по лицу.
import { THREE } from '../../soft3d/parts.js';
import { clamp, layer } from './cam.js';
const url = n => new URL(`../art/${n}`, import.meta.url).href, img = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url(n); });
const S = 1100, R = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); R.setSize(S * 1.5, S * 1.5, false); R.setClearColor(0, 0); R.outputColorSpace = THREE.LinearSRGBColorSpace;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, 100, 9000), U = { key: { value: new THREE.Vector3(-.5, .6, .7) }, kc: { value: new THREE.Color('#fff') }, ka: { value: .6 }, rim: { value: new THREE.Color('#ff9a50') } };
const VS = 'varying vec2 u; varying vec3 N,V; void main(){ u=uv; N=normalize(normalMatrix*normal); vec4 q=modelViewMatrix*vec4(position,1.); V=normalize(-q.xyz); gl_Position=projectionMatrix*q; }';
const FS = `uniform sampler2D t; uniform vec3 key,kc,rim; uniform float ka; varying vec2 u; varying vec3 N,V; void main(){ vec4 c=texture2D(t,u); if(c.a<.45) discard; vec3 n=normalize(N); if(!gl_FrontFacing) n=-n; float d=dot(n,normalize(key)), k=smoothstep(-.35,.85,d); float f=pow(1.-max(0.,dot(n,V)),2.6); vec3 h=normalize(normalize(key)+V); float s=pow(max(0.,dot(n,h)),26.);
  vec3 o=c.rgb*(mix(vec3(.5,.55,.78),kc*1.55,k*ka+(1.-ka)*.5))+kc*s*.10*ka+rim*f*smoothstep(.0,.8,n.x)*.42*(.3+c.rgb); gl_FragColor=vec4(o,1.); }`;
async function shell(n, cx, tex) { // cx — ось поворота по x
  const [a, h] = await Promise.all([img(tex || n + '.webp'), img(n + '-h.png')]), q = layer(512, 512, g => g.drawImage(h, 0, 0)).getContext('2d').getImageData(0, 0, 512, 512).data, G = new THREE.PlaneGeometry(1024, 1024, 255, 255), p = G.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 512, y = 512 - p.getY(i), j = (Math.min(511, Math.round(y / 2)) * 512 + Math.min(511, Math.round(x / 2))) * 4; p.setXYZ(i, x - cx, 1000 - y, q[j] + q[j + 1] / 256 - 40); } G.computeVertexNormals();
  const mk = i => { const t = new THREE.Texture(i); t.needsUpdate = true; t.anisotropy = 8; t.generateMipmaps = true; return new THREE.ShaderMaterial({ uniforms: { ...U, t: { value: t } }, vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide }); }; const m = new THREE.Mesh(G, mk(a)); m.userData.mk = mk; return m; }
const CX = { front: 527, back: 529, side: 512 }, M = {}; for (const [n, c] of [['front-head', 527], ['fear-head', 525], ['back-head', 529], ['side-head', 512], ['front-body', 527], ['back-body', 529], ['side-body', 470]]) M[n] = await shell(n, c);
const HEAD = new THREE.Group(), BODY = new THREE.Group(), NY = 678; scene.add(HEAD, BODY); for (const [n, m] of Object.entries(M)) { const h = n.endsWith('head'); (h ? HEAD : BODY).add(m); if (h) m.position.y = -NY; if (n.startsWith('back')) m.rotation.y = Math.PI; if (n.startsWith('side')) m.rotation.y = -Math.PI / 2; }
let shutM; export const setShut = c => { shutM = M['front-head'].userData.mk(c); }; const openM = M['front-head'].material;
// yaw: 0 — лицом, π/2 — вправо, π — спиной; hy — поворот головы отдельно от тела; pitch — кивок
export function volume(g, T, { yaw = 0, hy = 0, pitch = 0, tilt = 0, face = '', blink = 0, s = 1, hs = 1.26, key = [-.5, .6, .7], kc = '#e8f0ff', ka = .7, rim = '#ff9a50', sway = 1 } = {}) {
  const br = Math.sin(T * 2.1) * sway, pick = (y, h) => { const a = Math.abs(Math.atan2(Math.sin(y), Math.cos(y))); return a < .8 ? 'front' : a > 2.15 ? 'back' : 'side'; }, hv = pick(yaw + hy), bv = pick(yaw);
  for (const [n, m] of Object.entries(M)) { const [v, p] = n.split('-'); m.visible = p === 'head' ? (hv === 'front' ? v === (face || 'front') : v === hv) : v === bv; } M['front-head'].material = blink && shutM ? shutM : openM;
  HEAD.position.set(0, NY + br * 3.6 * 1, 0); HEAD.scale.setScalar(hs); HEAD.rotation.set(pitch, yaw + hy + Math.sin(T * .9) * .03 * sway, tilt + Math.sin(T * 1.3) * .012 * sway, 'YXZ'); BODY.rotation.y = yaw; BODY.scale.set(1 + br * .003, 1 + br * .006, 1 + br * .01);
  U.key.value.set(...key); U.kc.value.set(kc).convertLinearToSRGB(); U.ka.value = ka; U.rim.value.set(rim).convertLinearToSRGB(); cam.position.set(0, 560, 3119); cam.lookAt(0, 560, 0); R.render(scene, cam);
  g.save(); g.scale(s, s); g.drawImage(R.domElement, -550, -1110, 1100, 1100); g.restore(); }
// ниже среза робы — тянем нижнюю полоску, чтобы фигура уходила за край кадра
const wrap = layer(1650, 1650, () => {}), wx = wrap.getContext('2d'); export function volumeFull(g, T, o) { const s = o.s || 1; volume(g, T, o); wx.clearRect(0, 0, 1650, 1650); wx.drawImage(R.domElement, 0, 0); g.save(); g.scale(s, s); g.drawImage(wrap, 0, 1605, 1650, 8, -550, -40, 1100, 900); g.restore(); }
