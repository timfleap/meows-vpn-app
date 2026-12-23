"""Режет voice/eleven.mp3 по voice/lines.json, ставит паузы из story.json -> out/voice.wav и out/timing.js(on).
Паузы: короткая остаётся живой, но не длиннее gap + 0,12 с; gap от 0,5 с — место под действие, выдерживается полностью."""
import json, os, re, subprocess, wave
import numpy as np

SR, LEAD, SPEED = 48000, .22, 1.14   # LEAD — картинка меняется чуть раньше фразы, SPEED — темп речи без смены тона
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", "voice/eleven.mp3", "-af", f"highpass=f=70,atempo={SPEED}", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(raw, "<i2") / 32768; x = x / np.abs(x).max() * .92
story = json.load(open("story.json")); cuts = [{k: v / SPEED for k, v in c.items()} for c in json.load(open("voice/lines.json"))]
loud = np.sqrt(np.convolve(x ** 2, np.ones(960) / 960, "same")); loud = loud > loud.max() * .05


def words(text, a, b, t0):
    """Начало каждого слова: доля букв -> доля звучащего времени, поэтому паузы внутри фразы слова не сдвигают."""
    ws = [w for w in re.sub(r"[*!#]", "", text).split() if re.search(r"\w", w)]
    size = [len(w) + 1 + 6 * w[:2].isdigit() for w in ws]; v = np.cumsum(loud[a:b]); out, acc = [], 0
    for n in size:
        out.append(round(t0 + int(np.searchsorted(v, v[-1] * acc / sum(size))) / SR, 3)); acc += n
    return out


t, parts, lines, shots = .1, [], [], []
for i, (ln, c) in enumerate(zip(story["lines"], cuts)):
    a, b = int(max(0, c["start"] - .03) * SR), int((c["end"] + .05) * SR); nat = cuts[i + 1]["start"] - c["end"] if i + 1 < len(cuts) else 9
    if nat < .08: b = int(cuts[i + 1]["start"] * SR)   # фразы слиты — режем встык
    p = x[a:b].copy(); f = 240; p[:f] *= np.linspace(0, 1, f); p[-f:] *= np.linspace(1, 0, f); g = ln["gap"]; gap = max(0, max(g, nat) if g >= .5 and nat < g else min(nat, g + .12)); d = len(p) / SR
    if not shots or shots[-1]["id"] != ln["shot"]:
        shots.append({"id": ln["shot"], "start": round(max(0, t - LEAD) if shots else 0, 3)})
    lines.append({"start": round(t, 3), "end": round(t + d, 3), "hold": round(t + d + min(gap, .4), 3), "text": ln["text"], "words": words(ln["text"], a, b, t)})
    parts.append((t, p)); t += d + max(0, gap - .08 if nat >= .08 else 0)
shots.append({"id": "title", "start": round(t, 3)}); total = round(t + story["title"], 2); buf = np.zeros(int(total * SR))
for s, p in parts:
    i = int(s * SR); buf[i:i + len(p)] += p
os.makedirs("out", exist_ok=True)
with wave.open("out/voice.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(buf, -1, 1) * 32767).astype("<i2").tobytes())
data = {"total": total, "shots": shots, "lines": lines}; json.dump(data, open("out/timing.json", "w"), ensure_ascii=False)
open("out/timing.js", "w").write("export default " + json.dumps(data, ensure_ascii=False)); print("длина", total, {s["id"]: s["start"] for s in shots})
