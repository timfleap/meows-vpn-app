"""Сценарий: план | кто | первые слова реплики | пауза до | пауза после. -> out/timing.js(on)
Слова и их время берутся из voice/words.json, сами реплики режет voice.py."""
import json, os
WHO = {"n": "narrator", "l": "linda", "h": "henry", "d": "it", "r": "radio"}
PLAN = """
city|n|9|1.0|.3
desk|n|6|.5|.9
pick|l|6|.5|.5
help|h|4|.5|.5
where|l|6|.1|.25
church|h|10|.2|.5
bed|h|9|.4|1.0
rite|h|11|.3|.6
walls|h|8|.4|1.3
straps|l|5|.2|.3
straps|h|5|.1|.9
tense|l|7|.1|.3
hide|h|7|.4|.5
ask|l|4|.1|.2
slot|h|7|.5|.7
turn|h|5|.8|1.3
ceil|h|6|.4|.9
eye|h|3|.5|1.9
eye|h|1|.0|.35
dead|l|3|1.3|1.3
smile|d|4|.2|.9
smile|d|2|.3|1.0
name|l|5|.2|.7
map|l|8|.5|1.3
lights|d|1|3.4|2.7
radio|r|9|.6|.8
after|n|10|.8|.7
after|n|2|.2|.8
line|n|7|.5|1.6
call||0|4.6|0
next||0|10.6|0
"""
MARK = {"мёртвые.": "r", "дышать.": "r", "чужими": "r", "голосами.": "r", "Распятые.": "r", "пустые.": "r", "нет.": "r", "потолке.": "r", "сюда.": "r", "завершён.": "r", "движется.": "y", "Обернись.": "r", "дышит!": "r"}
W = json.load(open("voice/words.json")); pos = {k: 0 for k in W}; t, shots, lines = 0., [], []
for row in PLAN.split():
    shot, who, n, before, after = row.split("|"); n = int(n); before, after = float(before), float(after)
    if not shots or shots[-1]["id"] != shot: shots.append({"id": shot, "start": round(t, 3)})
    t += before
    if n:
        k = WHO[who]; ws = W[k][pos[k]:pos[k] + n]; pos[k] += n; a, b = ws[0][1], ws[-1][2]; nxt = W[k][pos[k]][1] if pos[k] < len(W[k]) else b + .4; b = min(b + .06, nxt - .02)
        lines.append({"shot": shot, "who": who, "src": [k, round(a - .04, 3), round(b, 3)], "start": round(t, 3), "end": round(t + b - a, 3), "words": [{"w": "тело —" if w == "тело" and k == "henry" else w, "t": round(t + s - a, 3), "c": MARK.get(w, "") if not (w == "сюда." and k == "henry" and pos[k] < 25) else ""} for w, s, _ in ws]}); t += b - a
    t += after
assert all(pos[k] == len(W[k]) for k in W), pos
os.makedirs("out", exist_ok=True); data = {"total": round(t, 2), "shots": shots, "lines": lines}
json.dump(data, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(data, ensure_ascii=False))
print("длина", data["total"]); [print(f'{l["start"]:6.2f}-{l["end"]:6.2f} {l["shot"]:7}{l["who"]} ' + " ".join(w["w"] for w in l["words"])) for l in lines]
