"""«В предыдущей серии»: какие реплики, ноты и планы когда звучат -> out/timing.js. Голоса и время слов берём у готовых серий."""
import json, os
EP = {1: "41-tuner", 2: "44-tuner-2"}; D = {k: json.load(open(f"../{d}/out/timing.json"))["lines"] for k, d in EP.items()}
# реплики: номер в серии @ когда начинается; ноты: время, высота, сила (5/8/13), кто; планы: id @ начало
R = {
    1: dict(total=13.6, lines=((0, .42), (40, 4.72), (48, 6.5), (53, 8.16), (60, 9.95), (72, 11.5)),
            notes=((.3, 76, 8, "l"), (.72, 75, 8, "l"), (1.14, 76, 8, "l"), (1.56, 75, 8, "l"), (1.98, 76, 8, "l"), (2.95, 70, 13, "l"), (3.4, 76, 13, "l"), (3.85, 74, 13, "l"), (4.3, 69, 13, "l"),
                   (5.55, 67, 13, "t"), (5.87, 62, 13, "t"), (6.19, 64, 13, "t"), (7.2, 74, 8, "l"), (7.52, 76, 8, "l"), (7.84, 74, 8, "l")),
            shots="keys@0 look@1.98 b@2.95 e@3.4 d@3.85 a@4.3 gde@5.55 ark@6.19 ded@7.2 eye@8.8 sign@9.85 need@11.35 out@12.95", knocks=(8.9, 9.2, 9.5), chords=((2.95, "dim"), (4.3, "am"), (5.55, "low"), (9.9, "dm"), (11.45, "end"))),
    2: dict(total=15.2, lines=((0, .4), (4, 2.95), (41, 5.78), (44, 6.75), (60, 9.45), (65, 11.25), (67, 12.95)),
            notes=((.3, 57, 8, "s"), (.72, 64, 8, "s"), (1.14, 69, 8, "s"), (1.56, 72, 8, "s"), (1.98, 76, 8, "s"), (3.95, 70, 13, "s"), (4.37, 69, 13, "s"), (4.79, 72, 13, "s"), (5.21, 71, 13, "s"), (11.1, 74, 8, "l"), (11.42, 76, 8, "l"), (11.74, 74, 8, "l")),
            shots="band@0 door@2.75 n1@3.95 n2@4.37 n3@4.79 n4@5.21 bah@5.7 wall@6.6 fist@8.4 boy@9.3 warn@11.1 old@12.7 out@14.5", knocks=(8.5, 8.8, 9.1), chords=((2.8, "low"), (5.74, "dm"), (6.7, "am"), (9.4, "f"), (11.1, "dim"), (12.75, "end"))),
}
out = {}
for n, r in R.items():
    L = []
    for i, q in r["lines"]:
        l = D[n][i]; k = q - l["start"]; L.append({"ep": n, "who": l["who"], "src": l["src"], "start": round(q, 3), "end": round(l["end"] + k, 3), "words": [{**w, "t": round(w["t"] + k, 3), "e": round(w["e"] + k, 3)} for w in l["words"]]})
    assert all(a["end"] < b["start"] for a, b in zip(L, L[1:])), [(a["end"], b["start"]) for a, b in zip(L, L[1:])]; assert L[-1]["end"] < r["total"] - .4, L[-1]["end"]
    S = [{"id": a, "start": float(b)} for a, b in (q.split("@") for q in r["shots"].split())]; out[n] = {"total": r["total"], "shots": S, "lines": L, "notes": [list(q) for q in r["notes"]], "knocks": r["knocks"], "chords": r["chords"]}
    print(n, r["total"], "с;", *(f'{l["start"]:.2f}–{l["end"]:.2f} {" ".join(w["w"] for w in l["words"])} |' for l in L))
os.makedirs("out", exist_ok=True); json.dump(out, open("out/timing.json", "w"), ensure_ascii=False); open("out/timing.js", "w").write("export default " + json.dumps(out, ensure_ascii=False))
