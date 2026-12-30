#!/bin/bash
# ./fin.sh — подписи, склейка, проверка размера, громкости, чёрных и замерших мест, лист out/sheet.jpg
cd "$(dirname "$0")"; NODE_PATH=$(npm root -g) node text.cjs; python3 audio.py; python3 encode.py; f=out/tyazh.mp4; ls out/frames | wc -l; ffprobe -v error -show_entries stream=width,height,r_frame_rate:format=duration,size -of csv $f
ffmpeg -nostdin -hide_banner -nostats -i $f -vf "scale=270:-2,blackdetect=d=0.3:pix_th=.06,freezedetect=n=0.0005:d=1" -af ebur128=framelog=quiet:peak=true -f null - 2>&1 | grep -E "black_start|freeze_start|I: |Peak:"
ffmpeg -nostdin -v error -y -i $f -vf "fps=2,scale=190:-2,tile=11x4" -frames:v 1 out/sheet.jpg
