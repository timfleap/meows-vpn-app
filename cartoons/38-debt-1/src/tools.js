// Поставить героя, говорящий рот, гримасы, меловая надпись.
import { clamp, el, at, rng } from './set.js';
import { WHO } from './people.js';
const N = Object.keys(WHO);
export const talk = (T, on, a = .4) => on ? .1 + a * Math.abs(Math.sin(T * 9.5) * Math.cos(T * 3.1)) : 0;
export const put = (g, f, x, y, s, p, sh = 1) => { if (sh) el(g, x, y + 4, 190 * s, 36 * s, '#0a0c1c77'); at(g, x, y, () => (typeof f === 'string' ? WHO[f] : f)(g, { seed: typeof f === 'string' ? N.indexOf(f) : 3, smile: -.3, ...p }), p.rot ?? 0, s); };
export const fear = { wide: 1, pup: .4, smile: -.8, brow: .7, lift: .8 }, grim = { smile: -.4, brow: -.25 }, tired = { smile: -.5, brow: .35, shut: .4 };
const CH = {}; export function title(g, s, x, y, z, k, c = '#ffffff') { // надпись мелом, проявляется слева направо
  if (k <= 0) return; const id = s + z + c; if (!CH[id]) { const q = Object.assign(document.createElement('canvas'), { width: 1300, height: Math.ceil(z * 1.7) }), h = q.getContext('2d'), r = rng(3); h.font = `900 ${z}px MB`; h.textAlign = 'center'; h.textBaseline = 'middle'; h.translate(650, z * .85); h.fillStyle = c; h.fillText(s, 0, 0); h.globalCompositeOperation = 'destination-out'; h.lineCap = 'round'; for (let i = 0; i < 520; i++) { const X = -650 + r() * 1300, Y = -z * .8 + r() * z * 1.6, l = 12 + r() * 60; h.globalAlpha = .25 + r() * .6; h.lineWidth = 1 + r() * 2.6; h.beginPath(); h.moveTo(X, Y); h.lineTo(X + l, Y - l * .7); h.stroke(); } for (let i = 0; i < 1500; i++) { h.globalAlpha = r(); h.fillRect(-650 + r() * 1300, -z * .8 + r() * z * 1.6, 1 + r() * 4, 1 + r() * 4); } h.globalCompositeOperation = 'source-over'; CH[id] = { q, w: h.measureText(s).width + 40 }; }
  const { q, w } = CH[id]; g.save(); g.beginPath(); g.rect(x - w / 2, y - z, w * clamp(k), z * 2); g.clip(); g.globalAlpha *= .92; g.drawImage(q, x - 650, y - z * .85); g.restore(); }
