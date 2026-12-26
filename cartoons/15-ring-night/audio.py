"""Голоса и шумы берём из ../14-ring, добавляем страшный фон. -> out/mix.wav, out/timing.js"""
import json, os, runpy, sys, wave
HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(HERE + "/out", exist_ok=True); os.chdir(HERE + "/../14-ring"); sys.path.insert(0, "../06-last-call")
G = runpy.run_path("audio.py"); os.chdir(HERE)
from synth import *
END = 15.; N = int(END * SR); vo, fx = G["vo"], G["fx"].copy(); t = np.arange(N) / SR
SHOTS = [("lens", 0), ("street", 1.2), ("slide", 3), ("coffin", 4.02), ("ask", 5), ("fear", 6.5), ("wife", 8), ("window", 9.72), ("car", 11), ("eyes", 13.5), ("end", 14.8)]
def line(who, src, a, b, at, text, red=()):   # строка субтитров: время слов — из записи
    w = [x for x in G["W"][src] if a - .05 <= x[1] < b]; T = text.split(); assert len(w) == len(T), (w, T)
    ws = [dict(w=s, t=round(x[1] - a + at, 3), **({"c": red[i]} if i in red else {})) for i, (s, x) in enumerate(zip(T, w))]; s = ws[0]["t"]; return dict(who=who, start=s, end=round(min(b, w[-1][2]) - a + at, 3), words=ws, shot=[i for i, q in SHOTS if q <= s + .02][-1])
R = dict; L = G["LINES"]; TXT = [("h", "Вчера мне принесли кольцо моей жены.", {3: "y", 5: "y"}), ("h", "Я сам надел его ей в гробу.", {6: "r"}), ("h", "Откуда оно у вас?", {}), ("l", "Сколько дадите?", {}), ("l", "Жена дала.", {0: "y"}), ("l", "Вон,", {}), ("l", "в машине сидит.", {1: "r"})]
lines = [line(c, who, a, b, at, s, red) for (who, a, b, at), (c, s, red) in zip(L, TXT)]
last = lines.pop(); lines[-1]["words"] += last["words"]; lines[-1]["end"] = last["end"]   # «Вон, в машине сидит.» — одна строка
lines.sort(key=lambda x: x["start"])
for a, b in zip(lines, lines[1:]): a["end"] = min(a["end"], b["start"] - .4) if b["start"] - a["end"] < .4 else a["end"]
open("out/timing.js", "w").write("export default " + json.dumps(dict(shots=[dict(id=i, start=s) for i, s in SHOTS], lines=lines, words=G["words"], total=END), ensure_ascii=False))
def put(x, at, g): i = int(at * SR); x = x[:max(0, N - i)]; fx[i:i + len(x)] += x * g
c = int(1.2 * SR); fx[:c] = band(fx[:c], 60, 900) * .8                                     # внутри ломбарда дождь глухой
c, d = int(9.72 * SR), int(11 * SR); fx[c:d] *= 1.25
hum = norm(cluster(END, 41)[:N]) if len(cluster(.5, 41)) else 0; lift = np.interp(t, [0, 3, 4, 5, 6.5, 8, 9.7, 11.9, 13.5, 14.8], [.5, .55, 1, .45, .85, .5, .8, 1, 1.25, 1.3]); fx += hum * lift * .2
for i in range(15): put(noise(.02, 1800, 7000) * np.exp(-tl(.02) * 260), i * 1. + .02, .22) if i < 3 or 5 <= i < 10 else None   # ходики
put(thunder(2.5), 2.12, .5); put(noise(.35, 300, 9000) * np.linspace(0, 1, int(.35 * SR)) ** 3, 3.67, .35); put(boom(1.6), 4.02, .6)
bell = tl(2.); put(fade(sum(a * np.sin(2 * np.pi * h * bell) * np.exp(-bell * k) for h, a, k in ((262, 1, 2), (523, .5, 3), (629, .5, 3.4), (1048, .2, 5))), .003, .3), 4.04, .16)
for q in (6.55, 7.25, 13.52, 14.0, 14.42): put(heart(), q, .75)
put(boom(1.4), 9.72, .45); put(riser(1.2), 11.75, .22); put(noise(.5, 900, 14000) * np.exp(-tl(.5) * 9), 12.98, .7); put(fade(strings(.75), .003, .4), 12.98, .3); put(boom(1.8), 12.99, .8); put(thunder(1.8), 13.0, .6); put(riser(1.3), 13.5, .3)
e = np.convolve(np.abs(vo), np.ones(4800) / 4800, "same"); bed = fx * .62 * (1 - .58 * np.clip(e / .06, 0, 1)); m = vo * 1.5 + bed; i = int(14.8 * SR); m[i:] = 0; m[i - 400:i] *= np.linspace(1, 0, 400)
m = np.tanh(1.2 * m / np.percentile(np.abs(m), 99.95)) * .88
with wave.open("out/mix.wav", "wb") as h: h.setnchannels(1); h.setsampwidth(2); h.setframerate(SR); h.writeframes((m * 32767).astype("<i2").tobytes())
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
for who, a, b, at in L: i, j = int(at * SR), int((at + b - a) * SR); print(who, at, "голос над фоном", round(db(vo[i:j] * 1.5) - db(bed[i:j]), 1), "дБ")
for x in lines: print(x["shot"], x["start"], x["end"], " ".join(w["w"] for w in x["words"]))
