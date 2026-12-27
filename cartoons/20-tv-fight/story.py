"""Монтаж: время слов из voice/words.txt + начало каждой реплики и планов -> out/timing.js(on)."""
import json, os
START = [.19, 1.6, 3.0, 4.42, 5.55, 6.85, 8.1, 10.66, 12.49]   # начало реплик, секунды
SHOTS = dict(hit=0, rage=1.42, pliers=2.72, slipper=3.38, switch=4.36, plug=5.47, glow=6.78, palms=8.0, wave=10.16, swap=10.6, inside=12.4, doze=13.56, stamp=14.25, black=14.95)
TOTAL = 15.6
KEY = {(0, 2): "y", (1, 2): "r", (2, 2): "y", (3, 1): "y", (4, 2): "y", (5, 3): "r", (6, 2): "y", (7, 4): "y", (8, 3): "r"}   # (реплика, слово): жёлтое или красное
FILE = {"m": "man", "d": "anchor"}
rows = [r.split(" ", 1) for r in open("voice/words.txt").read().splitlines() if r]; lines = []
for i, ((who, s), t) in enumerate(zip(rows, START, strict=True)):
    ws = [(w, float(a), float(b)) for w, a, b in (q.rsplit(" ", 2) for q in s.split(";"))]; a, b = max(0, ws[0][1] - .06), ws[-1][2] + .06
    lines.append({"who": who, "src": [FILE[who], round(a, 3), round(b, 3)], "start": t, "end": round(t + b - a, 3), "words": [{"w": w, "t": round(t + p - a, 3), "e": round(t + q - a, 3), "c": KEY.get((i, j), "")} for j, (w, p, q) in enumerate(ws)]})
assert all(x["end"] <= y["start"] for x, y in zip(lines, lines[1:])), [(x["start"], x["end"]) for x in lines]
data = {"total": TOTAL, "shots": [{"id": k, "start": v} for k, v in SHOTS.items()], "lines": lines}
os.makedirs("out", exist_ok=True); json.dump(data, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(data, ensure_ascii=False))
print(*(f'{x["start"]}-{x["end"]} {" ".join(w["w"] for w in x["words"])}' for x in lines), sep="\n")
