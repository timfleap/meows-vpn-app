"""Озвучка story.json (Silero v4_ru) -> out/draft.wav и out/draft.json — эталон для align.py. Аргумент — путь к v4_ru.pt."""
import hashlib, json, multiprocessing, os, re, sys, wave
import numpy as np, torch

SR, LEAD = 48000, .25   # LEAD — картинка меняется чуть раньше фразы
story = json.load(open("story.json"))
torch.set_num_threads(1); torch._C._jit_set_profiling_mode(False)   # иначе каждая новая фраза прогревается секунды


def speak(ln):
    """Одна реплика; готовые лежат в out/clips, пересчитываются только изменённые."""
    say = ln.get("say") or re.sub(r"[*!#«»]", "", ln["text"])
    ssml = f'<speak><prosody rate="{story["rate"]}" pitch="{story["pitch"]}">{say}</prosody></speak>'
    f = "out/clips/" + hashlib.md5((story["speaker"] + ssml).encode()).hexdigest() + ".npy"
    if os.path.exists(f):
        return np.load(f)
    global model
    if model is None:
        model = torch.package.PackageImporter(sys.argv[1]).load_pickle("tts_models", "model")
    a = model.apply_tts(ssml_text=ssml, speaker=story["speaker"], sample_rate=SR).numpy()
    on = np.where(np.abs(a) > .012)[0]
    a = a[max(0, on[0] - 400):on[-1] + 2400]
    a = a / np.abs(a).max() * .9
    a[-1200:] *= np.linspace(1, 0, 1200)
    np.save(f, a)
    return a


model = None
os.makedirs("out/clips", exist_ok=True)
with multiprocessing.Pool(4) as pool:
    clips = pool.map(speak, story["lines"], chunksize=1)
t, out, lines, shots = .15, [], [], []
for ln, a in zip(story["lines"], clips):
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
with wave.open("out/draft.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(buf, -1, 1) * 32767).astype("<i2").tobytes())
data = {"total": total, "shots": shots, "lines": lines}
json.dump(data, open("out/draft.json", "w"), ensure_ascii=False)
print("длина", total); [print(s["start"], s["id"]) for s in shots]
