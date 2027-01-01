// Кадр по времени: выбираем план, ставим героев и камеру, снимаем.
import { THREE, V } from '../../world3d/util.js';
import { film } from '../../world3d/post.js';
import { after } from './shots-after.js';
import { before } from './shots-before.js';
import { then as past } from './shots-then.js';
import { now, then } from './stage.js';
import { timeline, total } from './story.js';
const W = 1080, H = 1920, F = film(document.getElementById('c'), W, H), c = now(), r = then(), N = { ...before(c), ...after(c) }, P = past(r), cam = new THREE.PerspectiveCamera(40, W / H, .05, 40), base = { expo: 1, bloom: .14, vig: .45, sat: 1.1, ao: 1, line: .6, white: 0, black: 0 };
const CAFE = { shade: '#3a1c3a', warm: '#ffe6c4' }, ROOM = { shade: '#16223c', warm: '#ffe2b4' };
window.seek = (T, id) => {
  const s = id ? timeline.find(x => x.id === id) : timeline.findLast(x => T >= x.start - 1e-6) ?? timeline[0], t = id ? T : T - s.start, here = !!N[s.id], set = here ? c : r, L = here ? CAFE : ROOM; set.reset(); const q = (here ? N : P)[s.id](t, s.start + t);
  cam.position.set(...q.p); cam.fov = q.fov; cam.up.set(Math.sin(q.roll ?? 0), Math.cos(q.roll ?? 0), 0); cam.updateProjectionMatrix(); cam.lookAt(V(...q.at)); cam.updateMatrixWorld(); set.tick(s.start + t, cam); if (here) { const b = (q.blur ?? 0) > .3; c.c.snow.material.size = b ? .2 : .05; c.c.snow.material.opacity = b ? .2 : 1; } set.scene.updateMatrixWorld(true);
  Object.assign(F.look, base, here ? null : { sat: .82, vig: .6 }, q.look); F.look.shade.set(L.shade); F.look.warm.set(L.warm); F.look.seed = (T * 30) % 97; F.shot(set.scene, cam, { focus: q.focus ?? 3, blur: q.blur ?? 0 });
};
window.total = total; window.timeline = timeline; seek(0); window.ready = true;
