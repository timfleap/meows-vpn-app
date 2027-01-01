// Гнущаяся трубка: рукав, штанина, пальто, палец, трос. Форма пересчитывается на каждом кадре.
import { THREE, V } from './util.js';
const P = V(), T = V(), N = V(), B = V(), S = V();
export function tube(rings = 14, segs = 16) {
  const g = new THREE.BufferGeometry(), n = rings * (segs + 1), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3).fill(1), uv = new Float32Array(n * 2), ix = [];
  for (let i = 0, k = 0; i < rings; i++) for (let j = 0; j <= segs; j++, k++) { uv[k * 2] = j / segs; uv[k * 2 + 1] = i / (rings - 1); if (i < rings - 1 && j < segs) { const a = k, b = k + segs + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } }
  const at = (k, a, s) => g.setAttribute(k, new THREE.BufferAttribute(a, s)); at('position', pos, 3); at('normal', nor, 3); at('uv', uv, 2); at('color', col, 3); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(V(), 1e4);
  // curve(v, вектор) — ось; rad(v) -> r или [вширь, вглубь]; side — куда смотрит «ширина»; paint(v, u) -> [r,g,b]; bump(v, угол) -> множитель
  g.shape = (curve, rad, side, { paint, bump } = {}) => {
    for (let i = 0, k = 0; i < rings; i++) {
      const v = i / (rings - 1), e = .012, a = Math.max(0, v - e), b = Math.min(1, v + e); curve(b, T); curve(a, S); const ds = T.distanceTo(S) || 1e-5; T.sub(S).normalize(); curve(v, P); N.copy(side).addScaledVector(T, -side.dot(T)); if (N.lengthSq() < 1e-4) N.set(0, 0, 1).addScaledVector(T, -T.z); N.normalize(); B.crossVectors(T, N);
      const q = x => { const r = rad(x); return Array.isArray(r) ? r : [r, r]; }, [rx, rz] = q(v), R1 = q(b), R0 = q(a), sl = ((R1[0] + R1[1]) - (R0[0] + R0[1])) / 2 / ds;
      for (let j = 0; j <= segs; j++, k++) {
        const u = j / segs, w = u * Math.PI * 2, c = Math.cos(w), s = Math.sin(w), f = bump ? bump(v, w) : 1, x = c * rx * f, z = s * rz * f; let nx = c * rz, nz = s * rx; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; const t = -Math.max(-6, Math.min(6, sl)), L = Math.hypot(1, t);
        for (let m = 0; m < 3; m++) { const C = 'xyz'[m]; pos[k * 3 + m] = P[C] + N[C] * x + B[C] * z; nor[k * 3 + m] = (N[C] * nx + B[C] * nz + T[C] * t) / L; }
        if (paint) { const p = paint(v, u); col[k * 3] = p[0]; col[k * 3 + 1] = p[1]; col[k * 3 + 2] = p[2]; }
      }
    }
    for (const k of ['position', 'normal', 'color']) g.attributes[k].needsUpdate = true; return g;
  };
  return g;
}
// Ось через три точки: сустав скруглён, w — насколько остро согнут локоть
export const bend = (a, b, c, w = 1.9) => (t, o) => { const k = 1 - t, x = k * k, y = 2 * k * t * w, z = t * t, s = x + y + z; return o.set((a.x * x + b.x * y + c.x * z) / s, (a.y * x + b.y * y + c.y * z) / s, (a.z * x + b.z * y + c.z * z) / s); };
export const through = pts => { const c = new THREE.CatmullRomCurve3(pts); return (t, o) => c.getPoint(t, o); };
// Радиус по точкам [[v, r], …] плавно
export const prof = a => v => { let i = 0; while (i < a.length - 2 && v > a[i + 1][0]) i++; const [x0, r0] = a[i], [x1, r1] = a[i + 1], k = Math.min(1, Math.max(0, (v - x0) / (x1 - x0))), e = k * k * (3 - 2 * k); return Array.isArray(r0) ? [r0[0] + (r1[0] - r0[0]) * e, r0[1] + (r1[1] - r0[1]) * e] : r0 + (r1 - r0) * e; };
// Две кости: где локоть или колено. hint — куда сгибается. Возвращает сустав и конец (если цель дальше руки)
export function joint(s, q, l1, l2, hint) { const d = q.clone().sub(s), L = Math.min(d.length(), (l1 + l2) * .999); d.normalize(); const end = s.clone().addScaledVector(d, L), a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), n = hint.clone().addScaledVector(d, -hint.dot(d)).normalize(); return { mid: s.clone().addScaledVector(d, a).addScaledVector(n, h), end, dir: d }; }
