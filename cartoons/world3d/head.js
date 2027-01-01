// Голова: лицо, нос, уши, волосы, борода, шапки. Радиус головы — 1.
import { THREE, sat, lerp } from './util.js';
import { m, mesh, paint } from './mat.js';
import { shell, edge } from './geo.js';
import { face } from './face.js';
const abs = Math.abs, sin = Math.sin, ss = (x, a, b) => { const k = sat((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const headGeo = (() => { let g; return () => g ??= (() => { const q = new THREE.SphereGeometry(1, 64, 48), p = q.attributes.position, u = q.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), l = Math.hypot(x, y) || 1, k = z < 0 ? .99 / l : .99; u.setXY(i, .5 + x * k * .5, .5 + y * k * .5); const j = sat(-y), n = 1 - .17 * j * j + .03 * Math.exp(-((y + .28) ** 2) * 14); p.setXYZ(i, x * n, y * 1.06, z * (.97 - .05 * j)); } q.computeVertexNormals(); return q; })(); })();
const line = (a, f, s, b) => lerp(lerp(f, s, ss(abs(a), .55, 1.25)), b, ss(abs(a), 1.5, 2.4)); // граница волос: лоб, висок, затылок
const HAIR = {
  short: (x, y, z, a) => .9 + edge(y - line(a, .5, .02, -.45), .14) * (.19 + .035 * sin(a * 21 + y * 6) + .05 * ss(y, .5, 1)),
  quiff: (x, y, z, a) => .9 + edge(y - line(a, .46, .0, -.45), .14) * (.2 + .03 * sin(x * 26 + y * 3) + .2 * ss(z, .1, .8) * ss(y, .4, .8)),
  curly: (x, y, z, a) => .9 + edge(y - line(a, .46, -.05, -.55), .14) * (.28 + .09 * sin(x * 15 + y * 4) * sin(y * 14) * sin(z * 15 + 1)),
  long: (x, y, z, a) => .9 + edge(y - line(a, .46, -.85, -1.1), .16) * (.2 + .03 * sin(a * 24)) * (1 + .7 * ss(-y, .1, .8)),
  fringe: (x, y, z, a) => .9 + edge(y - line(a, .2, -.6, -.75), .1) * (.2 + .03 * sin(a * 26)) * (1 + .5 * ss(-y, .1, .7)),
  back: (x, y, z, a) => .9 + edge(y - line(a, 1.4, .0, -.5), .12) * edge(.5 - y, .12) * (.17 + .03 * sin(a * 30)),
  beard: (x, y, z, a) => { const up = lerp(-.2, .12, ss(abs(x), .3, .75)), mo = Math.hypot(x / .2, (y + .46) / .085); return .9 + edge(up - y, .13) * edge(1.9 - abs(a), .3) * edge(mo - 1, .5) * (.24 + .018 * sin(x * 30 + y * 5) + .16 * ss(-y, .5, 1)); }
};
const HAT = {
  beanie(h, c, o) { const t = m(c, 'knit', { k: 5, b: 3 }); mesh(shell((x, y, z, a) => { const q = y + z * .16; return .9 + edge(q - .42, .06) * (.24 + .02 * sin(a * 34) + .12 * ss(y, .6, 1)); }), t, h); const r = mesh(shell((x, y, z, a) => { const q = y + z * .16; return .9 + edge(q - .37, .05) * edge(.7 - q, .05) * (.34 + .03 * sin(a * 30)); }), m(o.hat2 ?? c, 'knit', { k: 5, b: 3 }), h); if (o.pom) mesh(new THREE.SphereGeometry(.3, 20, 16), m(o.pom, 'fur', { b: 6 }), h, { pos: [0, 1.34, -.05] }); return r; },
  ushanka(h, c, o) { const fur = m(o.hat2 ?? '#6a5142', 'fur', { k: 2, b: 8 }); mesh(shell((x, y, z, a) =>   .9 + edge(y - .4, .06) * (.34 + .1 * ss(abs(x) ** 4 + abs(y) ** 4 + z ** 4, .5, .2))), m(c, 'cloth', { k: 3 }), h); const fz = (x, y, z) => .025 * sin(x * 31 + y * 17) * sin(y * 29 + z * 23); mesh(shell((x, y, z, a) => .9 + edge(y - .42, .07) * edge(.9 - y, .1) * edge(.95 - abs(a), .1) * (.47 + fz(x, y, z))), fur, h); mesh(shell((x, y, z, a) => .9 + edge(y + .5 + .25 * ss(abs(a), 1.9, 2.6), .1) * edge(.7 - y, .1) * edge(abs(a) - .98, .1) * (.42 + fz(x, y, z))), fur, h); },
  cap(h, c) { const t = m(c, 'cloth', { k: 3 }); mesh(shell((x, y, z) => .9 + edge(y + z * .1 - .34, .05) * .22), t, h); const g = new THREE.CylinderGeometry(.72, .72, .06, 32, 1, false, -1.25, 2.5); mesh(g, t, h, { pos: [0, .42, .72], rot: [.22, 0, 0], scale: [1, 1, .8] }); },
  // платок, завязанный под подбородком: лицо открыто овалом, сзади уголок
  scarf(h, c, o) { const t = m(c, o.hatT ?? 'cloth', { k: o.hatT === 'knit' ? 5 : 3, b: 3 }), d = OVAL, th = o.hatW ?? .27; mesh(shell((x, y, z, a) => .9 + edge(d(x, y, z) - .96, .16) * (th + .022 * sin(a * 9 + y * 7) + .03 * sin(y * 11 + x * 4) + .22 * ss(-z, .3, 1) * ss(-y, .2, .9)), 176, 120), t, h, { ink: .8 }); const b = new THREE.SphereGeometry(1, 20, 14); mesh(b, t, h, { ink: .6, pos: [0, -1.13, .5], scale: [.15, .13, .13] }); for (const s of [-1, 1]) mesh(b, t, h, { ink: .6, pos: [s * .17, -1.3, .56], rot: [.2, 0, s * .6], scale: [.1, .24, .06] }); },
  santa(h, c) { mesh(shell((x, y, z) => .9 + edge(y - .3, .05) * (.22 + .5 * ss(y, .3, 1) ** 2)), m(c, 'knit', { k: 5, b: 2 }), h); const f = m('#f6f3f4', 'fur', { k: 2, b: 6 }); mesh(shell((x, y, z) => .9 + edge(y - .2, .05) * edge(.52 - y, .05) * .36), f, h); mesh(new THREE.SphereGeometry(.24, 18, 14), f, h, { pos: [0, 1.6, 0] }); }
};
// вырез платка: 1 — граница, меньше — лицо
const OVAL = (x, y, z) => z > -.1 ? Math.hypot(x / .8, (y + .04) / .8) * (1 + .5 * sat(.3 - z)) : 2;
export function head(o, parent) {
  const h = new THREE.Group(); parent.add(h); const F = face(o), skin = paint(new THREE.MeshStandardMaterial({ map: F, roughness: .62 }), .8); mesh(headGeo(), skin, h);
  const sk = m(o.skin, 0, { r: .6, rim: .8 }), nose = m(o.noseC ?? o.dark, 0, { r: .55, rim: .5 }), ball = new THREE.SphereGeometry(1, 24, 18); mesh(ball, nose, h, { ink: .5, pos: [0, -.15, .97], scale: o.old ? [.155, .135, .16] : [.11, .095, .11] });
  if (!o.noEars) for (const s of [-1, 1]) mesh(ball, sk, h, { ink: .7, pos: [s * .97, -.06, -.02], scale: [.13, .22, .17] });
  const hr = HAIR[o.hair], under = o.hat === 'scarf' ? (x, y, z, a) => lerp(hr(x, y, z, a), .93, ss(OVAL(x, y, z), .9, 1.12)) : hr; if (o.hair) mesh(shell(under, 96, 60), m(o.hairC, 'fur', { k: 1, ky: .5, b: 2 }), h, { ink: .8 }); if (o.beard) mesh(shell(HAIR.beard, 96, 60), m(o.beard, 'fur', { b: 3 }), h, { ink: .7 }); if (o.hat) HAT[o.hat](h, o.hatC, o);
  const brows = o.bushy ? [-1, 1].map(s => { const b = mesh(new THREE.CapsuleGeometry(.068, .25, 8, 14), m(o.bushy, 'fur', { b: 4 }), h, { ink: .6 }); b.s = s; return b; }) : [];
  if (o.mustache) for (const s of [-1, 1]) mesh(new THREE.CapsuleGeometry(.075, .2, 8, 14), m(o.mustache, 'fur', { b: 4 }), h, { ink: .6, pos: [s * .17, -.33, 1.03], rot: [0, s * .35, s * 1.2], scale: [1.15, 1.25, .8] });
  if (o.glasses) for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(.2, .025, 8, 32), m(o.glasses, 0, { r: .4 }), h, { ink: .4, pos: [s * .31, .05, 1.0], rot: [0, s * .25, 0] });
  h.face = p => { F.draw(p); for (const b of brows) { b.position.set(b.s * .31, .33 + (p.brow ?? 0) * .07, .985); b.rotation.set(0, b.s * .32, Math.PI / 2 + b.s * (.12 - (p.angle ?? 0) * .3)); } }; h.face({}); return h;
}
