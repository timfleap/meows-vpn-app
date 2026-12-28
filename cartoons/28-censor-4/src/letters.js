// Письма серии 4. L6 — письмо Коли: по первым буквам СКУЧАЮ, по пропущенным ЖУРНАЛ. L7 — последнее письмо Графа. Проверка: node src/letters.js
import { at, box, clamp, line, path } from '../../04-zero-gravity/src/kit.js';
import { INK } from '../../warm/src/head.js';
import { HX, LY, hw, sheet } from '../../22-censor-1/src/paper.js';
const RAW = ['Сверчок в углу жуж[ж]ит.', 'Каждое [у]тро каша.', 'Уснуть бывает т[р]удно.', 'Читаю длин[н]ый роман.', 'А ш[а]рф не забывай.', 'Юбку надень тёп[л]ую.'];
export const GAPS = RAW.map(s => s.match(/^(.*)\[(.)\](.*)$/).slice(1)), L6 = GAPS.map(([a, , c]) => a + c), MISS = GAPS.map(q => q[1]);
export const L7 = ['Погода у нас хорошая.', 'Рыбу ловим с Тамарой.', 'Огурцы посадили.', 'Щенка взяли, рыжего.', 'Адвокат помог, я дома.', 'Юбилей у нас в мае.']; // шифр зритель читает сам, в ролике не подсказываем
for (const [s, w] of [[L6.map(q => q[0]), 'СКУЧАЮ'], [MISS, 'журнал'], [L7.map(q => q[0]), 'ПРОЩАЮ']]) if (s.join('') !== w) throw new Error(s.join(''));
// n — сколько пропущенных букв встало на место, red — сколько ошибок подчёркнуто, word — собирать ли слово внизу листа
export function typos(g, { n = 0, red = 0, word = 1 } = {}) {
  sheet(g); GAPS.forEach(([a, b, c], i) => { const y = LY(i), k = clamp(n - i), r = clamp(red - i); hw(g, a[0], HX, y, 78); g.font = '400 78px MS'; let x = HX + g.measureText(a[0]).width + 3; hw(g, a.slice(1), x, y, 66); g.font = '400 66px MS'; x += g.measureText(a.slice(1)).width; const q = 74 * k; hw(g, c, x + q, y, 66);
    if (r > 0 && k < 1) { path(g, `M${x - 22} ${y + 48} L${x} ${y + 20} L${x + 22} ${y + 48}`, null, '#e03a3a', 9); g.font = '400 66px MS'; const w = Math.min(60, g.measureText(c).width); line(g, [[x - 60 * r, y + 58], [x + w * r, y + 54]], '#e03a3a', 7); }
    if (k > 0) at(g, x + 36, y - 4, () => { box(g, -36, -48, 72, 96, '#ffd23e', 16, INK, 5); hw(g, b, 0, 0, 84, '#a01830', 'center'); }, 0, 1 + .7 * (1 - k)); });
  if (word) MISS.forEach((b, i) => { const k = clamp(n - i); if (k > 0) at(g, -330 + i * 132, 300, () => { box(g, -58, -74, 116, 148, n > 5.9 ? '#ff5a4a' : '#ffd23e', 20, INK, 7); g.font = '900 104px MB'; g.fillStyle = n > 5.9 ? '#fff' : '#a01830'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.toUpperCase(), 0, 8); }, 0, 1 + .6 * (1 - k)); });
}
