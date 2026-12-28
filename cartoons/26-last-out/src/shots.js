// Что появляется поверх картины в каждом плане; время — от слов диктора
import { g, W, H, C, cl, out, pop, at, txt, ring, tag, dim } from '../../25-diamonds/src/lib.js';
import { map, card, chevrons } from './map.js';
const word = (w, n = 0) => T.words.filter(q => q.w === w)[n].a, X = 540, red = a => { const v = g.createRadialGradient(X, 960, 500, X, 960, 1200); v.addColorStop(0, 'rgba(255,20,30,0)'); v.addColorStop(1, `rgba(255,20,30,${a})`); g.fillStyle = v; g.fillRect(0, 0, W, H); };
const num = (s, sub, col, k, y = 560, r = 250) => at(X, y, pop(k / .3), () => { ring(0, 0, r, cl(k / .7), col, 30); txt(s, 0, sub ? -34 : 6, s.length > 3 ? 150 : 220, col, { glow: col }); if (sub) txt(sub, 0, 118, sub.length > 5 ? 56 : 70); });
const step = (n, s, q, col = C.y, y = 400) => { at(X, y, pop(q / .3), () => { g.save(); g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 30; g.fillStyle = col; g.beginPath(); g.roundRect(-440, -80, 880, 160, 80); g.fill(); g.fillStyle = C.dark; g.beginPath(); g.arc(-360, 0, 64, 0, 7); g.fill(); g.restore(); g.shadowBlur = 0; txt(n, -360, 5, 92, col); g.font = '900 60px M'; g.fillStyle = C.dark; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 50, 5); }); };
export const over = {
  crowd(q, d, t) { red(.35 + .25 * Math.sin(t * 8)); at(X, 420, pop((t + .3) / .35) * (1 + .03 * Math.sin(t * 9)), () => { txt('ТУПИК', 0, 0, 210, C.r, { glow: '#ff2020' }); }, 1, -.04); },
  boy(q, d, t) { const a = word('пятнадцать.') - .1; if (t < a) at(X, 420, 1 + .06 * Math.sin(q * 6), () => txt('?', 0, 0, 260, C.y, { glow: '#ff9d00' }), cl(q / .2)); else num('15', 'ЛЕТ', C.y, t - a, 420, 230); },
  hall(q) { tag('22 МАРТА 2024', X, 400, 68, (q - .1) / .25, C.y); },
  stage(q) { tag('ТЫСЯЧИ ЛЮДЕЙ', X, 400, 62, (q - .1) / .25, C.y); },
  cloak(q, d, t) { tag('МИНУС ПЕРВЫЙ ЭТАЖ', X, 330, 52, (q - .1) / .25, C.y); tag('ИСЛАМ, 8 КЛАСС', X, 470, 62, (t - word('Ислам.') + .1) / .25, C.g); },
  card(q, d, t) { dim(.45); const b = pop((t - word('служебная') + .2) / .35); if (b < .01) at(X, 600, 1 + .05 * Math.sin(q * 7), () => txt('ЗАПОМНИ', 0, 0, 160, C.y, { glow: '#ff9d00' }), cl(q / .2)); card(X, 640, 1.45 * b, C.y, t); },
  lock(q, d, t) { tag('СОСЕДНЕЕ ЗДАНИЕ', X, 370, 58, (t - word('соседнее') + .1) / .25, C.g); },
  brief(q, d, t) { const a = word('выводи') - .1; map(q, t, { key: cl((t - a) / .3), right: cl((t - a) / 1.6) }); tag('ИНСТРУКТАЖ', X, 215, 50, q / .25, C.y); },
  ears(q, d, t) { const k = (t - word('Он', 0) + .05) / .25; at(X, 420, 1, () => txt('МИМО УШЕЙ', 0, 0, 120, '#aab2c2'), k > 0 ? 0 : cl(q / .2)); if (k > 0) at(X, 420, pop(k), () => txt('ЗАПОМНИЛ', 0, 0, 142, C.g, { glow: '#1ea653' })); },
  eve(q, d, t) { red(.35 + .25 * Math.sin(t * 8)); },
  wrong(q, d, t) { const a = word('Впереди') - .1; map(q, t, { wrong: cl(q / 2), dead: cl((t - a) / .3) }); },
  dead(q, d, t) { red(.4); at(X, 520, 1.7 - .7 * out((t - word('ловушка.') + .15) / .18), () => { txt('ЛОВУШКА', 0, 0, 160, '#fff', { glow: '#ff2020' }); g.strokeStyle = C.r; g.lineWidth = 14; g.beginPath(); g.roundRect(-480, -135, 960, 270, 20); g.stroke(); }, cl((t - word('ловушка.') + .15) / .1), -.06); },
  three(q, d, t) {   // три поступка: третий красный
    dim(.55); const hot = (t - word('третья') + .1) / .3; [1, 2, 3].forEach(i => at(X + (i - 2) * 320, 620, pop((q - .1 - i * .22) / .3) * (i === 3 ? 1 + .14 * pop(hot) : 1 - .1 * cl(hot)), () => { const c = i === 3 && hot > 0 ? C.r : C.y; g.save(); g.shadowColor = c; g.shadowBlur = 50; g.fillStyle = 'rgba(9,14,32,.96)'; g.beginPath(); g.roundRect(-135, -190, 270, 380, 36); g.fill(); g.strokeStyle = c; g.lineWidth = 11; g.stroke(); g.restore(); txt(String(i), 0, i === 3 && hot > 0 ? -30 : 6, 220, c, { glow: c }); if (i === 3 && hot > 0) txt('ЖИЗНЬ', 0, 130, 54, '#fff'); }));
  },
  shout(q, d, t) { step('1', 'КРИКНУЛ, КУДА', q, C.y, 250); const k = t - word('бегите') + .1; if (k > 0) { chevrons(X - 60, 800, t, C.g); at(X, 950, pop(k / .3), () => txt('В ЭКСПО!', 0, 0, 150, C.g, { glow: '#1ea653' })); } },
  second(q, d, t) { step('2', 'ОТКРЫЛ ДВЕРЬ', q); card(X, 740 - 900 * (1 - out((t - word('Та') + .1) / .3)), 1.15, C.y, t); },
  open(q, d, t) { at(X, 480, pop(q / .22), () => txt('ОТКРЫТО', 0, 0, 180, C.g, { glow: '#1ea653' })); },
  could(q, d, t) { step('3', 'НЕ УБЕЖАЛ', q, C.r); },
  pass(q, d, t) { const b = word('Смотрит,') - .1; if (t < b) tag('СНАЧАЛА ЛЮДИ', X, 400, 66, (q - .1) / .25, C.y); else tag('СЗАДИ НИКОГО?', X, 400, 66, (t - b) / .25); },
  last(q, d, t) { const k = (t - word('последним.') + .1) / .3; at(X, 440, pop(k), () => txt('ПОСЛЕДНИМ', 0, 0, 130, C.y, { glow: '#ff9d00' })); },
  smoke(q, d, t) { red(.3 + .2 * Math.sin(t * 7)); },
  street(q, d, t) { const b = word('Около') - .1, e = word('Все', 1) - .1; if (t < b) num('15', 'МИНУТ', C.y, q); else if (t < e) num('~' + Math.round(100 * out((t - b) / .8)), 'ЧЕЛОВЕК', C.g, t - b); else at(X, 520, pop((t - e) / .3), () => txt('ВСЕ ЖИВЫ', 0, 0, 148, C.g, { glow: '#1ea653' })); },
  home() {}, candles(q, d, t) { at(X, 430, 1, () => { txt('ПОЧТИ 150', 0, 0, 130, '#fff', { glow: '#ffb347' }); txt('НЕ ВЕРНУЛИСЬ ДОМОЙ', 0, 110, 58, '#ffe2b8'); }, cl((t - word('почти') + .1) / .6)); },
  medal(q) { tag('ЗА СПАСЕНИЕ ПОГИБАВШИХ', X, 380, 46, (q - .1) / .25, C.y); },
  flats(q, d, t) { const a = word('А', 1) - .1; tag('ПОМОЩЬ С ЖИЛЬЁМ', X, 370, 56, (q - .2) / .25, C.y); if (t > a) { tag('ДАННЫЕ RT, ИЮЛЬ 2025', X, 240, 40, (t - a) / .25, C.b); const k = out((t - word('не', 3) + .1) / .3); if (k > 0) { g.save(); g.strokeStyle = C.r; g.lineWidth = 24; g.lineCap = 'round'; g.shadowColor = C.r; g.shadowBlur = 30; g.beginPath(); g.moveTo(160, 395); g.lineTo(160 + 760 * k, 395 - 50 * k); g.stroke(); g.restore(); } } },
  keys(q) { tag('ОТ ОБЛАСТИ', X, 380, 56, (q - .1) / .25, C.g); },
  club(q) { tag('ПОСЛЕ ШКОЛЫ', X, 380, 56, (q - .1) / .25, C.y); },
  quote(q, d, t) { dim(.25); at(X, 460, 1, () => { txt('«Я НЕ ГЕРОЙ»', 0, 0, 120, '#fff', { glow: '#ffb347' }); }, cl((t - word('«Я') + .1) / .4)); },
  choice(q, d, t) {   // выбор зрителя
    dim(.25); const a = word('первым...') - .15, b = word('последним?') - .15, p1 = word('Один.') - .1, p2 = word('Два.') - .1, box = (x, n, s, col, k, hot) => at(x, 660, pop(k / .3) * (1 + .08 * hot), () => { g.save(); g.shadowColor = col; g.shadowBlur = 40 + 50 * hot; g.fillStyle = 'rgba(9,14,32,.92)'; g.beginPath(); g.roundRect(-225, -250, 450, 500, 44); g.fill(); g.strokeStyle = col; g.lineWidth = 12; g.stroke(); g.restore(); txt(n, 0, -50, 270, col, { glow: col }); txt(s, 0, 160, 50); });
    const h = (x, y) => cl((t - x) / .15) * (1 - cl((t - y) / .15)); box(290, '1', 'ПЕРВЫМ', C.y, t - a, h(p1, p2)); box(790, '2', 'ПОСЛЕДНИМ', C.g, t - b, h(p2, p2 + 1)); tag('НАПИШИ 1 ИЛИ 2', X, 1010, 54, (t - word('Напиши.') + .15) / .25);
  },
};
