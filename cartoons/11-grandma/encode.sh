#!/bin/bash
# кадры + подписи + звук -> out/grandma.mp4
set -e; cd "$(dirname "$0")"
f() { echo "[$1:v]format=rgba,fade=in:st=$2:d=0.2:alpha=1,fade=out:st=$3:d=0.25:alpha=1[t$1]"; }
ffmpeg -nostdin -v error -y -framerate 24 -i out/frames/%04d.jpg -loop 1 -framerate 24 -i out/text-0.png -loop 1 -framerate 24 -i out/text-1.png -loop 1 -framerate 24 -i out/text-2.png -i out/mix.wav -filter_complex "[0:v]scale=1080:1920:flags=lanczos,unsharp=5:5:0.5,eq=saturation=1.08,noise=alls=3:allf=t[v];$(f 1 0.2 3.9);$(f 2 4.25 6.6);$(f 3 14.3 16.0);[v][t1]overlay=enable='between(t,0,4.18)'[a];[a][t2]overlay=enable='between(t,4.2,7)'[b];[b][t3]overlay=enable='gte(t,14.2)',format=yuv420p[o]" -map "[o]" -map 4:a -af loudnorm=I=-14:TP=-2 -t 16.2 -c:v libx264 -preset medium -crf 18 -c:a aac -b:a 192k -ar 48000 -movflags +faststart out/grandma.mp4
