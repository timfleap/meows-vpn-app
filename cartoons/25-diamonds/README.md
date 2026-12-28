# «Бриллианты» — документальная история, 31 секунда

Ограбление Алмазного центра в Антверпене, февраль 2003 года. Проба нового формата: диктор рассказывает реальную историю, поверх нарисованных ночных сцен — счётчики, бирки, связи и крупные титры по словам.

## Факты
Проверены по выдаче поиска: [Wikipedia](https://en.wikipedia.org/wiki/Antwerp_diamond_heist), [Vlaanderen Vroeger](https://vlaanderenvroeger.be/en/true-crime/antwerp-diamond-heist.html), [Casepin](https://casepin.org/case/antwerp-diamond-heist-2003), [Antwerpist](https://antwerpist.com/antwerp-diamond-heist/). Сами страницы из контейнера не открываются.
Число ячеек в источниках разное (109 или 123), поэтому «больше ста». Число ступеней защиты спорное, его не называем. Имени осуждённого нет, лица не показываем.

## Как устроено
| Файл | Что делает |
|---|---|
| `voice/` | дубль диктора (ElevenLabs, голос Fuad) и время слов; «-» перед словом — вырезано |
| `plan.py` | убирает паузы, ускоряет в 1,15 раза, считает планы → `out/timing.js` |
| `pictures.py`, `motion.txt` | запросы к картинкам (SDXL) и живым сценам (LTX-Video), см. `../24-peter/paint/` |
| `bg.py` | подвижные фоны → `out/bg` |
| `src/shots.js`, `src/extra.js`, `src/lib.js` | инфографика каждого плана и её детали |
| `src/captions.js` | титры: слово загорается, когда его говорят |
| `audio.py` | голос, удары, тихая музыка → `out/mix.wav` |

## Собрать
`python3 plan.py && python3 audio.py`, фоны: `PAINT=<папка нейросетей> <папка>/venv/bin/python bg.py`, кадры: `NODE_PATH=$(npm root -g) node render.cjs`, видео: `./encode.sh` → `out/diamonds.mp4`.
