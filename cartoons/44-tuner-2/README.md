# 44 · «Фальшивая нота», серия 2 «Дверь без ключа»

2 мин 12 с, 1080×1920, стиль «тёплый». Сценарий: `script.md`, план всех серий: `../41-tuner/script.md`. Герои, дом, клавиши, ноты и рояль берутся из `../41-tuner/`.

| Файл | Что в нём |
|---|---|
| `story.py` | паузы, склейки, ноты в кадре → `out/timing.js(on)`; рассказчик ускорен в 1,08 раза |
| `voice/` | голоса ElevenLabs и время слов (`words.py` собирает `words.txt`): Аркадий — Grigory, хозяин — Maximus, дед — Ivan Ivanovich |
| `score.py`, `audio.py` | музыка только на рояле, шумы и сведение в `out/mix.wav` (`clean` — без музыки) |
| `src/vault.js` | подвал и дверь-замок: струны, клавиши, лампы попыток, часы, засовы |
| `src/cast.js` | повязка на глазах, мальчик, Бах, герои со спины |
| `src/shots1–4.js`, `cover.js`, `main.js` | планы, обложка, проигрыватель |

**Рояль:** Salamander Grand Piano, Alexander Holm, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). В описание ролика добавить «Piano samples: Salamander Grand Piano by Alexander Holm (CC BY 3.0)». На слове «Бах!» звучит начало токкаты ре минор (общественное достояние).

Сборка:

```
(cd ../41-tuner && ./fetch-piano.sh) && mkdir -p out && ln -sfn ../../41-tuner/out/piano out/piano
python3 story.py && python3 audio.py
NODE_PATH=$(npm root -g) node render.cjs        # кадры, можно прервать и продолжить
./encode.sh                                     # out/false-note-2.mp4
NODE_PATH=$(npm root -g) node render.cjs cover  # обложка → out/stills
```

Скрипов, скрежета и жужжания нет (`../series-rules.md`): засовы щёлкают, дверь открывается под музыку. На слух ролик не проверен.
