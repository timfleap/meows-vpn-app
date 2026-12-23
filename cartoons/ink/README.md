# Движок «Тушь»

Рисованный стиль канала «Бабайка»: неровный контур, плоские цвета, жёсткий свет, бумага. Всё рисуется кодом на Canvas, картинок и чужих файлов нет, кроме двух шрифтов OFL (Sofia Sans Extra Condensed, Rubik Dirt).

| Файл | За что отвечает |
|---|---|
| `src/pen.js` | палитра `C`, кисть: `shape`, `stroke`, `feather` (рваная тень), `hatch` |
| `src/motion.js` | 12 поз в секунду, пружины, камера с параллаксом, моргание, рот по словам |
| `src/paper.js` | бумага, ступенчатый ореол, точки, дождь, заливка тушью |
| `src/type.js` | субтитры по словам, штамп |
| `src/play.js` | сборка ролика из планов, `window.seek(t)` |
| `src/face.js` | общие части лиц и четыре вида света |
| `src/babayka.js`, `linda.js`, `henry.js`, `emily.js` | герои |
| `src/places.js`, `src/church.js` | места |
| `sheet.js`, `sheet.cjs` | лист стиля → `out/sheet.png` |
| `render.cjs`, `encode.sh` | кадры, лист проверки, видео |

    npm install                               # один раз
    node sheet.cjs                            # лист стиля
    node render.cjs 09-ink-test sheet         # лист проверки
    node render.cjs 09-ink-test 3.5 door      # отдельные кадры

Новый ролик: папка рядом с `ink/`, в ней `index.html`, `src/lines.js` (реплики), `src/shots-*.js` (планы), `src/main.js` (начало каждого плана). Кривая — список точек `[x, y]`, третья единица `[x, y, 1]` делает угол острым.
