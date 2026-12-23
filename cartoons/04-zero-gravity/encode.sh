#!/usr/bin/env bash
# Кадры + звук -> mp4 и обложка
set -euo pipefail
cd "$(dirname "$0")"
ffmpeg -nostdin -v error -y -framerate 30 -i out/frames/%04d.jpg -i out/mix.wav \
  -af loudnorm=I=-15:TP=-1.5 -ar 48000 -c:a aac -b:a 192k \
  -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:v libx264 -crf 21 -maxrate 9M -bufsize 18M -preset medium -shortest -movflags +faststart out/zero-gravity.mp4
