"""Разовая правка меток: где слово на самом деле затихает (распознавание включает тишину) -> 4-е число в voice/words.json."""
import json, sys
sys.path.insert(0, "../06-last-call")
from synth import SR, load, np
W = json.load(open("voice/words.json"))
for k, ws in W.items():
    x = np.abs(load(f"voice/{k}.mp3")); e = np.convolve(x, np.ones(720) / 720, "same")
    for w in ws:
        a, b = int(w[1] * SR), int(w[2] * SR); s = e[a:b]; q = np.where(s > s.max() * .1)[0]; end = w[1] + (q[-1] / SR if len(q) else 0) + .03; w[3:] = [round(min(w[2], max(end, w[1] + .45 * (w[2] - w[1]))), 3)]
json.dump(W, open("voice/words.json", "w"), ensure_ascii=False)
d = [w[2] - w[3] for v in W.values() for w in v]; print("слов", len(d), "подрезано >0.1 с:", sum(q > .1 for q in d), "максимум", round(max(d), 2))
