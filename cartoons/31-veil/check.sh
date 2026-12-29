#!/usr/bin/env bash
# ./check.sh N: дождаться сборки серии N, проверить размер, длину, громкость, чёрные и замершие места, снять лист кадров out/N/sheet.jpg
cd "$(dirname "$0")"; until grep -q " $1$" out/chain.log 2>/dev/null; do sleep 4; done; grep " $1$" out/chain.log; f=out/fata-$1.mp4
ffprobe -v error -show_entries stream=width,height,r_frame_rate:format=duration,size -of csv $f
ffmpeg -nostdin -hide_banner -nostats -i $f -vf "scale=270:-2,blackdetect=d=0.8:pix_th=.06,freezedetect=n=0.0005:d=1.2" -af ebur128=framelog=quiet -f null - 2>&1 | grep -E "black_start|freeze_start|I: " | tail -8
ffmpeg -nostdin -v error -y -i $f -vf "fps=0.7,scale=150:-2,tile=14x5" -frames:v 1 out/$1/sheet.jpg
