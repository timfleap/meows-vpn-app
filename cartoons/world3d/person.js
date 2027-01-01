// Человек ростом 1,7 м. Стоит в начале координат, смотрит на +z. Руки и ноги сами находят локоть и колено по точке кисти и стопы.
import { THREE, V, lerp, wob } from './util.js';
import { m, mesh } from './mat.js';
import { bend, joint, prof, through, tube } from './tube.js';
import { handGeo } from './hand.js';
import { head } from './head.js';
import { suit } from './suit.js';
const rgb = c => new THREE.Color(c).toArray(), Y = V(0, 1, 0), cap = (v, k = .05) => Math.sqrt(Math.max(.0008, 1 - Math.max(0, 1 - Math.min(v, 1 - v) / k) ** 2));
const CUT = { // ширина и глубина от подола к шее
  jacket: { hem: .55, r: [[0, [.2, .165]], [.1, [.215, .18]], [.45, [.205, .17]], [.72, [.19, .15]], [.88, [.15, .12]], [1, [.085, .08]]], arm: [.068, .06, .062], leg: [.088, .068, .07] },
  coat: { hem: .3, r: [[0, [.27, .235]], [.3, [.232, .2]], [.55, [.208, .175]], [.76, [.195, .155]], [.9, [.15, .12]], [1, [.085, .08]]], arm: [.072, .066, .07], leg: [.085, .068, .07] },
  suit: { hem: .56, r: [[0, [.19, .18]], [.14, [.245, .225]], [.3, [.215, .2]], [.45, [.25, .22]], [.75, [.255, .215]], [.92, [.2, .18]], [1, [.15, .15]]], arm: [.098, .084, .078], leg: [.122, .1, .098] } };
const shoeGeo = (() => { let g; return () => g ??= (() => { const q = new THREE.SphereGeometry(1, 28, 20), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x * (1 + .14 * Math.max(0, z)) * .068, Math.max(-.62, y) * .078 * (1 - .22 * Math.max(0, z)) + .002, z * .128 + .045); } q.computeVertexNormals(); return q; })(); })();
export function person(o, parent) {
  const root = new THREE.Group(), C = CUT[o.cut ?? 'jacket'], sp = o.cut === 'suit', fat = o.fat ?? 1, spine = new THREE.Group(); parent?.add(root); root.add(spine);
  const cm = m('#fff', sp ? 'quilt' : o.weave ?? 'cloth', { k: o.weave === 'knit' ? 6 : 2, ky: sp ? 1 : 2, b: sp ? 5 : 2.5, v: true, r: sp ? .7 : .9 }), pm = m('#fff', sp ? 'quilt' : 'cloth', { k: 1, b: sp ? 5 : 2, v: true, r: sp ? .7 : .9 }), base = rgb(o.coat), P2 = rgb(o.pants ?? o.coat), st = rgb(o.stripe ?? o.coat);
  const sleeve = o.sleeve ? rgb(o.sleeve) : base, band = (a, c, c2) => a ? v => a.some(([x, y]) => v > x && v < y) ? c2 : c : () => c;
  const torso = tube(34, 36); mesh(torso, cm, root); const tp = o.paint ? o.paint(rgb) : band(o.bands, base, st);
  const neck = tube(6, 18); if (!sp) mesh(neck, m(o.skin, 0, { r: .6 }), root, { ink: .6 });
  const arms = [-1, 1].map(s => { const g = tube(24, 18); mesh(g, cm, root); const h = new THREE.Group(); root.add(h); const hm = m(o.glove ?? o.skin, o.glove ? 'cloth' : 0, { r: .65, k: 3, b: 2 }), ks = {}, kind = k => { for (const q in ks) ks[q].visible = q === k; if (!ks[k]) ks[k] = mesh(handGeo(k, s, sp ? 1.5 : o.glove ? 1.18 : 1), hm, h, { ink: .8 }); }; if (sp) mesh(new THREE.TorusGeometry(.072, .016, 10, 26), m('#9aa2b4', 0, { metal: .7, r: .35 }), h, { ink: .5, pos: [0, -.045, 0], rot: [Math.PI / 2, 0, 0] }); return { s, g, h, kind }; });
  const legs = [-1, 1].map(s => { const g = tube(20, 18); mesh(g, pm, root); const f = mesh(shoeGeo(), m(o.shoe ?? '#3a2a30', 0, { r: .5 }), root, { scale: sp ? 1.35 : o.boot ? 1.14 : 1.05 }); return { s, g, f }; });
  const H = head(o, root); H.scale.setScalar(.213 * (o.headK ?? 1)); const scarf = o.scarf && [tube(30, 12), tube(14, 12)]; if (scarf) { const sm = m(o.scarf, 'knit', { k: 8, ky: 1, b: 3 }), s2 = m(o.scarf, 'knit', { k: 2, ky: 3, b: 3 }); mesh(scarf[0], sm, root); mesh(scarf[1], s2, root); }
  const btn = (o.buttons ?? []).map(v => [v, mesh(new THREE.SphereGeometry(.017, 12, 10), m(o.buttonC ?? '#2a1c20', 0, { r: .4 }), root, { ink: .4 })]); if (sp) suit(o, spine, H);
  const q = new THREE.Quaternion(), e = new THREE.Euler(), X = V(), B = new THREE.Matrix4(), rot = (v, x = 0, y = 0, z = 0) => v.set(x, y, z).applyQuaternion(q);
  const api = { root, head: H, hands: { R: arms[0].h, L: arms[1].h }, spine, o };
  api.pose = ({ pos = [0, 0, 0], yaw = 0, pitch = 0, roll = 0, lean = 0, side = 0, twist = 0, hunch = 0, crouch = 0, walk = null, step = .24, swing = 1, R, L, hr = 'relax', hl = 'relax', axR, axL, palmR, palmL, hintR, hintL, FR, FL, fr = 0, fl = 0, turn = 0, nod = 0, tilt = 0, face = {}, t = 0, seed = 0, wind = 0, show = true } = {}) => {
    root.visible = show; if (!show) return; root.position.set(...pos); root.rotation.set(pitch, yaw, roll, 'YXZ'); const T = t + seed * 3.1, br = Math.sin(T * 2.2) * .004, ph = walk === null ? 0 : Math.PI * walk / (2 * step), bob = walk === null ? 0 : Math.abs(Math.cos(ph)) * .022 - .016; q.setFromEuler(e.set(lean, twist, side, 'YXZ'));
    const hp = V(0, .7 - crouch + bob, 0), up = (x, y, z) => rot(V(), x, y - .7, z).add(hp); spine.position.copy(hp); spine.quaternion.copy(q);
    const ft = [[FR, fr], [FL, fl]].map(([F, f], i) => { if (F) return [V(...F), f]; const s = i ? 1 : -1; if (walk === null) return [V(s * .088, .068, s * .02), 0]; const a = (((ph / Math.PI + i) % 2) + 2) % 2; if (a < 1) return [V(s * .07, .068, step * (1 - 2 * a)), 0]; const k = a - 1, z = -step + 2 * step * (k * k * (3 - 2 * k)); return [V(s * .07, .068 + Math.sin(k * Math.PI) * .085, z), Math.sin(k * 6.283) * .45]; });
    const sway = (ft[0][0].z + ft[1][0].z) * .2, c1 = up(0, 1.08, hunch * .35), nk = up(0, 1.255 + br, hunch), hemP = hp.clone().add(V(Math.sin(T * 1.9) * .006 + wind * .03, -(.7 - C.hem), sway - lean * .06 + wind * .02)), cur = through([hemP, hp.clone().add(V(0, -.02, 0)), up(0, .9, 0), c1, nk]), pr = prof(C.r), rad = v => { const [a, b] = pr(v), k = cap(v, .035) * fat * (1 + br); return [a * k, b * k]; };
    const sideV = rot(V(), 1, 0, 0); torso.shape(cur, rad, sideV, { paint: tp, bump: sp ? (v, w) => 1 + .012 * Math.sin(v * 60) : (v, w) => 1 + (1 - v) ** 2 * .05 * Math.sin(w * 5 + T * .8 + (walk ?? 0) * 3) + .012 * Math.sin(v * 17 + w * 2) });
    if (!sp) neck.shape(through([nk.clone().add(rot(X, 0, -.05, 0)), up(0, 1.38, hunch * 1.25)]), () => .07, sideV);
    for (const [v, b] of btn) { cur(v, b.position); b.position.add(rot(X, 0, 0, rad(v)[1] + .006)); }
    arms.forEach((a, i) => { const s = a.s, sh = up(s * (sp ? .215 : .165) * (.6 + .4 * fat), sp ? 1.13 : 1.15, hunch * .7), sw = walk === null ? 0 : Math.sin(ph + (i ? 0 : Math.PI) + Math.PI / 2) * -.16 * swing, tg = i ? L : R, G = tg ? V(...tg) : up(s * (sp ? .34 : .265), .69, .05).add(V(0, Math.abs(sw) * .15, sw + Math.sin(T * 1.6 + s) * .006)), hint = V(...((i ? hintL : hintR) ?? (G.y > sh.y ? [s, -.35, -.1] : [s * .45, -.5, -.8]))), J = joint(sh, G, .265, .255, hint);
      const ra = C.arm, ar = prof([[0, ra[0]], [.5, ra[1]], [.9, ra[2]], [1, ra[2] * .96]]); a.g.shape(bend(sh, J.mid, J.end), v => ar(v) * cap(v, .07) * (1 + .03 * Math.sin(v * 24 + s)), rot(V(), 0, 0, 1), { paint: band(o.armBands, sleeve, st) });
      const y = J.end.clone().sub(J.mid).normalize(), ax = i ? axL : axR, pl = (i ? palmL : palmR) ?? (tg ? [0, 0, 1] : [-s, 0, .25]); let x, z; if (ax) { x = V(...ax).normalize().multiplyScalar(-s * (o.flip ?? 1)).negate(); y.addScaledVector(x, -y.dot(x)).normalize(); z = V().crossVectors(x, y); } else { z = V(...pl); z.addScaledVector(y, -z.dot(y)).normalize(); x = V().crossVectors(y, z); }
      a.h.quaternion.setFromRotationMatrix(B.makeBasis(x, y, z)); a.h.position.copy(J.end).addScaledVector(y, sp ? .05 : .03); a.kind(i ? hl : hr); });
    legs.forEach((l, i) => { const s = l.s, a = hp.clone().add(V(s * (sp ? .115 : .085), -.02, 0)), [F, f] = ft[i], J = joint(a, F, .335, .33, V(s * .12, 0, 1)), rl = C.leg, lr = prof([[0, rl[0]], [.5, rl[1]], [1, rl[2]]]); l.g.shape(bend(a, J.mid, J.end), v => lr(v) * cap(v, .05) * (1 + .03 * Math.sin(v * 21)), V(1, 0, 0), { paint: band(o.legBands, P2, st) }); l.f.position.copy(J.end).add(V(0, -.018, 0)); l.f.rotation.set(f, s * .14, 0); });
    H.position.copy(nk).add(rot(X, 0, sp ? .2 : .215, .01 + hunch * .3)); H.rotation.set(lean * .4 + nod + wob(T * .5, seed) * .015, twist + turn + wob(T * .37, seed + 4) * .02, side * .5 + tilt, 'YXZ');
    const bl = Math.max(0, 1 - Math.abs(((T * .31 + seed * .37) % 1) - .5) / .022); H.face({ ...face, lid: Math.max(face.lid ?? 0, face.noBlink ? 0 : bl) });
    if (scarf) { const r0 = .118, yb = .035; scarf[0].shape((v, k) => { const w = v * Math.PI * 2 + 1.2; return k.set(Math.sin(w) * r0, Math.sin(w * 2) * .012, Math.cos(w) * r0 * .95).applyQuaternion(q).add(nk).addScaledVector(Y, yb); }, v => .056 * (1 + .06 * Math.sin(v * 50)), Y); const b0 = nk.clone().add(rot(V(), .05, .02, .13)), w1 = wob(T * 1.4, 2) * .03 + wind * .12; scarf[1].shape(through([b0, up(.065 + w1 * .3, 1.08, .215 + hunch * .4), up(.07 + w1, .92, .225 + Math.abs(w1) * .5), up(.075 + w1 * 2, .78, .22 + Math.abs(w1))]), v => [.05 * cap(v, .03), .018 * cap(v, .03)], V(1, 0, 0)); }
    root.updateMatrixWorld(true); return api;
  };
  api.pose(); return api;
}
