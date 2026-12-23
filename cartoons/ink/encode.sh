#!/usr/bin/env bash
# ink/encode.sh 09-ink-test ink-test — кадры + звук -> 09-ink-test/out/ink-test.mp4
set -euo pipefail
cd "$(dirname "$0")/../$1"
ffmpeg -nostdin -v error -y -framerate 30 -i out/frames/%04d.jpg -i out/mix.wav \
  -vf "curves=all='0/0 0.08/0.095 0.25/0.3 0.5/0.56 1/1',eq=saturation=1.06,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:v libx264 -crf 20 -maxrate 8M -bufsize 16M -preset medium -af loudnorm=I=-15:TP=-1.5:LRA=14 -ar 48000 \
  -c:a aac -b:a 192k -shortest -movflags +faststart "out/$2.mp4"
