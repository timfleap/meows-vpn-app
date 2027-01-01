#!/usr/bin/env bash
# ./encode.sh 1 — кадры out/f1 + out/1.wav -> out/recap-1.mp4
# ./encode.sh join 1 ../44-tuner-2 false-note-2 — вставка 1 + готовая серия -> out/false-note-2-recap.mp4 (картинка серии не пережимается)
set -euo pipefail
cd "$(dirname "$0")"
AF="alimiter=limit=0.76:level=false"
if [ "$1" = join ]; then
  printf "file '%s'\n" "$PWD/out/recap-$2.mp4" "$(cd "$3" && pwd)/out/$4.mp4" > out/list.txt
  ffmpeg -nostdin -v error -y -f concat -safe 0 -i out/list.txt -i "out/$2.wav" -i "$3/out/mix.wav" \
    -filter_complex "[1:a][2:a]concat=n=2:v=0:a=1,$AF[a]" -map 0:v -map "[a]" -c:v copy -ar 48000 -c:a aac -b:a 192k -movflags +faststart "out/$4-recap.mp4"
  exit
fi
ffmpeg -nostdin -v error -y -framerate 30 -i "out/f$1/%04d.jpg" -i "out/$1.wav" \
  -vf "hqdn3d=1.5:1.5:4:4,curves=all='0/0 0.08/0.07 0.25/0.33 0.5/0.64 1/1',eq=saturation=1.1,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:v libx264 -crf 21 -maxrate 3500k -bufsize 7M -preset faster -af "$AF" -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart "out/recap-$1.mp4"
