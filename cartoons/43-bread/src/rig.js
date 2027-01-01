// Свет для комнаты и кафе, и перевод точки мира в «руку» героя.
import { THREE, V } from '../../world3d/util.js';
export function rig(s) {
  const key = new THREE.DirectionalLight('#ffb970', 2.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.normalBias = .02; key.shadow.bias = -.0004; Object.assign(key.shadow.camera, { near: .5, far: 30 }); const moon = new THREE.DirectionalLight('#6f8cff', .9), hemi = new THREE.HemisphereLight('#7488f0', '#6a4460', 1); s.add(key, key.target, moon, moon.target, hemi); const pts = Array.from({ length: 4 }, () => { const p = new THREE.PointLight('#ff9a45', 0, 9, 1.7); s.add(p); return p; });
  return (at, { a = [-4, 5, 6], R = 3, k = 2.4, c = '#ffd09a', back = [4, 5, -6], bk = .9, bc = '#8fa8ff', sky = '#9fb0f0', gnd = '#8a5a48', amb = 1, pt = [] } = {}) => { key.color.set(c); key.intensity = k; key.position.set(at[0] + a[0], at[1] + a[1], at[2] + a[2]); key.target.position.set(...at); Object.assign(key.shadow.camera, { left: -R, right: R, top: R, bottom: -R }); key.shadow.camera.updateProjectionMatrix(); moon.color.set(bc); moon.intensity = bk; moon.position.set(at[0] + back[0], at[1] + back[1], at[2] + back[2]); moon.target.position.set(...at); hemi.color.set(sky); hemi.groundColor.set(gnd); hemi.intensity = amb; pts.forEach((p, i) => { const q = pt[i]; p.intensity = q ? q[3] ?? 4 : 0; if (q) { p.position.set(q[0], q[1], q[2]); p.color.set(q[4] ?? '#ff9a45'); } }); };
}
// точка мира → точка в координатах героя, который стоит в pos с поворотом yaw и ростом k
export const to = (pos, yaw, k = 1) => (x, y, z) => { const a = x - pos[0], b = z - pos[2], c = Math.cos(yaw), s = Math.sin(yaw); return [(a * c - b * s) / k, (y - pos[1]) / k, (a * s + b * c) / k]; };
export const SIT = { crouch: .2, FR: [-.1, .068, .34], FL: [.1, .068, .34] };
// на коленях: u — насколько опустился
export const kneel = (u, d = 0) => { const a = Math.min(1, u * 1.35), b = Math.max(0, u * 1.35 - .35); return { crouch: .335 * u + d, FR: [-.1, .068 - .012 * a, .02 - .36 * a], fr: -1.15 * a * -1, FL: [.1, .068 - .012 * b, .02 - .36 * b], fl: 1.15 * b }; };
export const grip = (P, h, o = V(0, .055, .05)) => P.hands[h].localToWorld(o.clone());
