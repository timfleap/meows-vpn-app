// Огонь, дым, небо, вода, свечение, искры — всё от времени t.
import { THREE, NOISE, lerp, rng, tex } from './kit.js';
const shader = (frag, uniforms, o = {}) => new THREE.ShaderMaterial({
  uniforms: { t: { value: 0 }, ...uniforms }, transparent: true, depthWrite: false, ...o,
  vertexShader: 'varying vec2 u;varying vec3 w;void main(){u=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader: `uniform float t;varying vec2 u;varying vec3 w;${NOISE}${frag}`,
});
export function fire(w, h, seed = 0) {
  const m = shader(`uniform float s;void main(){float n=fbm(vec2(u.x*4.+s,u.y*2.6-t*1.9));float n2=fbm(vec2(u.x*9.-s,u.y*5.-t*3.));
    float edge=1.-abs(u.x*2.-1.);float v=n*.75+n2*.45-u.y*.95+edge*.42-.16;v*=smoothstep(0.,.18,edge);
    float a=smoothstep(.12,.34,v);vec3 c=mix(vec3(.75,.12,.02),vec3(1.,.45,.08),smoothstep(.15,.42,v));c=mix(c,vec3(1.,.86,.42),smoothstep(.4,.75,v));
    gl_FragColor=vec4(c*1.15,a*smoothstep(0.,.14,u.y+n*.06-.03));}`, { s: { value: seed * 7.3 } }, { side: THREE.DoubleSide });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.geometry.translate(0, h / 2, 0);
  o.tick = (t, cam) => { m.uniforms.t.value = t + seed; o.rotation.y = Math.atan2(cam.position.x - o.getWorldPosition(P).x, cam.position.z - P.z) - (o.parent?.rotation.y || 0); };
  return o;
}
const P = new THREE.Vector3();
const puffs = [1, 2, 3].map(s => tex(128, 128, (g, w, h) => {
  const r = rng(s * 991);
  for (let i = 0; i < 46; i++) {
    const a = r() * 6.28, d = r() * 34, R = 12 + r() * 20, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d;
    const q = g.createRadialGradient(x, y - 4, 0, x, y, R), v = 150 + r() * 105 | 0;
    q.addColorStop(0, `rgba(${v},${v},${v},.34)`); q.addColorStop(1, 'rgba(120,120,120,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h);
  }
}));
export function smoke({ n = 34, h = 60, w = 6, grow = 16, drift = [18, 0], hot = '#e0672a', cold = '#2a2430', speed = .055, alpha = .8, seed = 3 }) {
  const o = new THREE.Group(), r = rng(seed * 77 + 5), A = new THREE.Color(hot), B = new THREE.Color(cold);
  const ps = Array.from({ length: n }, (_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffs[i % 3], transparent: true, depthWrite: false }));
    s.u = [(i + r() * .6) / n, r() - .5, r() - .5, r() * 6, .7 + r() * .6]; o.add(s); return s;
  });
  o.tick = t => ps.forEach(s => {
    const [a, x, z, rot, sc] = s.u, k = (a + t * speed) % 1, e = k ** .85;
    s.position.set(x * w * (1 + k * 2.4) + drift[0] * k * k, e * h, z * w * (1 + k * 2) + drift[1] * k * k);
    s.scale.setScalar(lerp(w * .8, grow, k) * sc * 1.5); s.material.rotation = rot + t * .12 * (rot > 3 ? 1 : -1);
    s.material.color.copy(A).lerp(B, Math.min(1, k * 2.3)); s.material.opacity = alpha * Math.min(1, k * 9) * (1 - k) ** .7;
  });
  return o;
}
const glowTex = tex(128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.3, 'rgba(255,255,255,.36)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
export function glow(color, size, x = 0, y = 0, z = 0, opacity = .8) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  s.scale.setScalar(size); s.position.set(x, y, z); return s;
}
export function sky(top, mid, low, fireDir = null) { // fireDir — где на небе зарево
  const m = shader(`uniform vec3 a,b,c,f;uniform float k;void main(){vec3 d=normalize(w-cameraPosition);float y=clamp(d.y,0.,1.);
    vec3 q=mix(c,b,smoothstep(0.,.22,y));q=mix(q,a,smoothstep(.15,.7,y));vec2 p=d.xz/(d.y+.28);
    float n=fbm(p*1.5+t*.03);float g=k*pow(max(dot(d,f),0.),5.);q=mix(q,mix(vec3(.07,.05,.09),vec3(.85,.33,.1),n*.9),g*.8);
    q+=(n-.5)*.09*smoothstep(0.,.25,y);gl_FragColor=vec4(q,1.);}`,
    { a: { value: new THREE.Color(top) }, b: { value: new THREE.Color(mid) }, c: { value: new THREE.Color(low) }, f: { value: new THREE.Vector3(...(fireDir || [0, 1, 0])).normalize() }, k: { value: fireDir ? 1 : 0 } },
    { side: THREE.BackSide, transparent: false });
  const o = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 16), m); o.tick = (t, cam) => { m.uniforms.t.value = t; o.position.copy(cam.position); }; return o;
}
export function water(w, d, base, shine, src = [0, 0], amt = 1) { // src — xz источника отражения
  const m = shader(`uniform vec3 a,b;uniform vec2 s;uniform float k;void main(){vec2 p=w.xz;float n=fbm(vec2(p.x*.16,p.y*.55)+vec2(t*.2,t*.35));
    float r=fbm(vec2(p.x*.5,p.y*1.6)-vec2(t*.3,t*.5));float dx=abs(p.x-s.x)/(9.+abs(p.y-s.y)*.35);float g=exp(-dx*dx)*smoothstep(.42,.62,r)*k;
    float far=smoothstep(30.,220.,length(w-cameraPosition));vec3 q=a*(.55+n*.9);q=mix(q,b,g);q=mix(q,a*1.5,far*.5);gl_FragColor=vec4(q,1.);}`,
    { a: { value: new THREE.Color(base) }, b: { value: new THREE.Color(shine) }, s: { value: new THREE.Vector2(...src) }, k: { value: amt } }, { transparent: false, depthWrite: true });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); o.rotation.x = -Math.PI / 2; o.tick = t => { m.uniforms.t.value = t; }; return o;
}
export function embers(n, area, color = '#ff9a3d', up = 1, size = .09) {
  const r = rng(n * 13 + 1), g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), s = Array.from({ length: n }, () => [r(), r(), r(), r()]);
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const o = new THREE.Points(g, new THREE.PointsMaterial({ color, size, transparent: true, opacity: .9, depthWrite: false, fog: false })); o.frustumCulled = false;
  o.tick = t => { s.forEach(([x, y, z, q], i) => { const k = (y + t * (.05 + q * .08) * Math.abs(up)) % 1; p[i * 3] = (x - .5) * area[0] + Math.sin(t * 1.3 + q * 20) * .7; p[i * 3 + 1] = (up > 0 ? k : 1 - k) * area[1]; p[i * 3 + 2] = (z - .5) * area[2]; }); g.attributes.position.needsUpdate = true; };
  return o;
}
