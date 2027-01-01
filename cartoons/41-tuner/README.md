# 41 · «Фальшивая нота», серия 1 «Беда»

2 мин 10 с, 1080×1920, стиль «тёплый» (`../warm/`). История и план серий: `script.md`. Первые ноты в кадре — «К Элизе» Бетховена (общественное достояние), остальную музыку написали здесь.

| Файл | Что в нём |
|---|---|
| `story.py` | паузы, склейки, ноты в кадре → `out/timing.js(on)`; рука и клавиши двигаются по тем же нотам |
| `voice/` | голоса ElevenLabs и время слов: Аркадий — Grigory, хозяин — Maximus |
| `fetch-piano.sh`, `piano.py` | записи рояля и проигрыватель нот |
| `score.py`, `audio.py` | музыка только на рояле; сведение в `out/mix.wav` (`clean` — без музыки) |
| `src/people.js`, `room.js`, `grand.js`, `notes.js` | герои, дом, рояль, ноты и плитки с буквами |
| `src/shots1–4.js`, `cover.js`, `main.js` | планы, обложка, проигрыватель |

Эти модули берёт и серия 2 (`../44-tuner-2/`). Ноты серии каждая передаёт сама: `useNotes(timing.notes)` в `main.js`.

**Рояль:** Salamander Grand Piano, Alexander Holm, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Лицензия просит указать автора: строку «Piano samples: Salamander Grand Piano by Alexander Holm (CC BY 3.0)» добавить в описание ролика. Сами записи в git не лежат.

Сборка:

```
./fetch-piano.sh && python3 story.py && python3 audio.py
NODE_PATH=$(npm root -g) node render.cjs        # кадры, можно прервать и продолжить
./encode.sh                                     # out/false-note-1.mp4
NODE_PATH=$(npm root -g) node render.cjs cover  # обложка → out/stills
```

Скрипов, скрежета и жужжания нет (`../series-rules.md`). На слух и в живом движении ролик не проверен: смотрели кадры, мерили громкость, слова сверяли распознаванием.
