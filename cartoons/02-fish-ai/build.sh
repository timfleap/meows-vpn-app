#!/usr/bin/env bash
# Сборка после 01-fish-2d (оттуда берётся out/mix.wav)  ->  out/meows-fish-ai.mp4
set -euo pipefail
cd "$(dirname "$0")"
rm -rf out/clip; mkdir -p out/clip
ffmpeg -nostdin -v error -i src/wake.mp4 -vf "setpts=1.5*PTS,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,scale=1080:1872:flags=lanczos,unsharp=5:5:0.6" \
  -frames:v 110 -q:v 2 out/clip/%04d.jpg
[ "${1:-}" = clip ] && exit
PAGE=02-fish-ai node ../01-fish-2d/render.cjs
ffmpeg -nostdin -v error -y -framerate 30 -i out/frames/%04d.jpg -i ../01-fish-2d/out/mix.wav \
  -af loudnorm=I=-15:TP=-1.5 -ar 48000 -c:a aac -b:a 192k \
  -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:v libx264 -crf 17 -preset medium -t 15 -movflags +faststart out/meows-fish-ai.mp4
