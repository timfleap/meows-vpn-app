import json
from script import L
FIX = {"title": 2.4, "sneeze": 2.6, "panic": 5.2, "fin": 3.6}; t = 0; shots = []; lines = []
for sh, who, tx in L:
    if not shots or shots[-1]["id"] != sh: shots.append(dict(id=sh, start=round(t, 3), lines=[]))
    if who:
        ws = tx.split(); a = t + .1; st = a; w = []
        for q in ws: d = .09 + .06 * len(q); w.append(dict(w=q, t=round(a, 3), e=round(a + d - .03, 3))); a += d
        lines.append(dict(who=who, start=round(st, 3), end=round(a, 3), words=w)); shots[-1]["lines"].append([round(st, 3), round(a, 3)]); t = a + .2
    else: t += FIX[sh]
for i, s in enumerate(shots): s["end"] = shots[i + 1]["start"] if i + 1 < len(shots) else round(t, 3)
D = dict(total=round(t, 2), shots=shots, lines=lines); json.dump(D, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(D, ensure_ascii=False)); print(D["total"], len(shots))
