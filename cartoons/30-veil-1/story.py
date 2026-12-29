"""Монтаж серии 1: время слов из voice/words.txt + паузы + склейки -> out/timing.js(on)."""
import json, os
GAP = {0: .1, 1: .35, 2: .3, 3: .4, 4: .45, 5: .75, 6: .3, 7: .3, 8: .6, 9: .35, 10: .3, 11: .35, 12: .8, 13: .35, 14: .45, 15: .35, 16: .4, 17: .25, 18: .35, 19: .3, 20: 1.15, 21: .2, 22: .35, 23: .7, 24: .35, 25: .55, 26: .4, 27: .95, 28: .35, 29: .4, 30: .7, 31: .45, 32: .7, 33: .8, 34: 1.9, 35: .3, 36: .9}  # пауза перед репликой
TAIL, SPEED = 5.4, {"k": 1.1, "l": 1.04, "n": 1.05}                                        # титр; темп (atempo в audio.py)
CUTS = """
money@0:0-.1 ride@0:2-.05 pair@0:7-.08 rule@1:0-.12 drop@1:3-.06 house@2:0-.14 hall@2:4-.1 face@3:0-.3 her@3:3-.04 ribbon@4:0-.12
behind@5:0-.6 turn@6:0-.1 hush@7:0-.1 cane@7:2-.1
dishes@8:0-.3 offer@9:0-.12 brother@9:4-.08 sign@10:0-.12 neck@11:0-.12 stone@11:7-.08
table@12:0-.62 lady@12:3-.1 orphan@14:0-.15 forks@15:0-.12
lift@16:0-.12 notday@17:0-.08 decide@18:0-.1 fingers@19:0-.12 tray@19:e+.1 ayshe@20:0-.12 blaze@20:2-.05 out@21:0-.08 real@22:0-.12 stares@22:3-.1
night@23:0-.45 touch@24:0-.12 smear@24:3-.1 plaque@25:0-.12 birth@25:2-.08 wide@26:0-.12 today@26:3-.12 strike@26:e+.12
deal@27:0-.12 page@27:3-.1 will@28:0-.14 empty@29:0-.12
slit@30:0-.45 cold@31:0-.1 eye@31:5-.08 promise@32:0-.4
run@33:0-.4 locked@33:2-.1 dying@33:e+.12 breath@34:0-.35 ask@35:0-.08 veilup@36:0-.62 title@36:e+.35
"""                                             # план @ реплика:слово (e — конец реплики) + сдвиг
KEY = {"y": "0:1 0:6 1:2 2:5 8:3 9:1 9:3 9:8 10:2 11:5 12:4 14:0 14:4 16:0 18:4 19:5 22:0 22:2 23:3 25:0 25:3 27:1 27:2 28:0 30:0 33:1 34:1 35:2", "r": "0:9 1:5 3:3 4:1 4:2 5:3 6:3 7:2 13:0 15:3 17:0 20:1 20:4 21:0 21:1 24:3 26:2 26:3 29:4 30:6 31:4 31:5 31:6 32:2 33:5 34:3 36:0 36:1"}
COL = {tuple(map(int, q.split(":"))): k for k, s in KEY.items() for q in s.split()}; FILE = {"k": "leyla", "l": "leyla", "e": "emir", "n": "nermin", "a": "ayshe"}
rows = [r.split(" ", 1) for r in open("voice/words.txt").read().splitlines() if r]; t, lines = 0., []
for i, (who, s) in enumerate(rows):
    z = SPEED.get(who, 1); ws = [(w, float(a) / z, float(b) / z) for w, a, b in (q.rsplit(" ", 2) for q in s.split(";"))]; a, b = max(0, ws[0][1] - .03), ws[-1][2] + .05; t += GAP[i]
    lines.append({"who": who, "src": [FILE[who], round(a, 3), round(b, 3)], "start": round(t, 3), "end": round(t + b - a, 3), "words": [{"w": w, "t": round(t + p - a, 3), "e": round(t + q - a, 3), "c": COL.get((i, j), "")} for j, (w, p, q) in enumerate(ws)]}); t += b - a
total, shots = round(t + TAIL, 2), []
for c in CUTS.split():
    name, at = c.split("@"); k = max(at.find("+"), at.find("-")); i, j = at[:k].split(":"); l = lines[int(i)]
    shots.append({"id": name, "start": round(max(0, (l["end"] if j == "e" else l["words"][int(j)]["t"]) + float(at[k:])), 3)})
assert all(a["start"] < b["start"] for a, b in zip(shots, shots[1:])), shots
bad = [q for q in COL if q[1] >= len(lines[q[0]]["words"])]; assert not bad, bad
data = {"speed": SPEED, "total": total, "shots": shots, "lines": lines}; os.makedirs("out", exist_ok=True)
json.dump(data, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(data, ensure_ascii=False))
if __name__ == "__main__": print("длина", total, "планов", len(shots), *(f'{a["id"]}:{a["start"]:.2f}({b["start"] - a["start"]:.1f})' for a, b in zip(shots, shots[1:] + [{"start": total}])))
