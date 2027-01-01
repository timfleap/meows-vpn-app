#!/bin/bash
# Кадры и шумы → out/three-flashes.mp4. Второй файл — совсем без звука, под свою музыку.
set -e; cd "$(dirname "$0")"
if [ "$1" = sound ]; then  # ./encode.sh sound — только новая дорожка на готовое видео
  ffmpeg -v error -y -i out/three-flashes-silent.mp4 -i out/mix.wav -map 0:v -map 1:a -af "loudnorm=I=-15:TP=-1.5:LRA=14,alimiter=limit=0.7:level=false:attack=2:release=60" -ar 48000 -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out/three-flashes-sound.mp4; ls -la out/*.mp4; exit; fi
n=$(ls out/frames/*.jpg | wc -l); echo "кадров $n"
ffmpeg -v error -y -framerate 30 -i out/frames/%04d.jpg -i out/mix.wav -af "loudnorm=I=-16:TP=-1.5:LRA=14" -ar 48000 -c:v libx264 -preset medium -crf 19 -maxrate 9000k -bufsize 18000k -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:a aac -b:a 192k -shortest -movflags +faststart out/three-flashes.mp4
ffmpeg -v error -y -i out/three-flashes.mp4 -an -c copy -movflags +faststart out/three-flashes-silent.mp4; ls -la out/*.mp4
