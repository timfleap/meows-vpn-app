import { C, g, lerp, ease, back, prog, wave, blinkAt, clamp } from './lib.js';
import { cat, paw, pawPrint, head } from './cat.js';
import { room, table, laptop, browser, fish, SCHOOL } from './props.js';

export const T = { dead: 3.75, phone: 6.2, tap: 7.95, home: 8.5, end: 11.35, total: 15 };

function atHome(t) { // коту хорошо, потом сайт ломается
  const dead = t > T.dead, sad = ease(t, T.dead + .15, T.dead + .7);
  const look = dead ? [wave(t, 1.8, .25), -.5] : [wave(t, 2.4, .8), -.75];
  const shock = t > T.dead && t < T.dead + .4;
  const c = cat(t, { x: 540, y: 1040 + sad * 26 - (shock ? 20 : 0), s: 1.12, tilt: wave(t, 2.4, dead ? 2 : 5), look,
    drop: sad, mood: shock ? 'shock' : dead ? 'sad' : 'calm', blink: blinkAt(t, [1.2, 2.9, 5.1]) });
  const tear = prog(t, 4.9, 5.9);
  return room(t) + browser(t, { dead, shake: shock ? wave(t, .09, 14) : 0 }) + c
    + (tear > 0 && tear < 1 ? `<path d="M0 -26 Q22 6 0 20 Q-22 6 0 -26 Z" fill="#7fd6ff" transform="translate(410 ${lerp(1120, 1225, tear * tear)}) scale(1.25)"/>` : '')
    + table + laptop(dead ? '#e7e9f2' : '#6fe0ff') + paw(318, 1236) + paw(762, 1236);
}

export function phone(t, backdrop = atHome(t)) { // крупно: телефон и лапа
  const up = lerp(1900, 0, back(t, T.phone, T.phone + .5)), on = t > T.tap;
  const reach = ease(t, 7.15, 7.7), hit = clamp(1 - Math.abs(t - T.tap) / .13);
  const py = lerp(2120, 1140, reach) - hit * 90, press = 1 - hit * .1;
  const ring = on ? prog(t, T.tap, T.tap + .5) : 0, pulse = on ? 0 : (t * 1.1) % 1;
  return `<g opacity="${1 - ease(t, T.phone, T.phone + .4) * .55}">${backdrop}</g>` + g(`translate(0 ${up})`, `
    <rect x="200" y="190" width="680" height="1290" rx="96" fill="#0c0e18"/><rect x="226" y="216" width="628" height="1238" rx="74" fill="#1b1e2c"/>
    <rect x="455" y="246" width="170" height="38" rx="19" fill="#0c0e18"/>
    <text x="540" y="410" class="t" font-size="92" fill="#fff">Meows</text>
    <circle cx="540" cy="860" r="${200 + pulse * 70}" fill="none" stroke="${C.lime}" stroke-width="8" opacity="${on ? 0 : .7 - pulse * .7}"/>
    ${g(`translate(540 860) scale(${press})`, `<circle r="200" fill="${on ? C.lime : '#343950'}"/>${pawPrint(0, -6, 1.35, on ? C.ink : '#c9cee6')}`)}
    <text x="540" y="560" class="t" font-size="54" fill="${on ? C.lime : '#c9cee6'}">${on ? 'Подключено' : 'Включить'}</text>`)
    + g(`translate(560 ${py})`, `<rect x="-88" y="0" width="176" height="1200" rx="88" fill="${C.fur}" stroke="${C.furHi}" stroke-width="9"/>
      <ellipse cy="40" rx="122" ry="100" fill="${C.fur}" stroke="${C.furHi}" stroke-width="9"/>${pawPrint(0, 42, .72, C.pink)}`)
    + (ring ? `<circle cx="540" cy="860" r="${200 + ring * ring * 1500}" fill="${C.lime}" opacity="${ring < .12 ? 0 : 1}"/>` : '');
}

export function flock(t) { // рыбки вылетают из экрана: [глубина, svg]
  const k = t - T.home;
  return SCHOOL.concat([['#5ee0ff', 0, .9, .5], ['#c48bff', 0, .8, .15]]).map(([c, , s, p], i) => {
    const out = back(t, T.home + .25 + i * .12, T.home + 1 + i * .12), a = k * 1.7 + i * 1.257;
    const x = lerp(540, 540 + Math.cos(a) * 400, out), y = lerp(480, 960 + Math.sin(a) * 330, out);
    return [Math.sin(a), out <= 0 ? '' : fish(x, y, s * 1.25 * clamp(out, .1, 1.2), Math.sin(a) > 0 ? -1 : 1, c, t, p)];
  });
}

function party(t) {
  const k = t - T.home, jump = Math.abs(wave(t, .84, 46)), fly = flock(t);
  return room(t) + browser(t, { empty: true })
    + fly.filter(f => f[0] <= 0).map(f => f[1]).join('')
    + cat(t, { x: 540, y: 1040 - jump, s: 1.12, tilt: wave(t, .84, 7), hood: true, mood: k < .45 ? 'wow' : 'happy' })
    + table + laptop(C.lime) + paw(270, 1190 - jump * 2.4, -20) + paw(810, 1190 - (46 - jump) * 2.4, 20)
    + fly.filter(f => f[0] > 0).map(f => f[1]).join('')
    + (k < .35 ? `<rect width="1080" height="1920" fill="${C.lime}" opacity="${1 - k / .35}"/>` : '');
}

function ending(t) {
  const k = t - T.end, pop = back(t, T.end, T.end + .5), line = ease(t, T.end + .55, T.end + .95);
  const rise = lerp(760, 0, back(t, T.end + .3, T.end + .9));
  return `<rect width="1080" height="1920" fill="url(#brand)"/>
    ${[0, 1, 2, 3, 4, 5].map(i => g(`rotate(${i % 2 ? 18 : -18} ${120 + i * 170} 300)`, pawPrint(120 + i * 170, 210 + (i % 2) * 1010 + wave(t, 3, 14, i / 6), .5, '#55d512'))).join('')}
    ${g(`translate(540 600) scale(${Math.max(pop, .01)})`, `<text class="t" font-size="250" fill="${C.ink}" y="40">Meows</text>`)}
    <g opacity="${line}"><text x="540" y="${790 - (1 - line) * -30}" class="t" font-size="64" fill="${C.ink}">Одно касание —</text><text x="540" y="${872 - (1 - line) * -30}" class="t" font-size="64" fill="${C.ink}">и всё работает</text></g>
    ${g(`translate(0 ${rise})`, cat(t, { x: 540, y: 1420, s: 1.3, hood: true, tilt: wave(t, 2, 4), look: [0, -.2], mood: k > 1.9 && k < 2.6 ? 'wink' : 'calm', blink: blinkAt(k, [1.2, 3.1]) }))}`;
}

export function frame(t) {
  if (t < T.phone) return atHome(t);
  if (t < T.home) return phone(t);
  if (t < T.end - .35) return party(t);
  if (t < T.end) return party(t) + `<circle cx="540" cy="1920" r="${ease(t, T.end - .35, T.end) * 2050}" fill="#a4ff4a"/>`;
  return ending(t);
}
