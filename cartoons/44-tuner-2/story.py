"""Монтаж: время слов из voice/words.txt + паузы + ноты + склейки -> out/timing.js(on)."""
import json, os
GAP = {0: 0.5, 1: 0.22, 2: 0.39, 3: 0.49, 4: 0.39, 5: 1.25, 6: 0.42, 7: 0.17, 8: 0.21, 9: 0.35, 10: 0.21, 11: 0.49, 12: 0.24, 13: 0.52, 14: 0.39, 15: 0.39, 16: 0.28, 17: 0.28, 18: 0.39, 19: 0.39, 20: 0.52, 21: 1.7, 22: 0.42, 23: 0.35, 24: 0.56, 25: 0.49, 26: 0.42, 27: 0.8, 28: 0.39, 29: 0.77, 30: 0.24, 31: 0.35, 32: 0.35, 33: 0.29, 34: 0.29, 35: 0.29, 36: 0.52, 37: 0.35, 38: 0.29, 39: 0.29, 40: 0.29, 41: 0.56, 42: 0.52, 43: 0.63, 44: 0.32, 45: 1.45, 46: 0.32, 47: 0.59, 48: 0.14, 49: 0.49, 50: 0.66, 51: 0.32, 52: 0.59, 53: 0.28, 54: 0.52, 55: 0.42, 56: 0.39, 57: 0.49, 58: 5.35, 59: 0.35, 60: 0.52, 61: 0.7, 62: 0.39, 63: 0.35, 64: 0.63, 65: 0.32, 66: 0.52, 67: 0.91, 68: 0.6}
TAIL = 5.4
SPEED = {"n": 1.08}                            # рассказчика чуть ускоряем (atempo в audio.py)
CUTS = """
blind0@0:0-.55 pay@1:0-.15 face0@2:0-.25 nota@3:0-.45 door@4:0-.12
down@5:0-.75 hatch@6:0-.3 stairs@7:0-.12 steel@8:0-.14 nokey@9:0-.2 keys@10:0-.12
opens@11:0-.35 four@12:0-.12 tries@13:0-.35 left@14:0-.25 who@15:0-.25 before@16:0-.15 fork@17:0-.15 cold@18:0-.2 clock@19:0-.25
knock@20:0-.3 bang@20:e+.2 whot@21:0-.25 old@22:0-.25 taken@23:0-.2 lie@24:0-.35 tie@25:0-.3 blind1@26:0-.25 stop@27:0-.35 told@28:0-.25
dark@29:0-.5 drip@30:0-.15 strings@31:0-.2 s1@32:0-.2 s2@33:0-.14 s3@34:0-.14 s4@35:0-.14
stave@36:0-.35 b1@37:0-.12 b2@38:0-.1 b3@39:0-.1 b4@40:0-.1 bah@41:0-.06 sign@42:0-.3
more@43:0-.4 tap@44:0-.2 quiet@45:0-.3 fist@46:0-.2 pipes@47:0-.4 money@49:0-.3
you@50:0-.4 play@51:0-.2 if1@52:0-.35 if2@53:0-.17 ans@54:0-.35 d1@55:0-.2 d2@56:0-.15 da@57:0-.2
p1@57:e+.5 p2@57:e+1.1 p3@57:e+1.7 hold@57:e+2.35 p4@57:e+3.45 clunk@57:e+4.15
three@58:0-.35 boy@59:0-.2 ten@60:0-.3 all@61:0-.45 ask@62:0-.2 ded@63:0-.2 save@64:0-.4 warn@65:0-.17 ajar@66:0-.35
arkasha@67:0-.55 wait@68:0-.3 title@68:e+.9
"""                                             # план @ реплика:слово (e — конец реплики) +сдвиг
KEY = {"y": "3:2 7:2 10:1 10:3 12:0 12:1 32:0 33:0 34:0 35:0 41:0 42:1 55:0 56:0 62:3 62:4 64:4", "r": "0:5 4:1 8:4 14:1 16:0 19:1 19:4 20:4 27:0 28:1 28:5 44:4 46:1 53:5 57:0 58:0 58:1 60:2 63:3 65:1 66:3"}
COL = {tuple(map(int, q.split(":"))): k for k, s in KEY.items() for q in s.split()}; FILE = {"n": "arkady", "t": "arkady", "h": "host", "d": "ded"}
rows = [r.split(" ", 1) for r in open("voice/words.txt").read().splitlines() if r]; t, lines = 0., []
for i, (who, s) in enumerate(rows):
    z = SPEED.get(who, 1); ws = [(w, float(a) / z, float(b) / z) for w, a, b in (q.rsplit(" ", 2) for q in s.split(";"))]; a, b = max(0, ws[0][1] - .03), ws[-1][2] + .07; t += GAP.get(i, .35)
    lines.append({"who": who, "src": [FILE[who], round(a, 3), round(b, 3)], "start": round(t, 3), "end": round(t + b - a, 3), "words": [{"w": w, "t": round(t + p - a, 3), "e": round(t + q - a, 3), "c": COL.get((i, j), "")} for j, (w, p, q) in enumerate(ws)]}); t += b - a
total, shots = round(t + TAIL, 2), []
for c in CUTS.split():
    name, at = c.split("@"); k = max(at.find("+"), at.find("-")); i, j = at[:k].split(":"); l = lines[int(i)]
    shots.append({"id": name, "start": round(max(0, (l["end"] if j == "e" else l["words"][int(j)]["t"]) + float(at[k:])), 3)})
S = {s["id"]: s["start"] for s in shots}
# --- ноты в кадре: [время, midi, сила, кто]. БАХ: си♭ ля до си (B-A-C-H); ответ из-за двери: ре ля (D-A, «да»)
BACH, BEDA, notes = [70, 69, 72, 71], [70, 76, 74, 69], []
put = lambda ids, seq, v, who, d=.04: notes.extend([round(S[k] + d, 3), m, v, who] for k, m in zip(ids, seq))
put(("s1", "s2", "s3", "s4"), BACH, 8, "s"); put(("b1", "b2", "b3", "b4"), BACH, 5, "s"); put(("d1", "d2"), (62, 69), 8, "s"); put(("p1", "p2", "p3", "p4"), BACH, 13, "t", .22)
notes.extend([round(S["blind0"] + .05 + i * .62, 3), m, 5, "s"] for i, m in enumerate((57, 58, 57)))                  # в темноте подтягивают струны
notes.extend([round(S["sign"] + .5 + i * .55, 3), m + 12, 5, "s"] for i, m in enumerate(BACH))
notes.extend([round(S["ask"] + 1.42 + i * .15, 3), m, 5, "l"] for i, m in enumerate(BEDA)); notes.extend([round(S["ded"] + .42 + i * .24, 3), m, 5, "l"] for i, m in enumerate((74, 76, 74)))
notes.sort()
assert all(a["start"] < b["start"] for a, b in zip(shots, shots[1:])), [(a, b) for a, b in zip(shots, shots[1:]) if a["start"] >= b["start"]]
assert all(i < len(lines) and j < len(lines[i]["words"]) for i, j in COL), [q for q in COL if q[1] >= len(lines[q[0]]["words"])]
data = {"total": total, "shots": shots, "lines": lines, "notes": notes}; os.makedirs("out", exist_ok=True)
json.dump(data, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(data, ensure_ascii=False))
print("длина", total, "планов", len(shots), *(f'{a["id"]}:{a["start"]:.2f}({b["start"] - a["start"]:.1f})' for a, b in zip(shots, shots[1:] + [{"start": total}])))
