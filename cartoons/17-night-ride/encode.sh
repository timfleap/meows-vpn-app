#!/bin/sh
# Кадры + звук -> out/night-ride.mp4 (1080x1920). Цвет: тени в синеву, свет в золото, лёгкая виньетка.
ffmpeg -nostdin -v error -y -framerate 24 -i out/frames/%04d.jpg -i out/mix.wav -filter_complex "[0:v]scale=1080:1920:flags=lanczos,unsharp=5:5:0.6,colorbalance=bs=.05:rs=-.02:rh=.03:bh=-.03,eq=contrast=1.04:brightness=0.012:saturation=1.08,vignette=PI/5.5,noise=alls=3:allf=t,format=yuv420p[v]" -map "[v]" -map 1:a -af loudnorm=I=-15:TP=-2 -c:v libx264 -preset medium -crf 18 -c:a aac -b:a 192k -ar 48000 -movflags +faststart -t 11 out/night-ride.mp4
