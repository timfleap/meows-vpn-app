"""Сценарий и монтаж: voice/words.txt + паузы + склейки -> out/timing.js(on)."""
import json, os
GAP = [.02, .16, .24, .1, .22, .95]   # пауза перед каждой репликой, секунды. Перед последней — стук в дверь
TAIL = 2.1                            # дверь и титр
CUTS = """
write@0:0-.2 baba@0:4-.06 son@0:7-.1
grisha@1:0-.1 letter0@1:2-.1
letter@2:0-.12 walk@3:0-.12
cal@4:0-.12 knock@4:1+.75
hope@5:0-.16 door@5:0+.98
"""                                   # план @ реплика:слово +сдвиг
MARK = {"r": "погибшего сына. ответил. дома.", "y": "письма… Шесть суббота. мать. Сынок?"}
COL = {w: k for k, s in MARK.items() for w in s.split()}
FILE = {"n": "narrator", "s": "son", "b": "baba"}
rows = [r.split(" ", 1) for r in open("voice/words.txt").read().splitlines() if r]
t, lines = 0., []
for (who, s), gap in zip(rows, GAP, strict=True):
    ws = [(w, float(a), float(b)) for w, a, b in (q.rsplit(" ", 2) for q in s.split(";"))]
    t += gap; a, b = max(0, ws[0][1] - .1), ws[-1][2] + .08
    lines.append({"who": who, "src": [FILE[who], round(a, 3), round(b, 3)], "start": round(t, 3), "end": round(t + b - a, 3),
                  "words": [{"w": w, "t": round(t + p - a, 3), "e": round(t + q - a, 3), "c": COL.get(w, "")} for w, p, q in ws]})
    t += b - a
total = round(t + TAIL, 2); shots = []
for c in CUTS.split():
    name, at = c.split("@"); k = max(at.find("+"), at.find("-")); pos, off = at[:k], float(at[k:]); i, j = map(int, pos.split(":"))
    shots.append({"id": name, "start": round(max(0, lines[i]["words"][j]["t"] + off), 3)})
assert all(a["start"] < b["start"] for a, b in zip(shots, shots[1:])), shots
os.makedirs("out", exist_ok=True); data = {"total": total, "shots": shots, "lines": lines}
json.dump(data, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(data, ensure_ascii=False))
print("длина", total, *(f'{a["id"]}:{a["start"]}({b["start"] - a["start"]:.1f})' for a, b in zip(shots, shots[1:] + [{"start": total}])))
