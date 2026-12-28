"""Монтаж: время слов из voice/words.txt + паузы + склейки -> out/timing.js(on)."""
import json, os
GAP = {0: .12, 1: .3, 2: .35, 3: .12, 4: .14, 5: .3, 6: .05, 7: .35, 8: .25, 9: .3, 10: .4, 11: .15, 12: .3, 13: .14, 14: .32, 15: .1, 16: .25, 17: .35, 18: .05, 19: .75, 20: .5, 21: .15, 22: .15, 23: .3, 24: .45, 25: .2, 26: .2, 27: .3, 28: .5, 29: .5, 30: .25, 31: .4, 32: .3, 33: .4, 34: .15, 35: .4, 36: .4, 37: .14, 38: 2.5, 39: .35, 40: .35, 41: .15, 42: .35, 43: .3, 44: .4, 45: .15, 46: .3, 47: .45, 48: .1, 49: .4, 50: .2, 51: .12, 52: .6, 53: .35, 54: .2, 55: .3, 56: .25, 57: .6, 58: .45, 59: .45, 60: .25, 61: .2, 62: .35, 63: .7}  # пауза перед репликой
TAIL = 7.6                                      # после «врать, Коля»: лампа гаснет, титр с выбором
SPEED = {"k": 1.08}                             # рассказчика чуть ускоряем (atempo в audio.py)
CUTS = """
tea@0:0-.12 killed@0:6-.06 smile@1:0-.1
house@2:0-.12 door@3:0-.06 waited@4:0-.06 dad@5:0-.08
turn@7:0-.14 monster@8:0-.06 mom@9:0-.1 sit@10:0-.12 stale@11:0-.06
three@12:0-.12 poured@13:0-.06 knife@14:0-.12 near@15:0-.05 blind@16:0-.1
takes@17:0-.14 knock@18:0-.02 crash@18:e+.02 what@19:0-.1
simple@20:0-.25 mint@21:0-.06 loved@22:0-.08 who@23:0-.12
son@24:0-.2 wrote@25:0-.1 missed@26:0-.1 why@27:0-.12 ask@28:0-.25
looks@29:0-.2 told@30:0-.12 hands@31:0-.16 first@32:0-.1
cry@33:0-.16 lean@34:0-.06 letters@35:0-.14
pocket@36:0-.14 rule@37:0-.06 rows@37:e+.05 master@38:0-.1 chief@39:0-.1
recall@40:0-.14 put@41:0-.06 order@42:0-.14 noask@43:0-.12
graf@44:0-.16 tea2@45:0-.08 waits@46:0-.12 need@47:0-.2 witness@48:0-.05
road@49:0-.18 went@50:0-.08 eyes@51:0-.05 tea3@52:0-.3
letter@53:0-.16 calm@54:0-.08 stood@55:0-.1 lock@56:0-.1 ask2@57:0-.25 none@58:0-.16
paper@59:0-.18 ruler2@60:0-.1 same@61:0-.08 note@62:0-.14 lie@63:0-.35 off@63:e+.25 title@63:e+2.3
"""                                             # план @ реплика:слово (e — конец реплики) +сдвиг
KEY = {"y": "0:3 0:5 1:1 2:1 7:3 9:2 9:3 12:0 12:1 15:1 17:5 20:1 20:2 22:2 24:0 28:3 30:2 32:0 35:1 35:2 37:0 43:4 43:5 44:2 44:3 45:0 45:1 47:1 47:2 48:2 49:4 51:1 54:3 58:0 59:3 61:4 53:2", "r": "0:9 4:0 4:1 8:3 13:1 13:2 14:1 16:2 16:3 18:1 26:2 26:3 31:1 33:2 38:0 39:4 41:1 42:1 42:2 46:1 50:3 50:4 56:1 56:2 57:2 60:3 62:1 62:3 63:0 63:1"}
COL = {tuple(map(int, q.split(":"))): k for k, s in KEY.items() for q in s.split()}; FILE = {"k": "kolya", "v": "vera", "t": "tamara", "b": "boss"}
rows = [r.split(" ", 1) for r in open("voice/words.txt").read().splitlines() if r]; t, lines = 0., []
for i, (who, s) in enumerate(rows):
    z = SPEED.get(who, 1); ws = [(w, float(a) / z, float(b) / z) for w, a, b in (q.rsplit(" ", 2) for q in s.split(";"))]; a, b = max(0, ws[0][1] - .03), ws[-1][2] + .05; t += GAP.get(i, .09)
    lines.append({"who": who, "src": [FILE[who], round(a, 3), round(b, 3)], "start": round(t, 3), "end": round(t + b - a, 3), "words": [{"w": w, "t": round(t + p - a, 3), "e": round(t + q - a, 3), "c": COL.get((i, j), "")} for j, (w, p, q) in enumerate(ws)]}); t += b - a
total, shots = round(t + TAIL, 2), []
for c in CUTS.split():
    name, at = c.split("@"); k = max(at.find("+"), at.find("-")); i, j = at[:k].split(":"); l = lines[int(i)]
    shots.append({"id": name, "start": round(max(0, (l["end"] if j == "e" else l["words"][int(j)]["t"]) + float(at[k:])), 3)})
assert all(a["start"] < b["start"] for a, b in zip(shots, shots[1:])), shots
assert all((i, j) in {(i, j) for i, l in enumerate(lines) for j in range(len(l["words"]))} for i, j in COL)
r0 = lines[37]["end"] + .5; reveal = [round(r0 + i * .24, 3) for i in range(6)]  # буквы «ХОЗЯИН» загораются по одной
data = {"speed": SPEED, "reveal": reveal, "total": total, "shots": shots, "lines": lines}; os.makedirs("out", exist_ok=True)
json.dump(data, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(data, ensure_ascii=False))
print("длина", total, "планов", len(shots), *(f'{a["id"]}:{a["start"]:.2f}({b["start"] - a["start"]:.1f})' for a, b in zip(shots, shots[1:] + [{"start": total}])))
