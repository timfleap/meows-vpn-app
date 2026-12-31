#!/usr/bin/env bash
# ./encode.sh: кадры + готовый звук «Ключа от Титаника» -> out/titanic-soft.mp4
set -euo pipefail
cd "$(dirname "$0")"
ffmpeg -nostdin -v error -y -framerate 30 -i out/frames/%04d.jpg -i out/mix.wav -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:v libx264 -crf 18 -maxrate 10M -bufsize 20M -preset medium -af "loudnorm=I=-14.5:TP=-1.5:LRA=9" -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart out/titanic-soft.mp4
