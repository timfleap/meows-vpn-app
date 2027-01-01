// Кадр по времени: выбираем план, ставим героев и камеру, снимаем.
import { THREE, V } from '../../world3d/util.js';
import { film } from '../../world3d/post.js';
import { load } from './earth.js';
import { orbit } from './orbit.js';
import { now } from './shots-now.js';
import { then } from './shots-then.js';
import { timeline, total } from './story.js';
import { town } from './town.js';
const W = 1080, H = 1920, F = film(document.getElementById('c'), W, H), w = town(), o = orbit(await load()), N = now(w), P = then(o), cam = new THREE.PerspectiveCamera(40, W / H, .06, 900), base = { expo: 1, bloom: .16, vig: .5, sat: 1.1, ao: 1, line: .6, white: 0, black: 0 };
const TOWN = { shade: '#2a1c5a', warm: '#ffe6c4', far: 170 }, ORB = { shade: '#101c4a', warm: '#fff2e2', far: 900 };
window.seek = (T, id) => {
  const s = id ? timeline.find(x => x.id === id) : timeline.findLast(x => T >= x.start - 1e-6) ?? timeline[0], t = id ? T : T - s.start, here = !!N[s.id], set = here ? w : o, L = here ? TOWN : ORB; set.reset(); const c = (here ? N : P)[s.id](t, s.start + t);
  cam.position.set(...c.p); cam.fov = c.fov; cam.far = L.far; cam.up.set(Math.sin(c.roll ?? 0), Math.cos(c.roll ?? 0), 0); cam.updateProjectionMatrix(); cam.lookAt(V(...c.at)); cam.updateMatrixWorld(); if (c.hideSta) o.sta.visible = s.id === 'blink' ? true : false;
  set.scene.updateMatrixWorld(true); if (here && w.shoot) { w.shoot(F.r); } set.tick(s.start + t, cam); if (c.hideHead) c.hideHead.head.visible = false; Object.assign(F.look, base, c.look); F.look.shade.set(L.shade); F.look.warm.set(L.warm); F.look.seed = (T * 30) % 97; F.shot(set.scene, cam, { focus: c.focus ?? 5, blur: c.blur ?? 0 }); if (c.hideHead) c.hideHead.head.visible = true;
};
window.total = total; window.timeline = timeline; seek(0); window.ready = true;
