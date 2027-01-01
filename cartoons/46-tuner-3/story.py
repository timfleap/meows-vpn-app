"""Монтаж: время слов из voice/words.txt + паузы + ноты + склейки -> out/timing.js(on)."""
import json, os
GAP = {0: .5, 1: .2, 2: .5, 3: .2, 4: .4, 5: .22, 6: .45, 7: .35, 8: .6, 9: .14, 10: .4, 11: .25, 12: .5, 13: .42, 14: .55, 15: .75, 16: .6, 17: .28, 18: .36, 19: .28, 20: .55, 21: .4, 22: .8, 23: .2, 24: .55, 25: .3, 26: .55, 27: .55, 28: 2.05, 29: .4, 30: .9, 31: .35, 32: .3, 33: .3, 34: .3, 35: .55, 36: .42, 37: .45, 38: .32, 39: .4, 40: .28, 41: .5, 42: .7, 43: .3, 44: .7, 45: .6, 46: 1.15, 47: 1.5, 48: .7, 49: .6, 50: .14, 51: 1.15, 52: .35, 53: .6, 54: .5, 55: .35, 56: 2.1, 57: 1.1, 58: .3, 59: .6, 60: .7, 61: .32, 62: .35, 63: .7, 64: .8, 65: .35, 66: .7, 67: .35, 68: 2.05}
TAIL = 6.7
SPEED = {"n": 1.08}                            # рассказчика чуть ускоряем (atempo в audio.py)
CUTS = """
split@0:0-.55 ears@1:0-.15 open@2:0-.35 hug@4:0-.3 sill@5:0-.17 dsad@6:0-.3 hsad@7:0-.25
tuner@8:0-.4 falsh@9:0-.1 wave@10:0-.25 wave2@11:0-.18 both@12:0-.35 where@13:0-.25 ded1@14:0-.35 host1@15:0-.45
wait@16:0-.4 flat@17:0-.18 clean@18:0-.25 never@19:0-.18
turnw@20:0-.4 wall7@21:0-.28 gift@22:0-.5 hold@24:0-.4 tags@25:0-.2 strike@26:0-.4 sing@27:0-.3 sing2@27:e+.8 hook8@28:0-.25 name@29:0-.25
behind@30:0-.45 k1@31:0-.1 k2@32:0-.1 k3@33:0-.1 k4@34:0-.1 da@35:0-.3 shift@36:0-.25 la@37:0-.1 re@38:0-.1 aa@39:0-.1 dd@40:0-.1 ad@41:0-.05
notin@42:0-.35 run@43:0-.17 who@44:0-.4
sit@45:0-.35 toc@45:e+.05 toc2@46:0-.1 flinch@46:e+.92 askp@48:0-.4 praise@49:0-.4 always@50:0-.12 beat@50:e+.12
turnb@51:0-.35 smile@53:0-.35 turn2@54:0-.3 lips@55:0-.2 drop@56:0-.4 deaf@57:0-.12 reads@58:0-.17
ears10@59:0-.4 boy@59:4-.1 lizam@60:0-.4 lizak@61:0-.2 lizau@62:0-.2
why@63:0-.4 sluh@64:0-.5 sluh2@65:0-.2 shout@66:0-.45 shutd@67:0-.25 lock@67:5-.05 yours@68:0-1.0 hook9@68:e+.5 title@68:e+2.1
"""                                             # план @ реплика:слово (e — конец реплики) +сдвиг
KEY = {"y": "8:1 13:0 18:2 21:0 21:1 24:4 27:2 31:0 32:0 33:0 34:0 35:4 37:0 38:0 39:0 40:0 45:6 48:0 49:0 50:2 61:3 62:0 64:0", "r": "0:3 6:2 7:1 9:0 10:2 11:0 14:2 15:0 19:2 25:3 28:4 29:4 36:6 41:0 42:3 43:2 44:5 46:1 47:1 52:1 55:1 57:1 59:5 65:2 66:0 67:5 68:0"}
COL = {tuple(map(int, q.split(":"))): k for k, s in KEY.items() for q in s.split()}; FILE = {"n": "arkady", "t": "arkady", "h": "host", "d": "ded"}
rows = [r.split(" ", 1) for r in open("voice/words.txt").read().splitlines() if r]; t, lines = 0., []
for i, (who, s) in enumerate(rows):
    z = SPEED.get(who, 1); ws = [(w, float(a) / z, float(b) / z) for w, a, b in (q.rsplit(" ", 2) for q in s.split(";"))]; a, b = max(0, ws[0][1] - .03), ws[-1][2] + .07; t += GAP.get(i, .35)
    lines.append({"who": who, "src": [FILE[who], round(a, 3), round(b, 3)], "start": round(t, 3), "end": round(t + b - a, 3), "words": [{"w": w, "t": round(t + p - a, 3), "e": round(t + q - a, 3), "c": COL.get((i, j), "")} for j, (w, p, q) in enumerate(ws)]}); t += b - a
total, shots = round(t + TAIL, 2), []
for c in CUTS.split():
    name, at = c.split("@"); k = max(at.find("+"), at.find("-")); i, j = at[:k].split(":"); l = lines[int(i)]
    shots.append({"id": name, "start": round(max(0, (l["end"] if j == "e" else l["words"][int(j)]["t"]) + float(at[k:])), 3)})
S = {s["id"]: s["start"] for s in shots}; at0, end = lambda i: lines[i]["start"], lambda i: lines[i]["end"]
# --- ноты в кадре: [время, midi, сила, кто]. Ре ля ре ля: «да, да» или «ад, ад», смотря с какой ноты слушать
RE, LA = 62, 69; notes = [[at0(i) + .03, m, 8, "l"] for i, m in zip((31, 32, 33, 34), (RE, LA, RE, LA))]
notes += [[S["da"] + .12 + i * .16, m, 5, "s"] for i, m in enumerate((RE, LA, RE, LA))] + [[at0(i) + .03, m, 8, "s"] for i, m in zip((37, 38, 39, 40), (LA, RE, LA, RE))]
TOC = [(S["toc"] + .1, 69), (S["toc"] + .24, 67), (S["toc"] + .38, 69)] + [(end(46) + .08 + i * .12, m) for i, m in enumerate((67, 65, 64, 62, 61))]     # токката ре минор…
notes += [[q, m, 13, "t"] for q, m in TOC] + [[end(46) + .08 + 5 * .12 + .06, 63, 13, "t"]]                                                             # …и ми-бемоль вместо ре
notes += [[S["lizak"] + .1 + i * .21, m, 5, "l"] for i, m in enumerate((76, 75, 76, 75, 76, 71, 74, 72, 69))]                                         # «К Элизе» без единой ошибки
notes += [[S["title"] + .9 + i * .5, m, 8 if i < 2 else 5, "s"] for i, m in enumerate((LA, RE, LA, RE))]
notes = sorted([round(q, 3), m, v, who] for q, m, v, who in notes)
assert all(a["start"] < b["start"] for a, b in zip(shots, shots[1:])), [(a, b) for a, b in zip(shots, shots[1:]) if a["start"] >= b["start"]]
assert all(i < len(lines) and j < len(lines[i]["words"]) for i, j in COL), [q for q in COL if q[1] >= len(lines[q[0]]["words"])]
data = {"total": total, "shots": shots, "lines": lines, "notes": notes}; os.makedirs("out", exist_ok=True)
json.dump(data, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(data, ensure_ascii=False))
print("длина", total, "планов", len(shots), *(f'{a["id"]}:{a["start"]:.2f}({b["start"] - a["start"]:.1f})' for a, b in zip(shots, shots[1:] + [{"start": total}])))
