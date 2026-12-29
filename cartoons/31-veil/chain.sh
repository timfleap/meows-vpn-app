#!/usr/bin/env bash
# ./chain.sh 2 3 …: кадры, звук и сборка серий по очереди (готовые кадры пропускает)
cd "$(dirname "$0")"; export NODE_PATH=$(npm root -g)
for n in "$@"; do while pgrep -f "render.cjs $n\$" >/dev/null; do sleep 3; done; node render.cjs $n > out/$n/render.log 2>&1 && python3 audio.py $n > out/$n/audio.log && ./encode.sh $n && echo "готово $n" >> out/chain.log || echo "сбой $n" >> out/chain.log; done
