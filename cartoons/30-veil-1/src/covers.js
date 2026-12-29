// Обложки серий 1–5: сцена внутри турецкой рамы из frame.js. Номер серии = номер в списке.
import { line, path } from '../../04-zero-gravity/src/kit.js';
import { sky } from '../../29-veil/src/bosphorus.js';
import { layer } from '../../29-veil/src/gl.js';
import { flame, hallBack } from '../../29-veil/src/hall.js';
import { HX, HY, portrait } from '../../29-veil/src/portrait.js';
import { nermin } from './cast.js';
import { frame, title } from './frame.js';
import { bigGem, point } from './props.js';
import { dining, study } from './rooms.js';
import { GOLD, H, MOON, W, at, dark, emir, glow, leyla, rim, warm } from './base.js';
const shade = (g, key, fn, c, rm = MOON) => g.drawImage(layer(key, x => { rim(x, fn, rm); x.globalCompositeOperation = 'source-atop'; x.fillStyle = c; x.fillRect(0, 0, W, H); }), 0, 0);
const scenes = [
  ['ОДНА НОЧЬ', 92, g => { // под фатой, жених за плечом
    sky(g); dark(g, .15, '#1a1040'); glow(g, 540, 800, 760, '#ff9ac0', .2); shade(g, 'c1', q => at(q, 770, 700, () => emir(q, { dir: -1, look: [-.35, .15], rage: .5 }), 0, 1.18), '#0a0a2830');
    rim(g, q => at(q, 390, 850, () => leyla(q, { T: .4, veilK: 1, look: [0, 0], fear: 1, sad: 1 }), -.02, 1.32), GOLD); warm(g, 0, { x: 160, y: 420, amb: '#b0a0c0', c: '#ffc070', a: .5 }); }],
  ['ДО РАССВЕТА', 84, g => { // прячутся при одной свече
    hallBack(g, 12); dark(g, .72, '#0a1040'); glow(g, 540, 950, 760, '#ffa040', .5); rim(g, q => at(q, 350, 800, () => emir(q, { dir: 1, look: [.7, .1], sad: .7 }), 0.03, 1.22), { rim: '#ffb060', dx: 8 });
    rim(g, q => at(q, 760, 850, () => leyla(q, { T: .4, dir: -1, look: [-.7, -.1], fear: .7, sad: .7 }), -.03, 1.24), { rim: '#ffb060', dx: -8 }); flame(g, 548, 1085, 2, .4); warm(g, 0, { x: 545, y: 980, amb: '#6a6ab0', c: '#ffb050', a: .75 }); }],
  ['ХОЗЯЙКА', 100, g => { // мать жениха над Лейлой, между ними изумруд
    dining(g, 0, 10, { off: 1 }); dark(g, .5, '#280a20'); shade(g, 'c3', q => at(q, 530, 690, () => nermin(q, { look: [0, .5], rage: .8 }), 0, 1.3), '#1a041033', { rim: '#ff7a8a', dx: 9 });
    glow(g, 540, 1010, 620, '#2affa0', .28); at(g, 540, 958, () => bigGem(g, .6), 0, .42); warm(g, 0, { x: 540, y: 1000, amb: '#b090b0', c: '#7affc0', a: .15 }); }],
  ['КТО РИСОВАЛ ПОРТРЕТ', 62, g => { // живой портрет и палец в красной краске
    g.fillStyle = '#3a2418'; g.fillRect(0, 0, W, H); at(g, 520, 790, () => { g.translate(-HX, -HY); portrait(g, { rib: 0 }); }, 0, 1.6); const y = 905; path(g, `M640 ${y - 100} C664 ${y - 40} 660 ${y + 30} 634 ${y + 78} C612 ${y + 20} 616 ${y - 50} 640 ${y - 100} Z`, '#d8182c', '#7a0a18', 4);
    for (const [x, l] of [[628, 90], [646, 150]]) line(g, [[x, y + 30], [x, y + 30 + l]], '#c81428', 13); rim(g, q => at(q, 716, 850, () => point(q, undefined, undefined, { paint: 1 }), -.12, 1.2), { rim: '#ffd890' }); warm(g, 0, { x: 200, y: 400, amb: '#a088a8', c: '#ffc070', a: .55 }); }],
  ['БЕЗ ФАТЫ', 96, g => { // открытое лицо, мать и сын за спиной
    dining(g, 0, 10); dark(g, .3, '#1c0a2c'); shade(g, 'c5', q => { at(q, 262, 720, () => nermin(q, { dir: 1, look: [.7, .1], fear: .9 }), 0, 1.02); at(q, 830, 720, () => emir(q, { dir: -1, look: [-.7, .1], sad: .4, fear: .4 }), 0, 1.02); }, '#14082a33');
    glow(g, 540, 800, 620, '#ffe0a0', .5); rim(g, q => at(q, 540, 880, () => leyla(q, { T: .4, look: [0, 0], rage: .4, smile: .3 }), 0, 1.2), { ...GOLD, rim: '#fff0c0' }); warm(g, 0, { x: 540, y: 330, amb: '#c8a8c0', c: '#ffe0a0', a: .5 }); }],
];
export default (g, n = 1) => { const [name, z, fn] = scenes[n - 1]; g.save(); fn(g); g.restore(); frame(g); title(g, String(n), name, z); };
