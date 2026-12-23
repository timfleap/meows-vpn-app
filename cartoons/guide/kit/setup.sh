#!/usr/bin/env bash
# Один раз после распаковки: ставит шрифты, браузер для рендера и numpy. Проверяет ffmpeg.
set -euo pipefail
cd "$(dirname "$0")"
for c in node npm python3 ffmpeg; do command -v $c >/dev/null || { echo "Не хватает программы: $c. Поставь её и запусти снова."; exit 1; }; done
(cd 04-zero-gravity && npm install --no-audit --no-fund)
if node -e "require('playwright').chromium.launch().then(b => b.close())" 2>/dev/null; then echo "Браузер уже есть"; else npm install --no-audit --no-fund; npx playwright install chromium; fi
python3 -c "import numpy" 2>/dev/null || python3 -m pip install numpy || { echo "Не поставился numpy. Поставь его и запусти снова."; exit 1; }
echo "Готово. Проверка: cd 07-last-call-2 && ./build.sh"
