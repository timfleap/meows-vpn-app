"""Монтаж: время слов из voice/words.txt + паузы + склейки -> out/timing.js(on)."""
import json, os
GAP = {0: .12, 1: .2, 2: .2, 3: .45, 4: .1, 5: .15, 6: .3, 7: .25, 10: .22, 11: .3, 13: .25, 14: .2, 16: .25, 19: .3, 20: .2, 21: .3, 23: .15, 24: .22, 26: .32, 27: .4, 28: .12, 29: .15, 30: .2, 31: .4, 32: .3, 34: .15, 35: .28, 36: .15, 37: .5, 38: .3, 39: .2, 40: .4, 41: .12, 42: .4, 43: .15, 45: .25, 46: .4, 47: .15, 48: .4, 49: .2, 50: .12, 51: .3, 53: .4, 54: .35, 57: .35, 59: .12, 61: .12, 64: .3, 65: .15, 66: .4, 67: 2.55, 68: .6, 69: .25}  # пауза перед репликой, остальные .09
TAIL = 7.4                                      # после «не она»: окно, штора, свет гаснет, титр
SPEED = {"k": 1.08}                             # рассказчика чуть ускоряем (atempo в audio.py)
CUTS = """
hold@0:0-.12 kill@1:0-.06 seal@2:0-.06 talk@3:0-.36 hear@5:0-.06
empty@6:0-.1 ran@7:0-.12 ajar@8:0-.05 gloom@9:0-.05 shout@10:0-.06 candle@11:0-.16 alive@13:0-.1
cups@14:0-.08 steam@15:0-.05 kind@16:0-.1 asked@18:0-.06 left@19:0-.12 knew@20:0-.08
env@21:0-.12 seal2@23:0-.06 sign@25:0-.06 blank@26:0-.12
boy@27:0-.25 sheet@28:0-.08 scared@30:0-.1 photo@31:0-.15 arch@32:0-.12 mar@33:0-.05 bunk@34:0-.06
things@35:0-.12 box@36:0-.06 file@37:0-.12 orlov@38:0-.15 known@40:0-.1 badge@41:0-.06
pair@42:0-.15 cuffs@43:0-.06 seek@44:0-.05 found@45:0-.1 bars@46:0-.15 gtalk@48:0-.2 wife@49:0-.08 window@51:0-.12
realize@53:0-.15 rush@53:5-.05 dark@54:0-.12 table@55:0-.05 hand@56:0-.05
note1@57:0-.2 cross@59:0-.08 note2@61:0-.08 relief@64:0-.12 take@66:0-.12 rows@66:e+.05 wait@67:0-.12
write@68:0-.2 dict@69:0-.1 lit@69:e+.15 last@69:e+1.7 shut@69:e+2.75 title@69:e+4.45
"""                                             # план @ реплика:слово (e — конец реплики) +сдвиг
KEY = {"y": "0:4 2:2 4:3 6:3 6:4 7:1 9:2 14:3 14:4 15:2 16:1 16:2 19:4 21:0 21:1 22:2 27:1 28:3 31:2 32:3 33:3 33:4 35:0 36:2 37:2 40:1 42:2 43:3 43:4 46:3 47:3 49:0 51:0 51:1 53:7 55:2 56:0 57:0 58:0 59:2 59:3 60:3 61:2 62:0 63:1 64:0 66:3 68:1", "r": "1:4 5:2 10:0 18:2 18:3 20:0 23:2 23:3 24:1 25:1 26:6 29:2 30:3 34:3 34:4 38:0 39:1 41:1 44:3 44:4 45:1 48:3 50:1 52:2 53:3 54:1 67:0 67:1 67:2 69:2 69:3"}
COL = {tuple(map(int, q.split(":"))): k for k, s in KEY.items() for q in s.split()}; FILE = {"k": "kolya", "v": "vera", "p": "vera1", "g": "graf", "b": "boy", "t": "tamara"}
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
r0 = lines[66]["end"] + .7; reveal = [round(r0 + i * .22, 3) for i in range(7)]  # буквы «ЖДИ КАК Я» загораются по одной
data = {"speed": SPEED, "reveal": reveal, "total": total, "shots": shots, "lines": lines}; os.makedirs("out", exist_ok=True)
json.dump(data, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(data, ensure_ascii=False))
print("длина", total, "планов", len(shots), *(f'{a["id"]}:{a["start"]:.2f}({b["start"] - a["start"]:.1f})' for a, b in zip(shots, shots[1:] + [{"start": total}])))
