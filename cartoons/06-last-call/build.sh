#!/usr/bin/env bash
# Полная сборка ролика. Шрифты берутся из ../04-zero-gravity/node_modules.
set -euo pipefail
cd "$(dirname "$0")"
[ -d ../04-zero-gravity/node_modules ] || (cd ../04-zero-gravity && npm install)
python3 story.py
python3 audio.py
rm -rf out/frames
node render.cjs
./encode.sh
