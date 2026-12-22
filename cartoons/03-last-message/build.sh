#!/usr/bin/env bash
# Полная сборка: ./build.sh путь/к/v4_ru.pt  ->  out/last-message.mp4  (рендер ~7 минут на 4 ядрах)
set -euo pipefail
cd "$(dirname "$0")"
[ -d node_modules ] || npm install
python3 voice.py "$1"
python3 audio.py
[ "${KEEP_FRAMES:-}" ] || rm -rf out/frames
node render.cjs
./encode.sh
