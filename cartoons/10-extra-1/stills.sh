#!/usr/bin/env bash
# Проверочный лист: ./stills.sh <колонок> <план|секунды>… -> out/s.jpg (в тех же тонах, что и ролик)
set -euo pipefail
cd "$(dirname "$0")"; n=$1; shift
node render.cjs "$@"
ffmpeg -nostdin -v error -y -pattern_type glob -i 'out/stills/*.jpg' -vf "curves=all='0/0 0.06/0.05 0.25/0.35 0.5/0.62 1/1',eq=saturation=1.1,scale=${SW:-430}:-1,tile=${n}x$(( ($# + n - 1) / n ))" -frames:v 1 -update 1 out/s.jpg
