// Гибрид: нейросетевой клип (src/wake.mp4) + векторные вставки из 01-fish-2d. Тайминг и звук общие.
import { C, g, lerp, ease, back, prog, wave } from '../01-fish-2d/lib.js';
import { T, phone, flock } from '../01-fish-2d/scenes.js';
import { browser, fish, SCHOOL } from '../01-fish-2d/props.js';

const N = 110, AWAKE = 46; // кадров в out/clip; с AWAKE кот уже смотрит на экран
const url = i => `out/clip/${String(i).padStart(4, '0')}.jpg`;
const clip = i => `<image href="${url(Math.round(i))}" y="-14" x="-14" width="1108" height="1948" preserveAspectRatio="xMidYMid slice"/>`;
const overlay = s => g('translate(-14 0) scale(1.0256)', s); // экран в клипе: кадр 1080×1872 растянут до 1920
const zoom = (k, body) => g(`translate(400 1130) scale(${k}) translate(-400 -1130)`, body);
const pingpong = (t, a, b, fps) => { const n = b - a, x = (t * fps) % (2 * n); return a + (x < n ? x : 2 * n - x); };

export const preload = () => Promise.all([...Array.from({ length: N }, (_, i) => url(i + 1)), 'src/hood.webp']
  .map(src => { const im = new Image(); im.src = src; (window.keep ||= []).push(im); return im.decode(); }));

function broken(t) {
  const k = t - T.dead, sh = k < .4 ? wave(t, .09, 14) : 0;
  return zoom(1 + ease(t, T.dead, T.phone) * .1, clip(N) + overlay(browser(t, { dead: true, shake: sh }))
    + `<rect width="1080" height="1920" fill="#0b0f2c" opacity="${ease(t, T.dead + .2, T.dead + 1) * .3}"/>`);
}

function party(t) {
  const k = t - T.home, fly = flock(t);
  return zoom(1.03 + wave(t, 1.68, .015), clip(pingpong(k, AWAKE, N, 48))) + fly.map(f => f[1]).join('')
    + (k < .35 ? `<rect width="1080" height="1920" fill="${C.lime}" opacity="${1 - k / .35}"/>` : '');
}

function ending(t) {
  const k = t - T.end, pop = Math.max(.01, back(t, T.end, T.end + .5)), line = ease(t, T.end + .55, T.end + .95);
  const glow = .35 + wave(t, 1.5, .2);
  return `<rect width="1080" height="1920" fill="#02030f"/>
    ${g(`translate(540 1190) scale(${1 + k * .012}) rotate(${wave(t, 3, 1.2)})`, `<image href="src/hood.webp" x="-520" y="-520" width="1040" height="1040"/>
      ${[-118, 112].map(x => `<circle cx="${x}" cy="-12" r="120" fill="url(#halo)" opacity="${glow}"/>`).join('')}`)}
    ${SCHOOL.map(([c, , s, p], i) => { const a = k * .9 + i * 2.09, d = -Math.sin(a) > 0 ? 1 : -1;
      return fish(540 + Math.cos(a) * 440, 1190 + Math.sin(a) * 560, s, d, c, t, p); }).join('')}
    ${g(`translate(540 390) scale(${pop})`, `<text class="t" font-size="230" fill="${C.lime}">Meows</text>`)}
    <text x="540" y="510" class="t" font-size="58" fill="#fff" opacity="${line}">Одно касание — и всё работает</text>
    <rect width="1080" height="1920" fill="#a4ff4a" opacity="${1 - prog(k, 0, .3)}"/>`;
}

export function frame(t) {
  if (t < T.dead) return clip(lerp(1, N, t / T.dead));
  if (t < T.phone) return broken(t);
  if (t < T.home) return phone(t, broken(t));
  if (t < T.end - .35) return party(t);
  if (t < T.end) return party(t) + `<circle cx="540" cy="1920" r="${ease(t, T.end - .35, T.end) * 2050}" fill="#a4ff4a"/>`;
  return ending(t);
}
