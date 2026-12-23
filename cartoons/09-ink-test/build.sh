#!/usr/bin/env bash
# Полная сборка пробы. Нужен готовый звук части 1: ../06-last-call/out/mix.wav (../06-last-call/build.sh).
set -euo pipefail
cd "$(dirname "$0")"
[ -d ../ink/node_modules ] || (cd ../ink && npm install)
mkdir -p out && python3 audio.py
rm -rf out/frames
node ../ink/render.cjs 09-ink-test
../ink/encode.sh 09-ink-test ink-test
