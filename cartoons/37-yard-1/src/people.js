// Игроки в детских комбинезонах с нашивками, мама и дворники без лиц. Каждый — draw(g, поза) из soft3d/human.js.
import { THREE, ball, part, warp } from '../../soft3d/parts.js';
import { human } from '../../soft3d/human.js';
import { L, all, base, hair, knit, smooth, stache } from '../../soft3d/crew.js';
import { ICON } from './icons.js';
const badge = id => { const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }), g = c.getContext('2d'); g.translate(128, 128); g.scale(2.1, 2.1); ICON[id](g); const t = new THREE.CanvasTexture(c), G = new THREE.Group(), d = part(new THREE.CylinderGeometry(56, 56, 8, 40).rotateX(Math.PI / 2), 'float r=length(p.xy); return mix(vec3(1.,.98,.92),c1,smoothstep(46.,48.,r));', { u: { c1: '#ffcf4a' }, lk: .8 }), q = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), new THREE.MeshBasicMaterial({ map: t, transparent: true })); q.position.z = 6; G.add(d, q); G.position.set(0, 392, 114); G.rotation.x = -.1; return G; };
const overall = (c1, c2, id) => () => { const g = new THREE.Group(); g.add(part(smooth(), base + ` c=mix(c,ink,${L('x', 2)}); c=mix(c,c2,step(abs(y-300.),13.)); c=mix(c,ink,${L('abs(y-300.)-13.', 2)}); } else c=mix(c,c2,step(abs(p.y-300.),13.)); c=mix(c,c2,step(520.,p.y)); return c;`, { u: { c1, c2 }, ns: .008 })); if (id) g.add(badge(id)); return g; };
const pom = c => h => { const p = part(warp(ball(28), (x, y, z) => { const k = 1 + .09 * Math.sin(x * 14) * Math.sin(y * 13) * Math.sin(z * 15); return [x * k, y * k, z * k]; }), c); p.scale.setScalar(.22); p.position.y = 1.32; h.add(p); };
const long = c => h => { const s = part(ball(64), 'return mix(c1,c2,smoothstep(.35,.7,fbm(vec3(p.x*9.,p.y*1.5,p.z*2.))));', { u: { c1: c[0], c2: c[1] }, region: 'float fr=.42+.1*abs(p.x)-.9*smoothstep(.62,.8,abs(p.x)); return p.y-mix(-1.2,fr,smoothstep(.0,.35,p.z));' }); s.scale.set(1.13, 1.14, 1.1); const b = part(warp(ball(40), (x, y, z) => [x * (1 - .1 * y), y, z]), c[0]); b.scale.set(.82, .8, .42); b.position.set(0, -.62, -.62); h.add(b, s); };
const scarf = (c, d) => h => { const s = part(ball(64), 'float q=length(fract(p.xy*4.+p.z*2.)-.5); return mix(c2,c1,smoothstep(.16,.2,q));', { u: { c1: c, c2: d }, region: 'float o=length(vec2(p.x/.77,(p.y+.06)/.72)); return p.z>0.?(o-1.)*.8:1.;' }); s.scale.set(1.12, 1.16, 1.12); const k = part(ball(20), c); k.scale.set(.16, .12, .1); k.position.set(0, -1.08, .62); h.add(s, k); };
const bun = c => h => { const b = part(ball(28), c[0]); b.scale.setScalar(.38); b.position.set(0, 1.12, -.35); h.add(b); };
const HB = ['#7a4a2c', '#9c6840'], HK = ['#2c2230', '#443648'], HR = ['#a8482c', '#c86a40'], HY = ['#d8a04a', '#f0c070'], HG = ['#a8a2b0', '#cfcad6'];
const F = { skin: '#ffd3b0', skin2: '#f0a886' }, T = { skin: '#eebd94', skin2: '#cf9068' }, P = { skin: '#fbdcc6', skin2: '#e0ab98' };
const mk = o => { let d; return (g, p) => (d ??= human(o))(g, p); }, kid = (id, c1, c2, glove, S, brow, iris, head, x = {}) => mk({ ...S, blush: .8, iris, brow, head, body: overall(c1, c2, id), sleeve: 'vec3 c=c1; c=mix(c,c2,step(.86,p.x)); c=mix(c,ink,smoothstep(.012,.007,abs(p.x-.86))); return c;', sleeveU: { c1, c2 }, leg: c1, glove, shoe: c2, ...x });
export const WHO = {
  sanya: kid('sanya', '#f0a83c', '#7a4a34', '#d8584a', F, HB[0], '#3f8a6a', hair(HB)),
  vera: kid('vera', '#d8485a', '#f4e4d0', '#f4e4d0', F, HR[0], '#4a7ac8', all(long(HR), knit('#f0dcc8'), pom('#ffffff'))),
  artur: kid('artur', '#3f62c0', '#26305c', '#26305c', T, HK[0], '#5a3a28', all(hair(HK), stache(HK[0]), knit('#33304a'))),
  zina: kid('zina', '#8a5ab8', '#e8c060', '#e8c060', { ...P }, HG[0], '#6a7a9a', all(hair(HG), scarf('#e0506a', '#fff0d8')), { old: 1 }),
  ball: kid('ball', '#4aa85c', '#2c6a44', '#e8a03c', F, HY[0], '#4a7ac8', all(hair(HY), knit('#e8a03c'), pom('#fff0c0')), { fat: 1.24 }),
  fish: kid('fish', '#38a0b0', '#1f6478', '#ff8a5a', T, HK[0], '#5a3a28', all(hair(HK), knit('#ff8a5a'))),
  bear: kid('bear', '#a86a44', '#6a3c2c', '#6a3c2c', F, HB[0], '#5a7a4a', all(hair(HB), knit('#c89058'), pom('#fff0d8')), { fat: 1.12 }),
  umb: kid('umb', '#e07ab0', '#a03c78', '#a03c78', P, HK[0], '#5a4a8a', all(long(HK), knit('#a03c78'))),
  mush: kid('mush', '#c8c050', '#7a7a34', '#d8584a', P, HR[0], '#4a7a5a', all(hair(HR), knit('#d8584a'), pom('#fff'))),
  leaf: kid('leaf', '#7ac070', '#3f7a48', '#3f7a48', T, HB[0], '#5a3a28', all(long(HB), knit('#f0d060'), pom('#f0d060'))),
  star: kid('star', '#6a6ae0', '#ffd040', '#ffd040', F, HY[0], '#4a7ac8', all(hair(HY), knit('#6a6ae0'), pom('#ffd040'))),
  home: kid('home', '#e08a5a', '#8a4030', '#8a4030', P, HG[0], '#6a6a8a', all(hair(HG), stache(HG[0]), knit('#8a4030')), { old: 1 }),
};
export const home = mk({ ...F, iris: '#3f8a6a', brow: HB[0], head: hair(HB), body: overall('#8a94a8', '#5a6278'), sleeve: '#8a94a8', leg: '#3f4a6a' });
export const boy = mk({ ...F, blush: .9, iris: '#3f8a6a', brow: HB[0], head: hair(HB), body: overall('#e8584a', '#ffd890'), sleeve: '#e8584a', leg: '#3f62a0' });
export const mom = mk({ ...F, blush: .8, iris: '#7a5030', brow: HB[0], head: all(long(HB), bun(HB)), body: overall('#6ab0a0', '#fff0d8'), sleeve: '#6ab0a0', leg: '#4a3a4a' });
const shade = { skin: '#241a34', skin2: '#1a1228' };
export const janitor = mk({ ...shade, nose: '#241a34', blush: 0, noFace: 1, brow: '#241a34', head: h => { const s = part(warp(ball(56), (x, y, z) => [x * 1.12, y > 0 ? y * 1.02 : y, z * 1.12]), '#5c6478', { region: 'return p.y-.12;' }), v = part(ball(32), '#3c4256'); v.scale.set(.72, .07, .42); v.position.set(0, .16, 1.0); v.rotation.x = .25; h.add(s, v); }, body: () => part(smooth(), 'vec3 c=c1; float az=abs(p.x); if(p.y>300.&&p.y<520.){ c=c2; c=mix(c,vec3(1.,.95,.6),step(abs(p.y-370.),14.)); } if(p.z>0.) c=mix(c,ink,smoothstep(3.5,2.,az)); c=mix(c,ink,smoothstep(3.5,2.,abs(p.y-300.))); return c;', { u: { c1: '#5c6478', c2: '#ff8a34' }, ns: .008 }), sleeve: '#5c6478', leg: '#4a4256', glove: '#d8c8a8', shoe: '#2c2434' });
