#!/usr/bin/env bash
# Полная сборка обеих версий. Шрифты берутся из ../04-zero-gravity/node_modules.
set -euo pipefail
cd "$(dirname "$0")"
[ -d ../04-zero-gravity/node_modules ] || (cd ../04-zero-gravity && npm install)
python3 mkstory.py
python3 voice.py
python3 audio.py
python3 audio.py --beep
rm -rf out/frames
node render.cjs
./encode.sh
