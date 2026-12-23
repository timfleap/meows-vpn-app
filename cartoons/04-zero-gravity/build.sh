#!/usr/bin/env bash
# Полная сборка -> out/zero-gravity.mp4 (рендер ~3 минуты на 4 ядрах). Голос уже лежит в voice/.
set -euo pipefail
cd "$(dirname "$0")"
[ -d node_modules ] || npm install
python3 voice.py
python3 audio.py
rm -rf out/frames
node render.cjs
./encode.sh
