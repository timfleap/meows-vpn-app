"""Монтаж серии N: время слов из ep/N.txt + паузы и склейки из ep/epN.py -> out/N/timing.js(on). Запуск: python3 story.py 2"""
import importlib, json, os, sys
sys.path.insert(0, "ep")
FILE = {"k": "leyla{}", "l": "leyla{}", "e": "emir", "n": "nermin", "a": "ayshe", "s": "selin"}
def build(n):
    C = importlib.import_module(f"ep{n}"); COL = {tuple(map(int, q.split(":"))): k for k, s in C.KEY.items() for q in s.split()}
    rows = [r.split(" ", 1) for r in open(f"ep/{n}.txt").read().splitlines() if r]; t, lines = 0., []; assert len(C.GAP) == len(rows), (len(C.GAP), len(rows))
    for i, (who, s) in enumerate(rows):
        z = C.SPEED.get(who, 1); ws = [(w, float(a) / z, float(b) / z) for w, a, b in (q.rsplit(" ", 2) for q in s.split(";"))]; a, b = max(0, ws[0][1] - .03), ws[-1][2] + .05; t += C.GAP[i]; cut = []
        for j, (w, p, q) in enumerate(ws): cut.append({"w": w, "t": round(t + p - a, 3), "e": round(t + q - a, 3), "c": COL.get((i, j), "")})
        lines.append({"who": who, "src": [FILE[who].format(n), round(a, 3), round(b, 3)], "start": round(t, 3), "end": round(t + b - a, 3), "words": cut}); t += b - a
    total, shots = round(t + C.TAIL, 2), []
    for c in C.CUTS.split():
        name, at = c.split("@"); k = max(at.find("+"), at.find("-")); k = len(at) if k < 0 else k; i, j = at[:k].split(":"); l = lines[int(i)]
        shots.append({"id": name, "start": round(max(0, (l["end"] if j == "e" else l["words"][int(j)]["t"]) + float(at[k:] or -.08)), 3)})
    shots[0]["start"] = 0; assert all(a["start"] < b["start"] for a, b in zip(shots, shots[1:])), [(a, b) for a, b in zip(shots, shots[1:]) if a["start"] >= b["start"]]
    assert len({s["id"] for s in shots}) == len(shots), "имена планов повторяются"; bad = [q for q in COL if q[1] >= len(lines[q[0]]["words"])]; assert not bad, bad
    data = {"n": n, "speed": C.SPEED, "total": total, "shots": shots, "lines": lines}; os.makedirs(f"out/{n}", exist_ok=True)
    json.dump(data, open(f"out/{n}/timing.json", "w"), ensure_ascii=False); open(f"out/{n}/timing.js", "w").write("export default " + json.dumps(data, ensure_ascii=False)); return data
if __name__ == "__main__":
    for n in sys.argv[1:]:
        d = build(int(n)); print("серия", n, "длина", d["total"], "планов", len(d["shots"]), *(f'{a["id"]}:{a["start"]:.2f}({b["start"] - a["start"]:.1f})' for a, b in zip(d["shots"], d["shots"][1:] + [{"start": d["total"]}])))
