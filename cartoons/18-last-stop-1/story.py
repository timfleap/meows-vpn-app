"""Сценарий и монтаж: voice/words.txt + паузы + склейки -> out/timing.js(on)."""
import json, os
# пауза перед каждой репликой, секунды
GAP = [.15, .45, .55, .5, .3, .5, .35, .45, .5, .5, .6, .55, .35, .6, .55, .6, .8, 1.15, .4, .35, .75]
TAIL = 6.6  # от последней реплики до конца: остановка и титр
# план @ реплика:слово +сдвиг. Склейка стоит на слове, а не между фразами
CUTS = """
hook@0:0-.15 phone1@0:5-.08 grip@0:8-.05 fear@0:11-.1
dict@1:0-.2 mirp@1:1-.1 wheel@1:3-.1 cold@1:6-.12
name@2:0-.25
chat@3:0-.2 online@3:5-.1
order@4:0-.1 route@4:3-.08 meet@4:7-.08 seat@4:11-.05 belt@4:13-.1
card@5:0-.3 selfsame@6:0-.12
drive@7:0-.25 rad@7:5-.1
praise@8:0-.3 back@8:3-.1 some@8:4-.12
ask@9:0-.3
debt@10:0-.3 charm@10:3-.1
speed@11:0-.3 ice@11:4-.05 dark@11:5-.05 lock@11:9-.05
slow@12:0-.2 pin@12:2-.08
kids@13:0-.4
recall@14:0-.35 dash@14:5-.1 papa@14:9-.1
cover@15:0-.55 no@15:0-.12
sad@16:0-.5 charm2@16:4-.25
buzz@17:0-1.0 photo0@17:0-.1
mine@18:0-.25
load@19:0-.2 rise@19:5-.1 stare@19:9-.05
hold@20:0-.4 brake@20:1-.05 last@20:3-.1
stop@20:3+1.15 title@20:3+3.6
"""
MARK = {"r": "убийство? Нужно сегодня. некоторые. Два года Лёд. выпрыгнешь. Уже. притормозите. зеркало. Лёд,", "y": "таксист, Лосев Лосев… чужому Константин, Константин. десять панель. «Папа Витя». Моё Дети пассажир выручить:"}
COL = {w: k for k, s in MARK.items() for w in s.split()}
FILE = {"n": "narrator", "p": "passenger", "v": "viktor"}
rows = [r.split(" ", 1) for r in open("voice/words.txt").read().splitlines() if r and r[0] != "#"]
t, lines = 0., []
for (who, s), gap in zip(rows, GAP, strict=True):
    ws = [(w, float(a), float(b)) for w, a, b in (q.rsplit(" ", 2) for q in s.split(";"))]
    t += gap; a, b = ws[0][1] - .14, ws[-1][2] + .12; a = max(0, a)
    lines.append({"who": who, "src": [FILE[who], round(a, 3), round(b, 3)], "start": round(t, 3), "end": round(t + b - a, 3),
                  "words": [{"w": w, "t": round(t + p - a, 3), "e": round(t + q - a, 3), "c": COL.get(w, "")} for w, p, q in ws]})
    t += b - a
total = round(t + TAIL, 2); shots = []
for c in CUTS.split():
    name, at = c.split("@"); k = max(at.find("+"), at.find("-")); pos, off = (at, 0) if k < 0 else (at[:k], float(at[k:])); i, j = map(int, pos.split(":"))
    shots.append({"id": name, "start": round(max(0, lines[i]["words"][j]["t"] + off), 3)})
assert all(a["start"] < b["start"] for a, b in zip(shots, shots[1:])), shots
os.makedirs("out", exist_ok=True); data = {"total": total, "shots": shots, "lines": lines}
json.dump(data, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(data, ensure_ascii=False))
print("длина", total, "планов", len(shots))
for a, b in zip(shots, shots[1:] + [{"start": total}]): print(f'{a["id"]}:{a["start"]}({b["start"] - a["start"]:.1f})', end="  ")
print()
