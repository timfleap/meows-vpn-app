# «Ключ от Титаника», версия с мягкими героями, 36 с

Та же история, голос и звук, что в `../34-titanic-key/`, но герои и ключ объёмные и гладкие (`../soft3d/`), картинка светлее. В плане `sail` добавлено: Блэр находит ключ в кармане, когда корабль уже ушёл.

    cp ../34-titanic-key/out/{timing.json,timing.js,mix.wav} out/   # сначала собрать звук там
    NODE_PATH=$(npm root -g) node render.cjs nest 12.5   # пробные кадры → out/stills
    NODE_PATH=$(npm root -g) node render.cjs && ./encode.sh   # → out/titanic-soft.mp4
