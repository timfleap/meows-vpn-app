#!/usr/bin/env bash
# Антиква Playfair Display SC (OFL) для надписей -> $PAINT/font/*.ttf
set -euo pipefail
cd "${PAINT:-/home/user/paint}"; mkdir -p font; cd font; npm pack @fontsource/playfair-display-sc --silent; tar xzf fontsource-playfair-display-sc-*.tgz
../venv/bin/python - <<'P'
from fontTools.ttLib import TTFont
for s in ("cyrillic", "latin"): t = TTFont(f"package/files/playfair-display-sc-{s}-700-normal.woff2"); t.flavor = None; t.save(f"playfair-display-sc-{s}-700-normal.ttf")
P
