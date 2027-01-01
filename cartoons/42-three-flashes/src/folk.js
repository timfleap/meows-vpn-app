// Люди на площади и их движения.
import { person } from '../../world3d/person.js';
import { wob } from '../../world3d/util.js';
const A = { skin: '#f4c9ab', dark: '#de967c', dark2: '#a8654e' }, D = { skin: '#c98a62', dark: '#a8643f', dark2: '#7a4428' }, L = { skin: '#f8d8c4', dark: '#e8a58e', dark2: '#b8705a' }, K = { skin: '#8a5a3e', dark: '#6b3f2a', dark2: '#4a2a1c', blush: .4 };
export const OLD = { skin: '#f0c3a2', dark: '#d99076', dark2: '#a8654e', old: 1, cut: 'coat', coat: '#6b5a50', pants: '#3c3a48', shoe: '#3a2620', glove: '#5a3b30', scarf: '#c8322e', beard: '#eceaf0', mustache: '#f6f4f8', bushy: '#f6f4f8', hat: 'ushanka', hatC: '#5b4a44', hat2: '#8a6e58', buttons: [.45, .58, .7], iris: '#2f66a8', iris2: '#7fbcf0' };
export const GIRL = { ...L, cut: 'jacket', coat: '#f2b62e', pants: '#3a4a7a', shoe: '#f2f0f4', hair: 'long', hairC: '#8a4226', hat: 'beanie', hatC: '#f2eef4', pom: '#ffffff', lash: 1, weave: 'quilt', freckles: 1, iris: '#3f7a52', iris2: '#8fd09a' };
export const FOLK = [
  { ...A, coat: '#2f8f86', pants: '#3b3440', shoe: '#eee', hair: 'quiff', hairC: '#2a1c20', scarf: '#f2f2f2' },
  { ...D, coat: '#d8452e', pants: '#2c3a5a', shoe: '#eee', hair: 'curly', hairC: '#1e1418', weave: 'quilt' },
  { ...L, coat: '#7a4ab0', pants: '#2e2c3c', shoe: '#5a3a30', hair: 'fringe', hairC: '#e8b45a', hat: 'santa', hatC: '#d8302a', lash: 1 },
  { ...A, coat: '#3a6ac0', pants: '#4a4038', shoe: '#3a2a24', hair: 'short', hairC: '#6a3a20', hat: 'beanie', hatC: '#e07a2a', hat2: '#f2e6d0', weave: 'quilt' },
  { ...K, coat: '#f0e6d8', pants: '#5a2c3a', shoe: '#3a2a24', hair: 'curly', hairC: '#140e12', scarf: '#e0a030', lash: 1, cut: 'coat' },
  { ...L, coat: '#c83a5a', pants: '#3a3c50', shoe: '#eee', hair: 'long', hairC: '#3a2018', lash: 1, hat: 'beanie', hatC: '#3a5ab0', pom: '#f2f2f2' },
  { ...A, coat: '#4a7a3a', pants: '#3a342c', shoe: '#3a2a24', hair: 'short', hairC: '#c8742a', mustache: '#c8742a', hat: 'cap', hatC: '#4a4238', fat: 1.18 },
  { ...D, coat: '#e08a2a', pants: '#2c3040', shoe: '#eee', hair: 'quiff', hairC: '#16100f', glasses: '#1a1a22', weave: 'quilt' },
  { ...L, coat: '#3aa0c8', pants: '#eee6ee', shoe: '#8a4a5a', hair: 'fringe', hairC: '#b04a2a', hat: 'santa', hatC: '#2f8f5a', lash: 1, freckles: 1 } ];
const B = (t, k = 7.4) => Math.abs(Math.sin(t * k / 2)), S = (t, k = 7.4) => Math.sin(t * k / 2);
export const ACT = {
  dance: (t, s) => ({ crouch: B(t) * .05, side: S(t) * .09, twist: S(t) * .25, R: [-.34 - S(t) * .06, 1.05 + S(t) * .22, .24], L: [.34 - S(t) * .06, 1.05 - S(t) * .22, .24], hr: 'fist', hl: 'fist', tilt: S(t) * .1, FR: [-.1, .068 + Math.max(0, S(t)) * .08, .02], FL: [.1, .068 + Math.max(0, -S(t)) * .08, .02], face: { joy: .75, smile: 1, mouth: .55, brow: .5 } }),
  cheer: (t, s) => ({ crouch: -.0 + B(t) * .04, side: S(t) * .06, R: [-.36 + S(t) * .1, 1.66 + B(t) * .05, .05], L: [.36 + S(t) * .1, 1.66 + B(t) * .05, .05], hr: 'open', hl: 'open', nod: -.15, face: { joy: .8, smile: 1, mouth: .9, brow: .7 } }),
  clap: (t, s) => { const k = .05 + B(t, 11) * .1; return { side: S(t) * .05, R: [-k, 1.18, .36], L: [k, 1.18, .36], hr: 'open', hl: 'open', palmR: [1, 0, 0], palmL: [-1, 0, 0], face: { joy: .5, smile: 1, mouth: .4, brow: .4 } }; },
  laugh: (t, s) => { const k = Math.abs(Math.sin(t * 9 + s)); return { lean: .22 + k * .05, nod: -.25 - k * .06, R: [-.06, .93, .24], L: [.3, .78, .18], hr: 'open', palmR: [0, 0, -1], face: { joy: 1, lid: .9, smile: 1, mouth: .75 + k * .25, brow: .6, noBlink: 1, red: .3 } }; },
  point: (t, s) => ({ lean: .1, R: [-.3, 1.2, .46], hr: 'point', L: [.22, 1.22, .16], hl: 'fist', side: S(t, 9) * .03, face: { joy: .7, smile: 1, mouth: .7 + B(t, 12) * .2, brow: .5 } }),
  film: (t, s) => ({ R: [-.1, 1.27 + wob(t, s) * .008, .42], L: [.1, 1.27 + wob(t, s) * .008, .42], hr: 'hold', hl: 'hold', axR: [0, 1, 0], axL: [0, 1, 0], nod: .02, face: { joy: .5, smile: 1, mouth: .3, brow: .2 } }),
  spark: (t, s) => ({ R: [-.38 + Math.sin(t * 5) * .1, 1.5 + Math.cos(t * 5) * .1, .2], hr: 'hold', axR: [0, 1, .2], side: S(t) * .07, L: [.3, .95, .2], face: { joy: .5, smile: 1, mouth: .5, brow: .6 } }),
  awe: (t, s) => ({ nod: -.42, lean: -.05, face: { look: [0, .8], wide: .7, mouth: .28, smile: 0, brow: .9, wm: .6 } }),
  light: (t, s) => ({ nod: -.4, lean: -.05, R: [-.36, 1.64 + wob(t, s) * .01, .14], hr: 'hold', axR: [0, 1, 0], hintR: [-1, -.3, 0], face: { look: [0, .8], wide: .4, mouth: .15, smile: .6, brow: .8 } }) };
export const folk = (parent, i) => person(Array.isArray(FOLK[i]) ? FOLK[i][0] : FOLK[i], parent);
