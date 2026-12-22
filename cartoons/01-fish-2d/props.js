import { C, g, wave } from './lib.js';
import { pawPrint } from './cat.js';

export const fish = (x, y, s, dir, color, t, ph = 0) => g(`translate(${x} ${y}) scale(${s * dir} ${s}) rotate(${wave(t, .9, 6, ph)})`, `
  <path d="M-52 0 L-104 ${-38 + wave(t, .35, 12, ph)} Q-88 0 -104 ${38 + wave(t, .35, 12, ph)} Z" fill="${color}"/>
  <path d="M-10 -40 Q10 -78 40 -36 Z" fill="${color}"/>
  <ellipse rx="70" ry="46" fill="${color}"/><path d="M-6 -44 Q14 0 -6 44 M-30 -40 Q-12 0 -30 40" stroke="#fff" stroke-width="9" fill="none" opacity=".55"/>
  <circle cx="36" cy="-10" r="13" fill="#fff"/><circle cx="40" cy="-9" r="7" fill="${C.ink}"/>
  <path d="M48 16 Q56 24 64 14" stroke="${C.ink}" stroke-width="5" fill="none" stroke-linecap="round"/>`);

export const SCHOOL = [['#ff8a3d', 365, 1.15, 0], ['#ffd23d', 455, .85, .35], ['#ff5d8f', 560, 1, .68]];

const water = t => `<rect x="110" y="270" width="860" height="430" fill="url(#sea)"/>
  ${[180, 420, 640, 880].map((x, i) => `<path d="M${x} 710 Q${x + wave(t, 2, 26, i / 4)} 640 ${x + wave(t, 2, 14, i / 4)} ${590 - i % 2 * 40}" stroke="#25a86b" stroke-width="20" fill="none" stroke-linecap="round"/>`).join('')}
  ${[250, 520, 790].map((x, i) => `<circle cx="${x + wave(t, 1.3, 10, i / 3)}" cy="${700 - ((t * 130 + i * 150) % 430)}" r="${10 + i * 3}" fill="none" stroke="#fff" stroke-width="5" opacity=".7"/>`).join('')}`;

const broken = t => `<rect x="110" y="270" width="860" height="430" fill="#d9dbe6"/>
  ${g(`translate(540 400) rotate(${t * 260})`, `<circle r="62" fill="#ff6b6b"/><path d="M-56 -20 Q0 -46 56 -18 M-61 8 Q0 -14 61 10 M-46 38 Q0 18 46 40 M-20 -58 Q12 0 -18 59 M22 -57 Q46 0 20 58" stroke="#c93f4c" stroke-width="7" fill="none" stroke-linecap="round"/>`)}
  <text x="540" y="560" class="t" font-size="58" fill="#3a3d52">Сайт не открылся</text>
  <text x="540" y="626" class="t" font-size="38" fill="#5d6078">рыбок нет</text>`;

export const browser = (t, { dead = false, empty = false, shake = 0 } = {}) => g(`translate(${shake} 0)`, `
  <rect x="98" y="182" width="884" height="530" rx="40" fill="#15172a" opacity=".35" transform="translate(0 16)"/>
  <rect x="98" y="170" width="884" height="542" rx="40" fill="#fff"/>
  <circle cx="150" cy="221" r="14" fill="#ff6b6b"/><circle cx="194" cy="221" r="14" fill="#ffd23d"/><circle cx="238" cy="221" r="14" fill="#4cd07d"/>
  <rect x="284" y="194" width="650" height="54" rx="27" fill="#eceef6"/><text x="609" y="233" class="t" font-size="34" fill="#3a3d52">рыбки онлайн</text>
  <g clip-path="url(#screen)">${dead ? broken(t) : water(t) + (empty ? '' : SCHOOL.map(([c, y, s, p], i) => {
    const dir = i === 1 ? -1 : 1, u = ((t * .2 + p) % 1) * 1140 - 30;
    return fish(dir > 0 ? u : 1080 - u, y + wave(t, 1.4, 16, p), s, dir, c, t, p);
  }).join(''))}</g>`);

export const room = t => `<rect width="1080" height="1920" fill="url(#wall)"/>
  ${[[70, 90], [980, 110], [40, 820], [1010, 930], [180, 60], [860, 60]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${6 + wave(t, 1.6, 2.5, i / 6)}" fill="#fff" opacity=".75"/>`).join('')}
  <path d="M925 796 A66 66 0 1 1 866 880 A60 60 0 0 0 925 796 Z" fill="#ffe9a8"/>`;

export const table = `<rect y="1490" width="1080" height="430" fill="#8a4f3d"/><rect y="1490" width="1080" height="26" fill="#b56c50"/>`;

export const laptop = glow => `<rect x="262" y="1232" width="556" height="286" rx="30" fill="#cfd4e6"/><rect x="262" y="1232" width="556" height="14" rx="7" fill="${glow}"/>
  ${pawPrint(540, 1372, .7, '#6c7391')}<rect x="206" y="1504" width="668" height="34" rx="17" fill="#a9b0c9"/>`;
