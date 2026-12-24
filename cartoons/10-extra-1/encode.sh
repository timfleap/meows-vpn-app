#!/usr/bin/env bash
# Кадры + звук -> out/extra-1.mp4
set -euo pipefail
cd "$(dirname "$0")"
ffmpeg -nostdin -v error -y -framerate 30 -i out/frames/%04d.jpg -i out/mix.wav \
  -vf "curves=all='0/0 0.06/0.05 0.25/0.35 0.5/0.62 1/1',eq=saturation=1.1,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:v libx264 -crf 23 -maxrate 4M -bufsize 8M -preset veryfast -af loudnorm=I=-14:TP=-2:LRA=14 -ar 48000 \
  -c:a aac -b:a 192k -shortest -movflags +faststart out/extra-1.mp4
