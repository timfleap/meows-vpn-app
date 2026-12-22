"""Озвучка story.json (Silero v4_ru) -> out/voice.wav и out/timing.js. Аргумент — путь к v4_ru.pt."""
import json, os, re, sys, wave
import numpy as np, torch

SR, LEAD = 48000, .25   # LEAD — картинка меняется чуть раньше фразы
story = json.load(open("story.json"))
model = torch.package.PackageImporter(sys.argv[1]).load_pickle("tts_models", "model")
t, out, lines, shots = .15, [], [], []
for ln in story["lines"]:
    say = ln.get("say") or re.sub(r"[*!«»]", "", ln["text"])
    ssml = f'<speak><prosody rate="medium" pitch="low">{say}</prosody></speak>'
    a = model.apply_tts(ssml_text=ssml, speaker=story["speaker"], sample_rate=SR).numpy()
    on = np.where(np.abs(a) > .012)[0]
    a = a[max(0, on[0] - 400):on[-1] + 2400]
    a = a / np.abs(a).max() * .9
    a[-1200:] *= np.linspace(1, 0, 1200)
    if not shots or shots[-1]["id"] != ln["shot"]:
        shots.append({"id": ln["shot"], "start": round(max(0, t - LEAD) if shots else 0, 3)})
    d = len(a) / SR
    lines.append({"start": round(t, 3), "end": round(t + d, 3), "hold": round(t + d + min(ln["gap"], .45), 3), "text": ln["text"]})
    out.append((t, a)); t += d + ln["gap"]
shots.append({"id": "title", "start": round(t, 3)})
total = round(t + story["title"], 2)
buf = np.zeros(int(total * SR))
for at, a in out:
    i = int(at * SR); buf[i:i + len(a)] += a
os.makedirs("out", exist_ok=True)
with wave.open("out/voice.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(buf, -1, 1) * 32767).astype("<i2").tobytes())
data = {"total": total, "shots": shots, "lines": lines}
open("out/timing.js", "w").write("export default " + json.dumps(data, ensure_ascii=False, indent=1))
json.dump(data, open("out/timing.json", "w"), ensure_ascii=False)
print("длина", total); [print(s["start"], s["id"]) for s in shots]
