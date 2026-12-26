#!/usr/bin/env bash
# Кадры + звук -> out/ring-night.mp4
set -euo pipefail
cd "$(dirname "$0")"
ffmpeg -nostdin -v error -y -framerate 30 -i out/frames/%04d.jpg -i out/mix.wav -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:v libx264 -crf 23 -preset fast -maxrate 20M -bufsize 40M -af loudnorm=I=-14:TP=-2:LRA=14 -c:a aac -b:a 192k -ar 48000 -t 15 -movflags +faststart out/ring-night.mp4
