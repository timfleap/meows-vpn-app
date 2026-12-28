// Инфографика поверх картины: что появляется в каждом плане. Время — от слов диктора.
import { g, W, H, C, cl, out, pop, at, txt, ring, node, link, tag, dim } from './lib.js';
import { dna, panel, drop, scan } from './extra.js';
const word = (w, n = 0) => T.words.filter(q => q.w === w)[n].a, X = 540;
export const over = {
  vault(q, d, t) {   // сумма набегает вместе с голосом
    const k = out((t + .1) / 2.4), v = Math.round(100e6 * k / 1e5) * 1e5, hot = cl((t - word('долларов.')) / .2);
    dim(.16); drop(t, 34); at(X, 470, pop((t + .3) / .35) * (1 + .07 * Math.sin(Math.PI * hot)), () => { txt('$' + v.toLocaleString('ru-RU').replace(/\s/g, ' '), 0, 0, 128, C.y, { glow: '#ff9d00' }); });
  },
  bread(q, d, t) {   // улика обведена красным
    const s = t - word('бутерброда.'); dim(.12); if (s > -.15) { const k = out((s + .15) / .45); g.save(); g.strokeStyle = C.r; g.lineWidth = 17; g.lineCap = 'round'; g.shadowColor = C.r; g.shadowBlur = 40; g.beginPath(); g.ellipse(X, 800, 440, 370, -.08, -1.9, -1.9 + 6.7 * k); g.stroke(); g.restore(); }
    tag("УЛИКА №1", X, 340, 62, (s - .2) / .25);
  },
  city(q) { tag('ФЕВРАЛЬ 2003', X, 560, 70, (q - .05) / .22, C.y); },
  door(q, d, t) {   // защита загорается по пунктам
    const a = word('Его') - .5, L = ['СТАЛЬНАЯ ДВЕРЬ', 'ДАТЧИК ТЕПЛА', 'ДАТЧИК ДВИЖЕНИЯ', 'КОДОВЫЙ ЗАМОК']; dim(.3 * cl((t - a) / .3)); scan(q);
    L.forEach((s, i) => { const k = (t - a - i * .3) / .25, y = 380 + i * 142; at(X - 60 * (1 - out(k)), y, k > 0 ? 1 : 0, () => { g.fillStyle = 'rgba(9,14,32,.9)'; g.beginPath(); g.roundRect(-400, -56, 800, 112, 22); g.fill(); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 3; g.stroke(); txt(s, -300, 3, 50, C.w, { al: 'left' }); g.save(); g.shadowColor = C.g; g.shadowBlur = 30; g.fillStyle = C.g; g.beginPath(); g.arc(-346, 0, 17, 0, 7); g.fill(); g.restore(); }, cl(k * 2)); });
  },
  trader(q, d, t) {   // кольцо «2 года», потом бирка на герое
    const a = word('два') - .25, b = word('тихий') - .1, up = out((t - b + .3) / .4); dim(.28 * (1 - up));
    at(X + 330 * up, 600 - 330 * up, pop((t - a) / .3) * (1 - .5 * up), () => { ring(0, 0, 250, cl((t - a) / .9), C.y, 30); txt('2', 0, -36, 270, C.y, { glow: '#ff9d00' }); txt('ГОДА', 0, 122, 74); });
    tag('ТОРГОВЕЦ', X, 545, 58, (t - word('торговец')) / .25, C.y);
  },
  gang(q, d, t) { tag('15–16 ФЕВРАЛЯ', X, 420, 62, (q - .1) / .25); for (let i = 0; i < 3; i++) { const k = ((t * 1.3 + i / 3) % 1); g.save(); g.globalAlpha = Math.sin(Math.PI * k) * .9; g.strokeStyle = C.r; g.lineWidth = 16; g.lineCap = g.lineJoin = 'round'; g.shadowColor = C.r; g.shadowBlur = 25; const y = 540 + 130 * k; g.beginPath(); g.moveTo(X - 60, y); g.lineTo(X, y + 44); g.lineTo(X + 60, y); g.stroke(); g.restore(); } },
  alarm(q, d, t) { dim(.45); panel(q, t, (t - word('молчала.')) / .2); },
  boxes(q, d, t) {
    const a = word('ста') - .3, k = out((t - a) / .9), e = cl((t - word('пусты.')) / .15); dim(.22); at(X, 610, pop((q - .02) / .3), () => { ring(0, 0, 270, k, e ? C.r : C.y, 32); txt(Math.round(100 * k) + '+', 0, -26, 158, e ? C.r : C.y, { glow: e ? '#ff2020' : '#ff9d00' }); txt(e ? 'ПУСТЫ' : 'ЯЧЕЕК', 0, 118, 66); });
  },
  road(q, d, t) {   // «идеально» — и зачёркнуто
    const s = t - word('мусор'), k = out(s / .3); dim(.2); at(X, 470, pop((q - .1) / .3), () => { txt('ИДЕАЛЬНО', 0, 0, 142, s > 0 ? '#aab2c2' : C.g, s > 0 ? {} : { glow: '#1ea653' }); if (k > 0) { g.save(); g.strokeStyle = C.r; g.lineWidth = 26; g.lineCap = 'round'; g.shadowColor = C.r; g.shadowBlur = 40; g.beginPath(); g.moveTo(-460, 34); g.lineTo(-460 + 920 * k, 34 - 68 * k); g.stroke(); g.restore(); } }, 1, -.05);
  },
  bag(q, d, t) {   // что нашли в мешке
    const a = word('Конверты') - .05, b = word('надкусанный') - .15; dim(.3); link([[X, 400], [X, 620], [280, 620], [280, 700]], (t - a) / .35, C.y); link([[X, 400], [X, 620], [800, 620], [800, 700]], (t - b) / .3, C.r);
    node("bag", X, 360, 170, "#dfe6f5", pop((q + .1) / .25), { z: .6, x: .78, y: .76 }); node("bag", 280, 850, 165, C.y, pop((t - a - .22) / .3), { z: .55, x: .3, y: .87 }); node('bread', 800, 850, 165, C.r, pop((t - b - .2) / .3), { z: .75, y: .55 });
    tag('КОНВЕРТЫ', 280, 1052, 42, (t - a - .35) / .25, C.y); tag('БУТЕРБРОД', 800, 1052, 42, (t - b - .35) / .25);
  },
  dna(q, d, t) {   // спираль, потом совпадение
    const a = word('ДНК') - .1, b = word('торговца.') - .25, m = out((t - b) / .4); dim(.35); dna(t, out((t - a) / .6), 1 - .75 * m);
    if (m > 0) { link([[250, 600], [830, 600]], (t - b) / .3, C.r); node('bread', 250, 600, 180, C.r, pop((t - b) / .25), { z: .75, y: .55 }); node('trader', 830, 600, 180, C.r, pop((t - b - .15) / .25), { z: .5, y: .13 }); tag('СОВПАДЕНИЕ', X, 900, 70, (t - b - .4) / .25); }
  },
  cell(q, d, t) { const a = word('десять') - .15; dim(.05); at(X, 350, .84 * pop((t - a) / .28), () => { ring(0, 0, 250, cl((t - a) / .7), C.y, 30); txt('10', 0, -34, 230, C.y, { glow: '#ff9d00' }); txt('ЛЕТ', 0, 118, 76); }); },
  gems(q, d, t) {   // камни гаснут, остаётся вопрос
    const k = cl((t - word('нашли')) / .9); dim(.12 + .5 * k); drop(t, 22, 1 - k); const s = (t - word('сих')) / .3; at(X, 600, pop(s) * (1 + .03 * Math.sin(t * 5)), () => txt('ГДЕ ОНИ?', 0, 0, 158, C.r, { glow: '#ff2020' }));
  },
};
