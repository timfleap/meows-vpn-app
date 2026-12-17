#!/bin/bash
# Ядро Xray для iOS → Frameworks/MeowsCore.xcframework. Нужны Go 1.27+, git и Xcode.
#   ./build-core.sh           устройство
#   ./build-core.sh --sim     устройство и симулятор
#   ./build-core.sh --check   только проверка: соберётся ли обёртка на этом компьютере (Xcode не нужен)
set -euo pipefail
COMMIT=a52db8f6ed19                       # та же версия Xray-core, что у Android (core/build-android.ps1)
HERE="$(cd "$(dirname "$0")" && pwd)"; CORE="$HERE/../core"; WORK="${MEOWS_WORK:-$HERE/.build}/xray-core"
[ -f "$CORE/conf.go" ] || { echo "Нет папки core/: положите ios/ в корень репозитория meows-vpn-app" >&2; exit 1; }

if [ ! -d "$WORK/.git" ]; then
  mkdir -p "$WORK"; git -C "$WORK" init -q
  git -C "$WORK" remote add origin https://github.com/XTLS/Xray-core.git
  git -C "$WORK" fetch -q --depth 500 origin main
fi
git -C "$WORK" checkout -q "$COMMIT"

# общая логика из core/ + точка входа iOS; файлы других платформ не берём
rm -rf "$WORK/libxk"; mkdir "$WORK/libxk"
for f in "$CORE"/*.go; do
  case "$(basename "$f")" in main.go|measure_cgo.go|android_main.go|desktop_main.go|*_test.go|*_windows.go) ;; *) cp "$f" "$WORK/libxk/" ;; esac
done
cp "$HERE"/CoreBridge/*.go "$WORK/libxk/"

cd "$WORK"
export GOFLAGS=-mod=mod CGO_ENABLED=1
# http2legacy: с Go 1.27 новый HTTP/2 не соблюдает xmux.maxConnections, и XHTTP открывает десятки соединений
TAGS="http2legacy"
if [ "${1:-}" = "--check" ]; then go build -tags "$TAGS" -buildmode=c-shared -o "$WORK/check.so" ./libxk && echo "ядро собирается"; exit; fi

OUT="$HERE/Frameworks"; rm -rf "$OUT"; mkdir -p "$OUT"
ARGS=()
one() { # имя sdk target
  local sdk; sdk="$(xcrun --sdk "$2" --show-sdk-path)"
  local dir="$WORK/out/$1"; mkdir -p "$dir/include"
  local fl="-isysroot $sdk -target $3"
  GOOS=ios GOARCH=arm64 CC="$(xcrun --sdk "$2" --find clang)" CGO_CFLAGS="$fl" CGO_LDFLAGS="$fl" \
    go build -trimpath -tags "$TAGS" -ldflags "-s -w" -buildmode=c-archive -o "$dir/libMeowsCore.a" ./libxk
  mv "$dir/libMeowsCore.h" "$dir/include/MeowsCore.h"
  printf 'module MeowsCore {\n  header "MeowsCore.h"\n  export *\n}\n' > "$dir/include/module.modulemap"
  ARGS+=(-library "$dir/libMeowsCore.a" -headers "$dir/include")
}
one device iphoneos arm64-apple-ios17.0
if [ "${1:-}" = "--sim" ]; then one sim iphonesimulator arm64-apple-ios17.0-simulator; fi
xcodebuild -create-xcframework "${ARGS[@]}" -output "$OUT/MeowsCore.xcframework"
