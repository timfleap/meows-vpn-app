#!/usr/bin/env bash
# Записи настоящего рояля Salamander Grand Piano (Alexander Holm, CC BY 3.0) -> out/piano. В git не кладём.
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p out/piano; cd out/piano
npm pack --silent @audio-samples/piano-mp3-velocity5@1.0.5 @audio-samples/piano-mp3-velocity8@1.0.5 @audio-samples/piano-mp3-velocity13@1.0.5
for f in *.tgz; do tar xzf "$f" --strip-components=2 --wildcards 'package/audio/*.mp3'; rm "$f"; done
