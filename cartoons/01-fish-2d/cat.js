import { C, g, wave } from './lib.js';

const ear = (side, drop, hood) => g(`translate(${side * 118} -118) rotate(${side * (12 + drop * 62)}) scale(${side} 1)`, `
  <path d="M-62 40 Q-34 -70 14 -132 Q62 -60 72 52 Z" fill="${C.fur}" stroke="${hood ? C.hoodDark : C.furHi}" stroke-width="8" stroke-linejoin="round"/>
  <path d="M-28 30 Q-10 -44 14 -88 Q40 -40 44 36 Z" fill="${C.pink}"/>`);

function eye(side, { look, blink, mood }) {
  const x = side * 82;
  const line = d => `<path d="${d}" fill="none" stroke="${C.lime}" stroke-width="15" stroke-linecap="round"/>`;
  if (mood === 'happy' || (mood === 'wink' && side > 0)) return line(`M${x - 44} 4 Q${x} -58 ${x + 44} 4`);
  if (blink) return line(`M${x - 44} -6 Q${x} 20 ${x + 44} -6`);
  const sad = mood === 'sad';
  const [rx, ry] = sad ? [40, 48] : [mood === 'wow' || mood === 'shock' ? 34 : 25, 42];
  return `<ellipse cx="${x}" cy="-8" rx="58" ry="62" fill="url(#eye)"/>
    <ellipse cx="${x + look[0] * 20}" cy="${-8 + look[1] * 16}" rx="${rx}" ry="${ry}" fill="${C.ink}"/>
    <circle cx="${x + look[0] * 20 - 13}" cy="${-27 + look[1] * 16}" r="14" fill="#fff"/>
    <circle cx="${x + look[0] * 20 + 13}" cy="${10 + look[1] * 16}" r="7" fill="#fff" opacity=".8"/>
    ${sad ? `<path d="M${x - 66} ${side < 0 ? -34 : -78} L${x + 66} ${side < 0 ? -78 : -34} V-90 H${x - 66} Z" fill="${C.fur}"/>` : ''}`;
}

function mouth(mood) {
  const s = `fill="none" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"`;
  if (mood === 'sad') return `<path d="M-30 106 Q0 78 30 106" ${s}/>`;
  if (mood === 'shock') return `<ellipse cx="0" cy="108" rx="20" ry="24" fill="#7a2136"/>`;
  if (mood === 'happy' || mood === 'wow')
    return `<path d="M-38 78 Q0 92 38 78 Q34 134 0 136 Q-34 134 -38 78 Z" fill="#7a2136"/><ellipse cx="0" cy="122" rx="20" ry="12" fill="${C.pink}"/>`;
  return `<path d="M-40 80 Q-20 104 0 80 Q20 104 40 80" ${s}/>`;
}

const whiskers = [-1, 1].map(s => [-14, 6, 26].map(dy =>
  `<path d="M${s * 92} ${66 + dy * .6} Q${s * 160} ${56 + dy} ${s * 224} ${62 + dy * 1.8}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>`).join('')).join('');

export const head = o => {
  const { drop = 0, hood = false, mood = 'calm', look = [0, 0], blink = false } = o;
  const p = { mood, look, blink };
  return `${hood ? `<path d="M0 -236 C150 -222 246 -110 240 30 C236 130 160 206 0 208 C-160 206 -236 130 -240 30 C-246 -110 -150 -222 0 -236 Z" fill="${C.hood}" stroke="${C.hoodDark}" stroke-width="8"/>` : ''}
    ${ear(-1, drop, hood)}${ear(1, drop, hood)}
    <path d="M0 -158 C126 -158 204 -88 204 14 C204 112 118 162 0 162 C-118 162 -204 112 -204 14 C-204 -88 -126 -158 0 -158 Z" fill="${C.fur}" stroke="${hood ? C.hoodDark : C.furHi}" stroke-width="8"/>
    ${eye(-1, p)}${eye(1, p)}
    <ellipse cx="-34" cy="78" rx="46" ry="34" fill="#4d5169"/><ellipse cx="34" cy="78" rx="46" ry="34" fill="#4d5169"/>
    ${mouth(mood)}<path d="M-19 50 Q0 42 19 50 Q12 70 0 72 Q-12 70 -19 50 Z" fill="${C.pink}"/>${whiskers}`;
};

export const paw = (x, y, r = 0) => g(`translate(${x} ${y}) rotate(${r})`, `
  <ellipse rx="58" ry="44" fill="${C.fur}" stroke="${C.furHi}" stroke-width="7"/>
  <path d="M-18 12 V38 M18 12 V38" stroke="${C.furHi}" stroke-width="7" stroke-linecap="round"/>`);

export const pawPrint = (x, y, s, fill = C.ink) => g(`translate(${x} ${y}) scale(${s})`, `
  <g fill="${fill}"><ellipse cx="-74" cy="-14" rx="24" ry="34" transform="rotate(-22 -74 -14)"/>
  <ellipse cx="-30" cy="-62" rx="26" ry="38"/><ellipse cx="30" cy="-62" rx="26" ry="38"/>
  <ellipse cx="74" cy="-14" rx="24" ry="34" transform="rotate(22 74 -14)"/>
  <path d="M0 -6 C34 -6 44 26 66 48 C86 72 60 100 32 90 Q0 80 -32 90 C-60 100 -86 72 -66 48 C-44 26 -34 -6 0 -6 Z"/></g>`);

export function cat(t, o) { // o: x, y, s, tilt + параметры головы
  const col = o.hood ? C.hood : C.fur, edge = o.hood ? C.hoodDark : C.furHi;
  const breathe = 1 + wave(t, 2.2, .012), tail = wave(t, o.mood === 'happy' ? .7 : 2.4, 14);
  return g(`translate(${o.x} ${o.y}) scale(${o.s})`, `
    ${g(`rotate(${tail} 150 420)`, `<path d="M130 430 C330 420 350 250 280 170" fill="none" stroke="${C.furHi}" stroke-width="66" stroke-linecap="round"/><path d="M130 430 C330 420 350 250 280 170" fill="none" stroke="${C.fur}" stroke-width="52" stroke-linecap="round"/>`)}
    <path d="M-120 110 C-210 240 -214 430 -180 520 H180 C214 430 210 240 120 110 Z" fill="${col}" stroke="${edge}" stroke-width="8" transform="scale(${breathe} 1)"/>
    ${o.hood ? pawPrint(0, 290, .5, C.lime) : ''}
    ${g(`rotate(${o.tilt || 0} 0 120)`, head(o))}`);
}
