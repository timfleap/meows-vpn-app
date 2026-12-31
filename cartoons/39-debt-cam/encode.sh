#!/usr/bin/env bash
# ./encode.sh: кадры пробы + кусок готового звука серии 1 -> out/debt-cam.mp4
set -euo pipefail
cd "$(dirname "$0")"
ffmpeg -nostdin -v error -y -framerate 30 -i out/frames/%04d.jpg -ss 14.667 -t 8.8 -i ../38-debt-1/out/mix.wav -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:v libx264 -crf 21 -maxrate 14M -bufsize 20M -preset fast -af "afade=t=in:d=0.05,afade=t=out:st=8.4:d=0.4" -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart out/debt-cam.mp4
