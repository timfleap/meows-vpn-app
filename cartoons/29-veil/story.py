"""Реплики и планы. Время слов пришло вместе с озвучкой (voice/words.txt), здесь только паузы, темп и склейки."""
import json, os
K = 1.1; START = [.12, 3.95, 6.75, 8.85, 10.75]; TOTAL = 15.
KEY = {"заплатили": "y", "ночь": "y", "женой": "r", "фату": "r", "портрет": "y", "я": "r", "чёрной": "r", "лентой": "r"}
raw = [l.rstrip("\n").split("|") for l in open("voice/words.txt")]; lines = []
for i, q in enumerate(START):
    ws = [(w, float(a), float(b)) for n, w, a, b in raw if int(n) == i]; a0 = ws[0][1]
    words = [{"w": w, "t": round(q + (a - a0) / K, 3), "e": round(q + (b - a0) / K, 3)} for w, a, b in ws]
    for k, w in enumerate(words):
        s = w["w"].strip(".,:…").lower()
        if s in KEY and not (s == "я" and i == 0): w["c"] = KEY[s]
    lines.append({"who": "k", "start": q, "end": words[-1]["e"], "src": [a0, ws[-1][2]], "words": words})
at = lambda l, w: lines[l]["words"][w]["t"]
shots = [("money", 0), ("ride", at(0, 2) - .05), ("pair", at(0, 7) - .08), ("rule", 3.8), ("drop", at(1, 3) - .06), ("house", 6.6), ("hall", at(2, 4) - .1), ("face", at(3, 1) - .06), ("her", at(3, 3) - .04), ("ribbon", at(4, 0) - .1), ("behind", lines[4]["end"] + .12), ("title", 12.75)]
D = {"total": TOTAL, "lines": lines, "shots": [{"id": i, "start": round(s, 3)} for i, s in shots]}
os.makedirs("out/probe", exist_ok=True); json.dump(D, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(D, ensure_ascii=False))
for s, e in zip(D["shots"], D["shots"][1:] + [{"start": TOTAL}]): print(f'{s["id"]:8}{s["start"]:6.2f}{e["start"] - s["start"]:6.2f}')
for l in lines: print(l["start"], round(l["end"], 2), " ".join(w["w"] for w in l["words"]))
