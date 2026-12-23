"""Сценарий третьей части: план | обработка | файл | сколько слов | пауза до | пауза после. -> out/timing.js(on)
Приветствие Линды в конце берётся из первой части (../06-last-call/voice)."""
import json, os
OLD = "../06-last-call/voice/"
W = json.load(open("voice/words.json")); W["old"] = json.load(open(OLD + "words.json"))["linda"][:6]
PLAN = """
rule|n|narrator|13|.9|.7
run|n|narrator|4|.8|.4
mom|n|narrator|6|.3|1.5
mom|mom|linda|6|1.1|1.5
doubt|l|linda|6|.4|.5
real|r|sleuth|6|.5|1.1
plan|r|sleuth|17|.4|.5
hush|r|sleuth|5|.3|1.1
church|n|narrator|8|.8|.5
chair|n|narrator|3|.4|1.2
dial||||4.1|0
henry|h|henry|8|1.7|1.5
girl|child|linda|6|1.7|2.0
twin|twin|linda|7|1.5|1.6
eleven|n|narrator|4|.8|4.4
light|r|sleuth|6|.5|.4
over|l|linda|3|.6|.6
clock||||2.3|0
now|it|henry|2|1.0|2.6
mute||||3.3|0
work|n|narrator|8|.7|.7
greet|fake|old|6|.6|1.7
list|n|narrator|7|.5|3.0
end||||4.4|0
""".strip()
WHO = {"mom": "l", "child": "h", "twin": "d", "it": "d", "fake": "l"}   # цвет субтитра
MARK = {("rule", "слово..."): "r", ("rule", "голос."): "r", ("rule", "Двенадцать"): "y", ("mom", "голосом"): "r", ("plan", "звонке."): "r", ("plan", "молчите"): "r", ("plan", "двенадцать"): "y", ("plan", "минут."): "y", ("real", "отражение?"): "y", ("chair", "стул."): "r", ("eleven", "молчит."): "y", ("list", "голос."): "r", ("work", "ночную"): "r", ("work", "смену."): "r"}
NAME = {"mom": "ГОЛОС ЛИНДЫ", "doubt": "ЛИНДА", "real": "ГРОМОВ", "plan": "ГРОМОВ", "hush": "ГРОМОВ", "henry": "ГОЛОС ГЕНРИ", "girl": "ГОЛОС РЕБЁНКА", "twin": "ГОЛОС ЛИНДЫ", "light": "ГРОМОВ", "over": "ЛИНДА", "now": "???", "greet": "ОПЕРАТОР 911"}
pos = {k: 0 for k in W}; t, shots, lines = 0., [], []
for row in PLAN.split("\n"):
    shot, fx, k, n, before, after = row.split("|")
    if not shots or shots[-1]["id"] != shot: shots.append({"id": shot, "start": round(t, 3)})
    t += float(before)
    if n:
        n = int(n); ws = W[k][pos[k]:pos[k] + n]; pos[k] += n; a, b = ws[0][1], ws[-1][2]; nxt = W[k][pos[k]][1] if pos[k] < len(W[k]) else b + .4; b = min(b + .06, nxt - .01); a -= min(.04, a)
        ln = {"shot": shot, "who": WHO.get(fx, fx), "fx": fx, "src": [k, round(a, 3), round(b, 3)], "start": round(t, 3), "end": round(t + b - a, 3), "words": [{"w": w, "t": round(t + s - a, 3), "c": MARK.get((shot, w), "")} for w, s, _ in ws]}
        if fx != "n": ln["name"] = NAME[shot]
        lines.append(ln); t += b - a
    t += float(after)
assert all(pos[k] == len(W[k]) for k in W), {k: (pos[k], len(W[k])) for k in W}
os.makedirs("out", exist_ok=True); data = {"total": round(t, 2), "shots": shots, "lines": lines}
json.dump(data, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(data, ensure_ascii=False))
print("длина", data["total"]); [print(f'{l["start"]:6.2f}-{l["end"]:6.2f} {l["shot"]:7}{l["fx"]:6}' + " ".join(w["w"] for w in l["words"])) for l in lines]
