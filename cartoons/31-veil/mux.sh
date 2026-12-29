#!/usr/bin/env bash
# ./mux.sh N: заменить звук в готовом out/fata-N.mp4 на свежий out/N/mix.wav, картинку не пересжимать
set -euo pipefail
cd "$(dirname "$0")"
ffmpeg -nostdin -v error -y -i "out/fata-$1.mp4" -i "out/$1/mix.wav" -map 0:v -map 1:a -c:v copy -af volume=-2dB,alimiter=limit=0.76:level=false -ar 48000 -c:a aac -b:a 192k -shortest -movflags +faststart "out/$1/new.mp4" && mv "out/$1/new.mp4" "out/fata-$1.mp4"
