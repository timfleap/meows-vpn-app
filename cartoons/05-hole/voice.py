"""Режет озвучку по story.json, выравнивает громкость, ставит паузы -> out/voice.wav и out/timing.js(on)."""
import json, os, re, subprocess, wave
import numpy as np

SR, LEAD, SPEED = 48000, .18, 1.08
def load(f):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-af", f"highpass=f=70,atempo={SPEED}", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout; x = np.frombuffer(r, "<i2") / 32768; return x / np.abs(x).max()
src = {k: load(f"voice/{k}.mp3") for k in ("valera", "old")}; story = json.load(open("story.json")); L = story["lines"]
t, parts, lines, shots = .12, [], [], []
for i, l in enumerate(L):
    x = src[l["src"]]; ws = [w for w in re.sub(r"[*!#]", "", l["text"]).split() if re.search(r"\w", w)]; assert len(ws) == len(l["at"]), l["text"]
    s0, e0 = l["at"][0] / SPEED, l["end"] / SPEED; p = x[int(max(0, s0 - .03) * SR):int((e0 + .04) * SR)].copy(); f = 300; p[:f] *= np.linspace(0, 1, f); p[-f:] *= np.linspace(1, 0, f)
    loud = np.sqrt(np.mean(p[np.abs(p) > .02] ** 2)); p *= np.clip((.2 / loud) ** .75, .5, 3.2); d = len(p) / SR   # шёпот подтягиваем, крик придерживаем
    if not shots or shots[-1]["id"] != l["shot"]: shots.append({"id": l["shot"], "start": round(max(0, t - LEAD) if shots else 0, 3)})
    lines.append({"start": round(t, 3), "end": round(t + d, 3), "hold": round(t + d + min(l["gap"], .45), 3), "text": l["text"], "words": [round(t + .03 + (a - l["at"][0]) / SPEED, 3) for a in l["at"]]}); parts.append((t, p)); t += d + l["gap"]
shots.append({"id": "title", "start": round(t, 3)}); total = round(t + story["title"], 2); buf = np.zeros(int(total * SR))
for s, p in parts: i = int(s * SR); buf[i:i + len(p)] += p
os.makedirs("out", exist_ok=True); buf = np.tanh(buf * 1.5) / np.tanh(1.5)
with wave.open("out/voice.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(buf, -1, 1) * 32000).astype("<i2").tobytes())
data = {"total": total, "shots": shots, "lines": lines}; json.dump(data, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(data, ensure_ascii=False)); print("длина", total, {s["id"]: s["start"] for s in shots})
