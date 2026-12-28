#!/usr/bin/env bash
# Кадры + звук -> out/last-out.mp4
set -euo pipefail
cd "$(dirname "$0")"
ffmpeg -nostdin -v error -y -framerate 25 -i out/frames/%04d.jpg -i out/mix.wav \
  -vf "eq=gamma=1.22:saturation=1.12,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:v libx264 -crf 21 -maxrate 5M -bufsize 10M -preset faster -af volume=0.3dB,alimiter=limit=0.8:level=false -ar 48000 \
  -c:a aac -b:a 192k -shortest -movflags +faststart out/last-out.mp4
