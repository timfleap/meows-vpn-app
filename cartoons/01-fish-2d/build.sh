#!/usr/bin/env bash
# Полная сборка: ./build.sh путь/к/v4_ru.pt  ->  out/meows-fish-2d.mp4
set -euo pipefail
cd "$(dirname "$0")"
[ -d node_modules ] || npm install
python3 voice.py "$1"
python3 audio.py
node render.cjs
ffmpeg -nostdin -v error -y -framerate 30 -i out/frames/%04d.jpg -i out/mix.wav \
  -af loudnorm=I=-15:TP=-1.5 -ar 48000 -c:a aac -b:a 192k \
  -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:v libx264 -crf 17 -preset medium -t 15 -movflags +faststart out/meows-fish-2d.mp4
