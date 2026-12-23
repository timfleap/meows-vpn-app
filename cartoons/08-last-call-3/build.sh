#!/usr/bin/env bash
# Полная сборка третьей части. Общий код и часть голосов — в ../06-last-call, шрифты — в ../04-zero-gravity/node_modules.
set -euo pipefail
cd "$(dirname "$0")"
[ -d ../04-zero-gravity/node_modules ] || (cd ../04-zero-gravity && npm install)
python3 story.py
python3 audio.py
rm -rf out/frames
node render.cjs
./encode.sh
