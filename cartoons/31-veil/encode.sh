#!/usr/bin/env bash
# ./encode.sh N: кадры + звук -> out/fata-N.mp4
set -euo pipefail
cd "$(dirname "$0")"
ffmpeg -nostdin -v error -y -framerate 30 -i "out/$1/frames/%04d.jpg" -i "out/$1/mix.wav" \
  -vf "hqdn3d=1.5:1.5:4:4,curves=all='0/0 0.08/0.09 0.25/0.32 0.5/0.605 1/1',eq=saturation=1.08,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:v libx264 -crf 19 -maxrate 9000k -bufsize 18M -preset medium -af volume=-2dB,alimiter=limit=0.76:level=false -ar 48000 \
  -c:a aac -b:a 192k -shortest -movflags +faststart "out/fata-$1.mp4"
