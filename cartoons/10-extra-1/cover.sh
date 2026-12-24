#!/usr/bin/env bash
# Обложка в тех же тонах, что и ролик -> out/cover.png
set -euo pipefail
cd "$(dirname "$0")"
node render.cjs cover
ffmpeg -nostdin -v error -y -i out/cover.png -vf "curves=all='0/0 0.06/0.05 0.25/0.35 0.5/0.62 1/1',eq=saturation=1.15" -frames:v 1 -update 1 out/cover-graded.png
mv out/cover-graded.png out/cover.png
