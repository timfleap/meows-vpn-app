# «Это на Новый год!», 20 с, 3D с голосами

Внук ночью крадётся за салатом через лазеры, бабушка ловит его у холодильника, а папа уже «снимает пробу». Мем «не трогай, это на Новый год», герои и музыка свои.

Внук, бабушка, прихожая и неон берутся из `../11-grandma/src`: правка там меняет оба ролика.

| Файл | За что отвечает |
|---|---|
| `src/story.py` | режиссура и тайминг (`A`, `B`, `C`, `GR`, `E`, `END`) |
| `src/heist.py` | салат, холодильник изнутри, лазеры, папа |
| `voice/` | дубли ElevenLabs: внук Alina, папа Maxim, бабушка Babushka Valya (`ZgfahluxUmUzBjjL81NN`) |
| `audio.py` | расстановка реплик, музыка и шумы синтезом, открытие рта → `out/voice.json` |
| `captions.json`, `text.cjs`, `encode.py` | подписи и склейка |

Сборка (Blender как модуль Python 3.11, установка в `../11-grandma/README.md`): `python3 audio.py`, потом `bl/bin/python render.py`, `NODE_PATH=$(npm root -g) node text.cjs`, `python3 encode.py` → `out/salad.mp4`.
