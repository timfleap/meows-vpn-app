"""Монтаж: время слов из voice/words.txt + паузы + склейки -> out/timing.js(on)."""
import json, os
GAP = {0: .1, 1: .22, 2: .4, 4: .2, 5: .22, 8: .25, 11: .28, 15: .3, 17: .2, 18: .25, 19: .3, 20: .22, 21: .2, 22: .38, 26: .3, 28: .22, 31: .3, 33: .28, 34: .25, 35: .28, 36: .3, 38: .4, 40: .3, 41: .3, 43: .25, 44: .3, 45: .5, 46: .3, 51: 2.55, 52: .25, 53: .7, 54: .55, 55: .55, 57: .3}  # пауза перед репликой, остальные .09
TAIL = 5.9                                      # после «напротив»: ужас, гостья, свет гаснет, титр
SPEED = {"k": 1.08}                             # рассказчика чуть ускоряем (atempo в audio.py)
CUTS = """
read@0:0-.1 addr@1:0-.12 yard@2:0-.25 me@3:0-.1 stamp@4:0-.1 nope@4:8-.05
kiss@5:0-.1 palm@6:0-.06 wed@7:0-.06 milk@8:0-.12 pins@9:2-.05 smirk@10:0-.06
graf@11:0-.14 hall@12:0-.1 plain@13:0-.06 pile@14:0-.06 drop@15:0-.15 mask@16:0-.1 rows@17:0-.1 chill@18:0-.12
three@19:0-.12 vera@20:0-.1 sack@22:0-.18 eyes@23:0-.06 tea@24:0-.06
forge@26:0-.14 swap@27:0-.06 two@28:0-.1 dark@29:0-.06 dinner@31:0-.15 drape@32:0-.06
days@33:0-.14 lights@35:0-.12 stand@36:0-.12 peek@37:0-.06
morn@38:0-.2 note@40:0-.3 typo@41:0-.12 fixed@43:0-.12 gulp@43:e+.02 door@44:1-.1 smile@45:0-.35 lay@46:0-.12 list@47:0-.05
slide@50:0-.08 name@52:0-.12 also@53:0-.45 ring@54:0-.3 call@55:0-.42 guest@56:0-.05 horror@57:0-.06
turn@57:e+.8 out@57:e+2.45 title@57:e+3.4
"""                                             # план @ реплика:слово (e — конец реплики) +сдвиг
KEY = {"y": "0:5 3:2 3:4 4:2 5:4 6:2 7:2 8:0 11:1 12:7 13:3 13:4 13:6 14:1 15:6 16:4 17:3 22:0 24:1 25:4 26:0 27:2 29:0 30:0 32:1 35:2 35:7 38:3 39:0 40:7 41:3 42:2 43:4 46:0 47:0 48:0 49:0 50:2 54:3 55:2 56:3", "r": "1:6 1:7 18:1 19:0 19:1 21:3 23:2 28:3 28:4 36:0 37:4 44:3 45:1 51:0 52:0 53:1 57:0 57:1 57:2"}
COL = {tuple(map(int, q.split(":"))): k for k, s in KEY.items() for q in s.split()}; FILE = {"k": "kolya", "s": "sister", "g": "graf", "v": "vera"}
rows = [r.split(" ", 1) for r in open("voice/words.txt").read().splitlines() if r]; t, lines = 0., []
for i, (who, s) in enumerate(rows):
    z = SPEED.get(who, 1); ws = [(w, float(a) / z, float(b) / z) for w, a, b in (q.rsplit(" ", 2) for q in s.split(";"))]; a, b = max(0, ws[0][1] - .03), ws[-1][2] + .05; t += GAP.get(i, .09)
    lines.append({"who": who, "src": [FILE[who], round(a, 3), round(b, 3)], "start": round(t, 3), "end": round(t + b - a, 3), "words": [{"w": w, "t": round(t + p - a, 3), "e": round(t + q - a, 3), "c": COL.get((i, j), "")} for j, (w, p, q) in enumerate(ws)]}); t += b - a
total, shots = round(t + TAIL, 2), []
for c in CUTS.split():
    name, at = c.split("@"); k = max(at.find("+"), at.find("-")); i, j = at[:k].split(":"); l = lines[int(i)]
    shots.append({"id": name, "start": round(max(0, (l["end"] if j == "e" else l["words"][int(j)]["t"]) + float(at[k:])), 3)})
assert all(a["start"] < b["start"] for a, b in zip(shots, shots[1:])), shots
r0 = lines[50]["end"] + .1; reveal = [round(r0 + i * .19 + (.2 if i > 5 else 0), 3) for i in range(10)]  # буквы «ПРИВЕТ КОЛЯ» загораются по одной
data = {"speed": SPEED, "reveal": reveal, "total": total, "shots": shots, "lines": lines}; os.makedirs("out", exist_ok=True)
json.dump(data, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(data, ensure_ascii=False))
print("длина", total, *(f'{a["id"]}:{a["start"]:.2f}({b["start"] - a["start"]:.1f})' for a, b in zip(shots, shots[1:] + [{"start": total}])))
