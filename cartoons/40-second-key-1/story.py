"""Монтаж: время слов из voice/words.txt + паузы + склейки -> out/timing.js(on)."""
import json, os
GAP = {0: .12, 1: .3, 2: .22, 3: .42, 4: .4, 5: .75, 6: .22, 7: .26, 8: .05, 9: .45, 10: .3, 11: .28, 12: .28, 13: .42, 14: .22, 15: .6, 16: .3, 17: .3, 18: .3, 19: .6, 20: .32, 21: .85, 22: .35, 23: .3, 24: .5, 25: .55, 26: .8, 27: .9, 28: .2, 29: .35, 30: .25, 31: .22, 32: .16, 33: .25, 34: .35, 35: .25, 36: .4, 37: .7, 38: .767, 39: .3, 40: .7, 41: .25, 42: .4, 43: .35, 44: .5, 45: .949, 46: .35, 47: .35, 48: .3, 49: .55, 50: .6, 51: .85, 52: .75, 53: .35, 54: .4, 55: .5, 56: .75, 57: .3, 58: .5, 59: .22, 60: .3, 61: .45, 62: .4, 63: .95, 64: .8, 65: .35, 66: .75}
TAIL = 6.2                                      # пустой гвоздь молча, потом титр
SPEED = {"n": 1.05, "t": 1.}                    # рассказчика чуть ускоряем (atempo в audio.py)
CUTS = """
soap@0:0-.12 print@1:0-.12 ger0@2:0-.1 nina0@3:0-.14 eyes@4:0-.12
out@5:0-.5 work@6:0-.1 cramp@7:0-.08
drop@9:0-.2 bent@10:0-.12 ring@11:0-.12 three@12:0-.12 glance@13:0-.2 mill@14:0-.1
secret@15:0-.4 twin@16:0-.1 give@17:0-.12 wall@18:0-.14 many@19:0-.3 him@20:0-.14
fire@21:0-.6 slam@22:0-.12 knock@23:0-.12 pick@24:0-.2 watch@25:0-.25 all@26:0-.35
lev@27:0-.6 kefir@28:0-.12 meet@29:0-.15 boy@30:0-.1 doors@31:0-.1 town@32:0-.08 fri@33:0-.12 bros@34:0-.2 lev2@35:0-.1 wipe@36:0-.2
come@37:0-.4 this@37:3-.06 glove@38:0-.587 may@39:0-.12 ger1@40:0-.45 no@42:0-.15 pay@43:0-.15
take@44:0-.25 knew@44:3-.586 tooth@45:0-.709 inst@46:0-.16 nina1@47:0-.14 six@49:0-.3
name@50:0-.4 nina2@51:0-.6 other@52:0-.55 vice@53:0-.1 clock@54:0-.25 ok@55:0-.3
left@56:0-.55 lens@57:0-.15 mark@58:0-.3 stolen@61:0-.25 turn@62:0-.2 two@63:0-.12
face@64:0-.45 open@65:0-.2 nobody@66:0-.5 nail@66:e+.35 title@66:e+3.1
"""                                             # план @ реплика:слово (e — конец реплики) +сдвиг
KEY = {"y": "0:5 1:3 3:4 6:1 10:0 11:4 13:2 14:6 15:4 16:4 18:3 19:0 19:1 24:6 24:7 26:8 29:1 33:5 35:2 41:4 45:0 45:1 46:0 47:0 51:0 57:2 58:5 59:2 60:3 65:4", "r": "2:3 4:2 4:3 10:1 12:5 20:2 21:2 22:1 23:2 25:4 38:1 39:1 44:4 49:3 49:4 53:7 61:2 63:0 64:4 66:4"}
COL = {tuple(map(int, q.split(":"))): k for k, s in KEY.items() for q in s.split()}; FILE = {"n": "tihon", "t": "tihon", "l": "lev", "g": "german"}
rows = [r.split(" ", 1) for r in open("voice/words.txt").read().splitlines() if r]; t, lines = 0., []
for i, (who, s) in enumerate(rows):
    z = SPEED.get(who, 1); ws = [(w, float(a) / z, float(b) / z) for w, a, b in (q.rsplit(" ", 2) for q in s.split(";"))]; a, b = max(0, ws[0][1] - .03), ws[-1][2] + .06; t += GAP.get(i, .1)
    lines.append({"who": who, "src": [FILE[who], round(a, 3), round(b, 3)], "start": round(t, 3), "end": round(t + b - a, 3), "words": [{"w": w, "t": round(t + p - a, 3), "e": round(t + q - a, 3), "c": COL.get((i, j), "")} for j, (w, p, q) in enumerate(ws)]}); t += b - a
total, shots = round(t + TAIL, 2), []
for c in CUTS.split():
    name, at = c.split("@"); k = max(at.find("+"), at.find("-")); i, j = at[:k].split(":"); l = lines[int(i)]
    shots.append({"id": name, "start": round(max(0, (l["end"] if j == "e" else l["words"][int(j)]["t"]) + float(at[k:])), 3)})
assert all(a["start"] < b["start"] for a, b in zip(shots, shots[1:])), shots
assert all(i < len(lines) and j < len(lines[i]["words"]) for i, j in COL), [q for q in COL if q[1] >= len(lines[q[0]]["words"])]
data = {"speed": SPEED, "total": total, "shots": shots, "lines": lines}; os.makedirs("out", exist_ok=True)
json.dump(data, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(data, ensure_ascii=False))
print("длина", total, "планов", len(shots), *(f'{a["id"]}:{a["start"]:.2f}({b["start"] - a["start"]:.1f})' for a, b in zip(shots, shots[1:] + [{"start": total}])))
