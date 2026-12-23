#!/usr/bin/env bash
# Кадры + звук -> out/hole-1.mp4 (с матом) и out/hole-1-beep.mp4 (с писком)
set -euo pipefail
cd "$(dirname "$0")"
ffmpeg -nostdin -v error -y -framerate 30 -i out/frames/%04d.jpg -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -crf 21 -maxrate 9M -bufsize 18M -preset medium out/video.mp4
for v in "" -beep; do
  ffmpeg -nostdin -v error -y -i out/video.mp4 -i "out/mix$v.wav" -af loudnorm=I=-15:TP=-1.5 -ar 48000 \
    -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "out/hole-1$v.mp4"
done
