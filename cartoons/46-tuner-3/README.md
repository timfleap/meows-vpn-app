# 46 · «Фальшивая нота», серия 3 «Кто из них врёт?»

2 мин 17 с, 1080×1920, стиль «тёплый». Сценарий: `script.md`, план всех серий: `../41-tuner/script.md`. Герои, дом и клавиши берутся из `../41-tuner/`, подвал и мальчик — из `../44-tuner-2/`.

| Файл | Что в нём |
|---|---|
| `story.py` | паузы, склейки, ноты в кадре → `out/timing.js(on)`; рассказчик ускорен в 1,08 раза |
| `voice/` | голоса ElevenLabs и время слов (`words.py` собирает `words.txt`): Аркадий — Grigory, хозяин — Maximus, дед — Ivan |
| `score.py`, `audio.py` | музыка только на рояле, шумы и сведение в `out/mix.wav` (`clean` — без музыки, `novox` — без голосов) |
| `src/den.js` | мастерская деда, стена с камертонами и бирками, дверь изнутри, «голос-струна» |
| `src/shots1–4.js`, `cover.js`, `main.js` | планы, обложка, проигрыватель |

**Рояль:** Salamander Grand Piano, Alexander Holm, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). В описание ролика добавить «Piano samples: Salamander Grand Piano by Alexander Holm (CC BY 3.0)». Аркадий играет начало токкаты ре минор (И. С. Бах), Лиза — «К Элизе» (Бетховен), оба произведения в общественном достоянии.

Сборка:

```
(cd ../41-tuner && ./fetch-piano.sh) && mkdir -p out && ln -sfn ../../41-tuner/out/piano out/piano
python3 story.py && python3 audio.py
NODE_PATH=$(npm root -g) node render.cjs        # кадры, можно прервать и продолжить
./encode.sh                                     # out/false-note-3.mp4
NODE_PATH=$(npm root -g) node render.cjs cover  # обложка → out/stills
(cd ../45-recap && ./encode.sh join 2 ../46-tuner-3 false-note-3)  # со вставкой «В предыдущей серии»
```

Скрипов, скрежета и жужжания нет (`../series-rules.md`): дверь закрывается глухим стуком, засовы щёлкают. На слух ролик не проверен.
