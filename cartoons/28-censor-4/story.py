"""Монтаж: время слов из voice/words.txt + паузы + склейки -> out/timing.js(on)."""
import json, os
GAP = {0: .12, 1: .22, 2: .4, 3: .12, 4: .4, 5: .1, 6: .15, 7: .4, 8: .25, 9: .1, 10: .45, 11: .4, 12: .35, 13: .35, 14: .12, 15: .3, 16: .15, 17: .1, 18: .35, 19: .1, 20: .25, 21: .3, 22: .3, 23: .2, 24: .7, 25: .12, 26: .3, 27: .12, 28: .25, 29: .3, 30: .3, 31: .5, 32: .1, 33: .1, 34: .2, 35: .3, 36: .1, 37: .75, 38: .1, 39: .3, 40: .55, 41: .1, 42: .3, 43: .15, 44: .1, 45: .35, 46: 2.6, 47: .3, 48: .12, 49: .3, 50: .15, 51: .12, 52: .2, 53: .55, 54: .12, 55: .12, 56: .5, 57: .4, 58: .15, 59: .15, 60: .5, 61: .15, 62: .1, 63: .35, 64: .35, 65: .12, 66: .7, 67: .2, 68: .7, 69: .1, 70: .2, 71: .1, 72: .1, 73: .4, 74: .25, 75: .5, 76: .1}  # пауза перед репликой
TAIL = 10.6                                     # письмо Графа молча на весь экран, потом титр
SPEED = {"k": 1.12}                             # рассказчика чуть ускоряем (atempo в audio.py)
CUTS = """
one@0:0-.12 reader@1:0-.08 killer@1:4-.06 money@2:0-.14 locked@3:0-.08
write@4:0-.2 quiet@5:0-.06 visit@6:0-.08
help@7:0-.16 back@8:0-.1 mine@9:0-.06
wall@10:0-.2 saw@11:0-.2 parcels@11:4-.1 week@12:0-.16 tally@13:0-.16
hide@15:0-.14 check@16:0-.08 slip@18:0-.16 hello@20:0-.12 nov@21:0-.12 got@22:0-.14 again@23:0-.1
read@24:0-.6 errs@26:0-.14 shake@28:0-.12 stamp@29:0-.16 passed@30:0-.14
home@31:0-.3 all@34:0-.1 tam@35:0-.14 miss@37:0-.66 cry@39:0-.16
wait@40:0-.25 fix@42:0-.14 six@43:0-.08 gaps@45:0-.16 spell@45:e+.05 jour@46:0-.1
leg@47:0-.14 pull@48:3-.1 page@49:0-.14 row@50:0-.08 sign@52:0-.1
seven@53:0-.3 steps@55:0-.1 time@56:0-.25
walk@57:0-.2 doors@58:0-.08 last@59:0-.08 light@60:0-.3 pros@61:0-.08 proof@62:0-.06
err@63:0-.14 no@64:0-.16 taken@65:e+.02
hands@66:0-.25 self@67:0-.1 year@68:0-.4 family@70:0-.1 rule@73:0-.2 tears@74:0-.12
letter@75:0-.25 title@76:e+4.6
"""                                             # план @ реплика:слово (e — конец реплики) +сдвиг
KEY = {"y": "0:2 0:3 0:5 8:2 10:2 14:2 14:3 15:1 15:3 15:4 17:2 18:4 20:0 21:1 21:2 22:3 23:2 23:3 28:0 30:0 35:1 35:2 36:1 41:3 42:4 42:5 43:2 45:2 45:3 46:0 47:1 47:2 48:4 48:5 49:3 50:0 52:1 52:2 58:2 59:0 60:3 61:1 62:2 64:1 65:0 66:4 67:0 69:1 73:2 76:0 76:1", "r": "1:5 1:7 2:1 3:2 6:3 6:6 9:2 12:1 12:4 13:0 16:2 24:0 29:4 26:1 39:1 51:0 51:1 53:0 55:0 56:0 57:2 63:1 74:1"}
COL = {tuple(map(int, q.split(":"))): k for k, s in KEY.items() for q in s.split()}; FILE = {"k": "kolya", "v": "vera", "t": "tamara", "b": "boss", "g": "graf"}
rows = [r.split(" ", 1) for r in open("voice/words.txt").read().splitlines() if r]; t, lines = 0., []
for i, (who, s) in enumerate(rows):
    z = SPEED.get(who, 1); ws = [(w, float(a) / z, float(b) / z) for w, a, b in (q.rsplit(" ", 2) for q in s.split(";"))]; a, b = max(0, ws[0][1] - .03), ws[-1][2] + .05; t += GAP.get(i, .09)
    lines.append({"who": who, "src": [FILE[who], round(a, 3), round(b, 3)], "start": round(t, 3), "end": round(t + b - a, 3), "words": [{"w": w, "t": round(t + p - a, 3), "e": round(t + q - a, 3), "c": COL.get((i, j), "")} for j, (w, p, q) in enumerate(ws)]}); t += b - a
total, shots = round(t + TAIL, 2), []
for c in CUTS.split():
    name, at = c.split("@"); k = max(at.find("+"), at.find("-")); i, j = at[:k].split(":"); l = lines[int(i)]
    shots.append({"id": name, "start": round(max(0, (l["end"] if j == "e" else l["words"][int(j)]["t"]) + float(at[k:])), 3)})
assert all(a["start"] < b["start"] for a, b in zip(shots, shots[1:])), shots
assert all((i, j) in {(i, j) for i, l in enumerate(lines) for j in range(len(l["words"]))} for i, j in COL), [q for q in COL if q[1] >= len(lines[q[0]]["words"])]
r0 = lines[45]["end"] + .45; reveal = [round(r0 + i * .28, 3) for i in range(6)]  # буквы «ЖУРНАЛ» встают на места по одной
data = {"speed": SPEED, "reveal": reveal, "total": total, "shots": shots, "lines": lines}; os.makedirs("out", exist_ok=True)
json.dump(data, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(data, ensure_ascii=False))
print("длина", total, "планов", len(shots), *(f'{a["id"]}:{a["start"]:.2f}({b["start"] - a["start"]:.1f})' for a, b in zip(shots, shots[1:] + [{"start": total}])))
