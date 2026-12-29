#!/usr/bin/env bash
# Лист проверки: ./shots.sh money 1.2 … -> out/probe/a.jpg
cd "$(dirname "$0")"; NODE_PATH=$(npm root -g) node render.cjs "$@" && ffmpeg -v error -y -framerate 1 -i out/stills/%04d.jpg -vf "scale=${W:-420}:-1,tile=${COL:-6}x${ROW:-2}" -frames:v 1 out/probe/a.jpg
