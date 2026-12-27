"""Монтаж: время слов из voice/words.txt + паузы + склейки -> out/timing.js(on)."""
import json, os
GAP = [.19, .3, .35, .15, .12, .35, .1, .12, .25, .5, .25, .35, .12, 1.75, .3, 3.35, .12, .12, .3, .45, 2.0]   # пауза перед каждой репликой, секунды
TAIL = 3.7                                      # полосы, «КАНАЛ 2», титр
CUTS = """
hit@0:0-.19 rage@1:0-.3 shock@1:3+.08
knob@2:0-.12 fuzz@2:3-.06 burst@3:0-.1 slipper@4:0-.1 toes@4:3-.06
back@5:0-.12 sleeve@6:0-.08 switch@7:0-.52 dark@8:0-.1 hold@9:0-.12 sound@9:5-.1
dive@10:0-.1 plug@10:5-.5 prong@11:0-.12 glow@12:0-.1 eyes@12:e+.15
palms@13:0-.15 onair@14:0-.2 wave@14:e+.4 signal@14:e+.85 pull@14:e+1.8
swap@15:0-.1 shirt@16:0-.08 sip@17:0-.08 inside@18:0-.12 mute@18:3-.1
beg@19:0-.15 doze@19:e+.15 stamp@20:0-.05 title@20:e+1.45
"""                                             # план @ реплика:слово (e — конец реплики) +сдвиг
KEY = {"y": "0:2 2:1 4:3 5:3 6:4 8:0 9:7 10:5 11:0 12:2 13:2 15:5 16:2 17:2 18:2 19:2", "r": "1:2 3:5 14:2 18:7 20:1"}  # жёлтые и красные слова
COL = {tuple(map(int, q.split(":"))): k for k, s in KEY.items() for q in s.split()}; FILE = {"m": "man", "d": "anchor"}
rows = [r.split(" ", 1) for r in open("voice/words.txt").read().splitlines() if r]; t, lines = 0., []
for i, ((who, s), gap) in enumerate(zip(rows, GAP, strict=True)):
    ws = [(w, float(a), float(b)) for w, a, b in (q.rsplit(" ", 2) for q in s.split(";"))]; a, b = max(0, ws[0][1] - .05), ws[-1][2] + .06; t += gap
    lines.append({"who": who, "src": [FILE[who], round(a, 3), round(b, 3)], "start": round(t, 3), "end": round(t + b - a, 3), "words": [{"w": w, "t": round(t + p - a, 3), "e": round(t + q - a, 3), "c": COL.get((i, j), "")} for j, (w, p, q) in enumerate(ws)]}); t += b - a
total, shots = round(t + TAIL, 2), []
for c in CUTS.split():
    name, at = c.split("@"); k = max(at.find("+"), at.find("-")); i, j = at[:k].split(":"); l = lines[int(i)]
    shots.append({"id": name, "start": round(max(0, (l["end"] if j == "e" else l["words"][int(j)]["t"]) + float(at[k:])), 3)})
assert all(a["start"] < b["start"] for a, b in zip(shots, shots[1:])), shots
data = {"total": total, "shots": shots, "lines": lines}; os.makedirs("out", exist_ok=True)
json.dump(data, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(data, ensure_ascii=False))
print("длина", total, *(f'{a["id"]}:{a["start"]:.2f}({b["start"] - a["start"]:.1f})' for a, b in zip(shots, shots[1:] + [{"start": total}])))
