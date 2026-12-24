"""Серия 1 «Трое»: план | кто | сколько слов | пауза до | пауза после -> out/timing.js(on).
Озвучка — voice/*.mp3, метки слов — voice/words.json: [слово, начало, конец, где голос затих]. TEMPO: Миша говорит чуть медленнее, чем записан."""
import json, os
W = json.load(open("voice/words.json")); TEMPO = {"misha": .94}
for k, q in TEMPO.items(): W[k] = [[w, *(x / q for x in ts)] for w, *ts in W[k]]
PLAN = """
spoons|n|10|.25|.12
faces|sergey|5|.55|.35
laugh|lena|6|.55|.3
stool|sergey|2|.8|.5
kos1|kostya|5|.15|.25
plates|||3.3|0
porridge|lena|2|.45|.2
anya1|anya|3|.15|.2
kos2|kostya|4|.1|.25
fifth|lena|3|.8|.4
stare|misha|3|1.2|.6
react|||1.2|0
cot|sergey|3|.65|.2
lena2|lena|4|.2|.05
things|lena|5|.0|.45
rec|sergey|5|.7|.1
anya2|anya|8|.2|.3
serg2|sergey|5|.2|.25
anya3|anya|4|.4|.4
car|kostya|6|.75|.15
tree|sergey|3|.3|.15
tree|kostya|2|.1|.4
squat|sergey|3|.45|.15
squat|misha|1|.5|.3
serg3|sergey|4|.3|.25
finger|||1.5|0
misha2|misha|1|.2|.5
misha2|misha|2|0|.8
towel|sergey|5|.6|.2
lena3|lena|5|.2|.3
serg4|sergey|2|.4|.35
towel2|||1.4|0
lena4|lena|3|.4|.5
bunk|sergey|4|.6|.3
cotn|misha|2|.6|.7
switch|misha|3|1.8|.6
bed|||1.6|0
thumb|lena|4|2.1|.2
bed2|sergey|5|.4|.3
bed2|lena|5|.2|.55
clock|||1.5|0
hall|w|3|1.6|.5
door|misha|5|2.0|.55
serg5|||1.6|0
feet|||2.5|0
end|||2.0|0
""".strip()
SRC = {"n": "sergey", "w": "sergey"}; PRE = {("laugh", 0): .52}   # смех Лены до первого слова
RED = {("spoons", "трое."), ("faces", "чей"), ("laugh", "Миша."), ("stool", "Миша?"), ("stare", "пап."), ("cot", "кроватка?"), ("anya2", "роддома"), ("serg2", "всегда"), ("car", "сегодня"), ("tree", "Вчера"), ("misha2", "ты?"), ("lena3", "Трое."), ("serg4", "вчера?"), ("cotn", "мне?"), ("bed2", "родился?"), ("door", "считаешь?")}
pos = {k: 0 for k in W}; t, shots, lines = 0., [], []
for row in PLAN.split("\n"):
    shot, who, n, before, after = row.split("|")
    if not shots or shots[-1]["id"] != shot: shots.append({"id": shot, "start": round(t, 3)})
    t += float(before)
    if n:
        k = SRC.get(who, who); n = int(n); ws = W[k][pos[k]:pos[k] + n]; pos[k] += n; a, b = ws[0][1], ws[-1][2]; nxt = W[k][pos[k]][1] if pos[k] < len(W[k]) else b + .4; b = min(b + .05, nxt - .01); a = max(0, a - .04); pre = PRE.get((shot, 0), 0) if not any(l["shot"] == shot for l in lines) else 0
        lines.append({"shot": shot, "who": who, "src": [k, round(max(0, a - pre), 3), round(b, 3)], "pre": round(min(pre, a), 3), "start": round(t, 3), "end": round(t + b - a, 3), "words": [{"w": w, "t": round(t + s - a, 3), "e": round(t + r - a, 3), "c": "r" if (shot, w) in RED else ""} for w, s, e, r in ws]}); t += b - a
    t += float(after)
assert all(pos[k] == len(W[k]) for k in W), {k: (pos[k], len(W[k])) for k in W}
os.makedirs("out", exist_ok=True); data = {"total": round(t, 2), "tempo": TEMPO, "shots": shots, "lines": lines}
json.dump(data, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(data, ensure_ascii=False))
ts = lambda x: f"{int(x // 3600):02d}:{int(x // 60) % 60:02d}:{int(x) % 60:02d},{int(round(x % 1 * 1000)) % 1000:03d}"
open("subtitles.srt", "w").write("\n".join(f'{i}\n{ts(l["start"])} --> {ts(l["end"] + .25)}\n{" ".join(w["w"] for w in l["words"])}\n' for i, l in enumerate(lines, 1)))
if __name__ == "__main__": print("длина", data["total"], "планов", len(shots), "средний", round(t / len(shots), 2)); [print(f'{s["start"]:6.2f} {s["id"]:9}' + " / ".join(" ".join(w["w"] for w in l["words"]) for l in lines if l["shot"] == s["id"])) for s in shots]
