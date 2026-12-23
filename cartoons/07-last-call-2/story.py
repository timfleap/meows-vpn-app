"""Сценарий второй части: план | кто | файл | сколько слов | пауза до | пауза после. -> out/timing.js(on)
Голоса Генри и «оно» берутся из первой части (../06-last-call/voice)."""
import json, os
OLD = "../06-last-call/voice/"
W = json.load(open("voice/words.json")); O = json.load(open(OLD + "words.json")); W["henry"], W["it"] = O["henry"][:4], O["it"][4:6]; W["child"] = W["rec"] = O["henry"][:4]
PLAN = """
tape|h|rec|4|1.2|1.5
wake|n|narrator|9|1.4|1.3
ward|n|narrator|8|.5|1.3
found|r|sleuth|7|.5|.7
alive|l|linda|2|.4|.6
hour|r|sleuth|12|.3|1.2
no|l|linda|7|.2|.7
play|r|sleuth|5|.3|.5
play|h|henry|4|.5|.4
play|d|child|4|.7|1.0
truth|n|narrator|7|.5|1.2
why|l|linda|3|.3|.6
because|r|sleuth|4|.5|1.3
ring|p|sleuth|14|2.0|.9
who|l|linda|6|.7|1.0
hat|d|it|2|3.0|2.9
empty|n|narrator|9|1.0|.8
any|n|narrator|9|.3|.7
you|n|narrator|10|.4|1.6
card||||7.0|0
""".strip()
MARK = {"потом...": "", "глаза.": "r", "подвале": "r", "мёртв.": "r", "час": "y", "мёртвые.": "r", "голосом.": "r", "трубку.": "r", "палате?": "r", "любым": "r", "чьим": "r", "Громов.": "y", "Двенадцать": "y"}
NAME = {"play": {"r": "СЛЕДОВАТЕЛЬ", "h": "ЗАПИСЬ", "d": "ЗАПИСЬ БЕЗ ПОМЕХ"}, "ring": {"p": "ТЕЛЕФОН"}, "tape": {"h": "ЗАПИСЬ ЗВОНКА"}, "hat": {"d": "???"}}
pos = {k: 0 for k in W}; t, shots, lines = 0., [], []
for row in PLAN.split("\n"):
    shot, who, k, n, before, after = row.split("|")
    if not shots or shots[-1]["id"] != shot: shots.append({"id": shot, "start": round(t, 3)})
    t += float(before)
    if n:
        n = int(n); ws = W[k][pos[k]:pos[k] + n]; pos[k] += n; a, b = ws[0][1], ws[-1][2]; nxt = W[k][pos[k]][1] if pos[k] < len(W[k]) else b + .4; b = min(b + .06, nxt - .01); a -= min(.04, a)
        lines.append({"shot": shot, "who": "r" if who == "p" else who, "fx": k if k == "child" else who, "name": NAME.get(shot, {}).get(who), "src": [k, round(a, 3), round(b, 3)], "start": round(t, 3), "end": round(t + b - a, 3), "words": [{"w": w, "t": round(t + s - a, 3), "c": MARK.get(w, "")} for w, s, _ in ws]}); t += b - a
        if lines[-1]["name"] is None: del lines[-1]["name"]
    t += float(after)
assert all(pos[k] == len(W[k]) for k in W), {k: (pos[k], len(W[k])) for k in W}
os.makedirs("out", exist_ok=True); data = {"total": round(t, 2), "shots": shots, "lines": lines}
json.dump(data, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(data, ensure_ascii=False))
print("длина", data["total"]); [print(f'{l["start"]:6.2f}-{l["end"]:6.2f} {l["shot"]:8}{l["fx"]} ' + " ".join(w["w"] for w in l["words"])) for l in lines]
