# Проба «плавные рыбки», 12 с, без голоса

Проверка стиля `../soft3d/`: рыба-фугу пугается, раздувается и сдувается. Звук — синтез.

    python3 audio.py && NODE_PATH=$(npm root -g) node render.cjs && ./encode.sh   # → out/puff-test.mp4 (папку out создать)
