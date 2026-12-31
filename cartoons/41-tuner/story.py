"""Монтаж: время слов из voice/words.txt + паузы + ноты + склейки -> out/timing.js(on)."""
import json, os
GAP = {0: .95, 1: .3, 2: 1.75, 3: .35, 4: .5, 5: .25, 6: .95, 7: .25, 8: .25, 9: .4, 10: .35, 11: .4, 12: .95, 13: .3, 14: .2, 15: .5, 16: .3, 17: .3, 18: .2, 19: .6, 20: .3, 21: .3, 22: .5, 23: .25, 24: .8, 25: .45, 26: .7, 27: .35, 28: .35, 29: .25, 30: .65, 31: 2.1, 32: .6, 33: .6, 34: .6, 35: .85, 36: .45, 37: .4, 38: .4, 39: .4, 40: 1.0, 41: 1.05, 42: .35, 43: .6, 44: .2, 45: .65, 46: .5, 47: .5, 48: .8, 49: 1.05, 50: .7, 51: .4, 52: .4, 53: .75, 54: .7, 55: 1.6, 56: .95, 57: .35, 58: .55, 59: .4, 60: .85, 61: .4, 62: .95, 63: .7, 64: .3, 65: .9, 66: 1.35, 67: .45, 68: 3.1, 69: .5, 70: .7, 71: 1.15, 72: .65}
TAIL = 5.8
SPEED = {"n": 1.05}                            # рассказчика чуть ускоряем (atempo в audio.py)
CUTS = """
keys0@0:0-.95 liza0@0:3-.05 wide0@1:0-.15 bad@1:e+.2 host0@2:0-.12 ark0@3:0-.18 word0@4:0-.2 blank@5:0-.12
intro@6:0-.55 tune@7:0-.12 ear@8:0-.12 fridge@9:0-.2 kettle@10:0-.18 wife@11:0-.2
phone@12:0-.55 call@13:0-.12 road@15:0-.25 tree@16:0-.14 door@17:0-.14 back0@18:0-.1
liza1@19:0-.3 mute@20:0-.14 host1@21:0-.15 host2@22:0-.25 liza2@23:0-.1
check@24:0-.5 strings@25:0-.2 turn@26:0-.35 sly@27:0-.17 week@28:0-.18 ark1@29:0-.12
again@30:0-.35 play@30:e+.12 n1@31:0-.12 n2@32:0-.12 n3@33:0-.12 n4@34:0-.12
stave@35:0-.4 b1@36:0-.1 b2@37:0-.1 b3@38:0-.1 b4@39:0-.1 beda@40:0-.35 plea@40:e+.04
hush@41:0-.25 loom@42:0-.17 wink@43:0-.3 hover@44:0-.1
g1@45:0-.12 g2@46:0-.12 g3@47:0-.12 gde@48:0-.35 noeyes@49:0-.45
d1@50:0-.12 d2@51:0-.12 d3@52:0-.12 ded@53:0-.35 down@54:0-.3 floor@54:e+.12 eye@55:0-.2
lid@56:0-.45 inside@57:0-.17 sign@58:0-.25 y79@59:0-.17 past@60:0-.4 other@61:0-.17 now@61:4-.06
done@62:0-.55 almost@63:0-.3 leave@64:0-.13 lock@65:0-.8 no@65:0-.05
sit@66:0-.75 finger@67:0-.22 ask@67:e+.25 where@68:0-.35 maestro@69:0-.2 cons@70:0-.35
shut@71:0-.75 need@72:0-.3 lights@72:e+.55 title@72:e+2.7
"""                                             # план @ реплика:слово (e — конец реплики) +сдвиг
KEY = {"y": "0:6 4:4 5:1 7:2 8:2 8:3 9:4 10:3 16:0 19:1 25:2 31:0 32:0 33:0 34:0 35:5 36:0 37:0 38:0 39:0 43:3 45:0 46:0 47:0 48:0 50:0 51:0 52:0 53:0 57:1 58:3 59:0 59:1 67:3 69:2", "r": "3:2 11:3 11:4 21:1 26:1 27:0 40:0 42:3 54:3 55:3 61:4 65:1 71:2 72:3"}
COL = {tuple(map(int, q.split(":"))): k for k, s in KEY.items() for q in s.split()}; FILE = {"n": "arkady", "t": "arkady", "h": "host"}
rows = [r.split(" ", 1) for r in open("voice/words.txt").read().splitlines() if r]; t, lines = 0., []
for i, (who, s) in enumerate(rows):
    z = SPEED.get(who, 1); ws = [(w, float(a) / z, float(b) / z) for w, a, b in (q.rsplit(" ", 2) for q in s.split(";"))]; a, b = max(0, ws[0][1] - .03), ws[-1][2] + .07; t += GAP.get(i, .1)
    lines.append({"who": who, "src": [FILE[who], round(a, 3), round(b, 3)], "start": round(t, 3), "end": round(t + b - a, 3), "words": [{"w": w, "t": round(t + p - a, 3), "e": round(t + q - a, 3), "c": COL.get((i, j), "")} for j, (w, p, q) in enumerate(ws)]}); t += b - a
total, shots = round(t + TAIL, 2), []
for c in CUTS.split():
    name, at = c.split("@"); k = max(at.find("+"), at.find("-")); i, j = at[:k].split(":"); l = lines[int(i)]
    shots.append({"id": name, "start": round(max(0, (l["end"] if j == "e" else l["words"][int(j)]["t"]) + float(at[k:])), 3)})
S = {s["id"]: s["start"] for s in shots}
# --- ноты, которые звучат в кадре: [время, midi, сила, кто]. «К Элизе»: ми ре# ми ре# ми СИ♭ МИ РЕ ля вместо «си ре до ля»
E5, DS, BB, E4, D5, A4 = 76, 75, 70, 76, 74, 69; TUNE = [E5, DS, E5, DS, E5]; BEDA = [BB, E5, D5, A4]; notes = []
def phrase(q, seq, d=.2, v=8, who="l"): notes.extend([round(q + i * d, 3), m, v, who] for i, m in enumerate(seq))
phrase(.04, TUNE, .17); phrase(1.0, BEDA, .26, 5); phrase(S["bad"], BEDA, .3, 13); phrase(S["back0"] + .1, TUNE + BEDA, .19, 5); phrase(S["play"], TUNE, .2); phrase(S["play"] + 1.0, BEDA, .22, 13)
for k, m in zip(("n1", "n2", "n3", "n4"), BEDA): notes.append([S[k] + .04, m, 13, "l"])
for k, m in zip(("b1", "b2", "b3", "b4"), BEDA): notes.append([S[k] + .04, m, 5, "l"])
for k, m in zip(("g1", "g2", "g3"), (67, 62, 64)): notes.append([S[k] + .04, m, 13, "t"])
for k, m in zip(("d1", "d2", "d3"), (74, 76, 74)): notes.append([S[k] + .04, m, 8, "l"])
for i, m in enumerate((67, 62, 64)): notes.append([S["ask"] + .35 + i * .8, m, 13, "h"])
notes.sort()
assert all(a["start"] < b["start"] for a, b in zip(shots, shots[1:])), [(a, b) for a, b in zip(shots, shots[1:]) if a["start"] >= b["start"]]
assert all(i < len(lines) and j < len(lines[i]["words"]) for i, j in COL), [q for q in COL if q[1] >= len(lines[q[0]]["words"])]
data = {"total": total, "shots": shots, "lines": lines, "notes": notes}; os.makedirs("out", exist_ok=True)
json.dump(data, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(data, ensure_ascii=False))
print("длина", total, "планов", len(shots), *(f'{a["id"]}:{a["start"]:.2f}({b["start"] - a["start"]:.1f})' for a, b in zip(shots, shots[1:] + [{"start": total}])))
