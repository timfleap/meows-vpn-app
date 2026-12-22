"""Озвучка: Silero v4_ru -> out/vo/N.wav. Аргумент — путь к v4_ru.pt."""
import os, sys, wave
import numpy as np, torch

LINES = ["Жил-был кот. И был у него сайт с рыбками.", "Но однажды сайт не открылся.",
         "Кот нажал одну кнопку. Лапкой.", "И рыбки вернулись!", "Мяус. Одно касание, и всё работает."]
SPEAKER, SR = "eugene", 48000

model = torch.package.PackageImporter(sys.argv[1]).load_pickle("tts_models", "model")
os.makedirs("out/vo", exist_ok=True)
for i, text in enumerate(LINES):
    a = model.apply_tts(text=text, speaker=SPEAKER, sample_rate=SR).numpy()
    with wave.open(f"out/vo/{i}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(a, -1, 1) * 32767).astype("<i2").tobytes())
    loud = np.where(np.abs(a) > .02)[0] / SR
    gaps = [(round(float(x), 2), round(float(y), 2)) for x, y in zip(loud, loud[1:]) if y - x > .12]
    print(i, round(len(a) / SR, 2), "паузы:", gaps)
