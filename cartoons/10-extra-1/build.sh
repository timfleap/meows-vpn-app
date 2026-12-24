#!/usr/bin/env bash
# Полная сборка серии 1. Общий код — ../extra, ../06-last-call, ../04-zero-gravity (там же шрифты в node_modules).
set -euo pipefail
cd "$(dirname "$0")"
[ -d ../04-zero-gravity/node_modules ] || (cd ../04-zero-gravity && npm install)
python3 story.py
python3 audio.py
rm -rf out/frames
node render.cjs
./encode.sh
