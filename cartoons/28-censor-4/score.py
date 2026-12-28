"""Музыка и напряжение (общие файлы серии 1). Финал: тёмная тема до ареста начальника, дальше светлее — без дрожи и ударов."""
from fx import *
DIR = "../22-censor-1/sound/"
def build(D, S, L, N):
    tt = np.arange(N) / SR; mus, fx, gate = np.zeros(N), np.zeros(N), np.zeros(N)   # gate: 1, пока кто-то говорит
    for l in L: gate = np.maximum(gate, np.clip((tt - l["start"] + .15) / .15, 0, 1) * np.clip((l["end"] + .25 - tt) / .25, 0, 1))
    def put(bus, at, x, v): i = int(max(0, at) * SR); x = x[max(0, int(-at * SR)):][:max(0, N - i)]; bus[i:i + len(x)] += x * v
    end = lambda i: L[i]["end"]; w = lambda i, j: L[i]["words"][j]["t"]
    x = load(DIR + "theme.mp3"); k = SR // 2; c = np.cumsum(np.pad(x ** 2, (k, k + 1))); e = np.sqrt((c[2 * k + 1:] - c[:-2 * k - 1])[:len(x)] / (2 * k + 1)); x = x * np.clip((.06 / (e + 1e-4)) ** .55, 0, 3)
    a, q1, b, q2, h = S["money"], S["spell"] + .2, S["leg"], S["last"] + .5, S["light"]   # тишина: пока встают буквы и пока открывается дверь
    put(mus, a, fade(x[:int((q1 - a) * SR)], .3, .8), 1.05); put(mus, b, fade(x[int(60 * SR):int((60 + q2 - b) * SR)], .8, .3), 1.05)
    soft = band(x[:int((D["total"] - h) * SR)], 40, 2600); put(mus, h, fade(soft, 1.2, 2.), 1.15); mus *= 1 - .35 * gate
    raw = {n: load(f"{DIR}{n}.mp3") for n in ("riser", "braam", "tremolo", "sting", "drop")}; raw = {n: y / np.sqrt(np.convolve(y ** 2, np.ones(4800) / 4800, "same").max()) for n, y in raw.items()}
    raw["riser"] = fade(raw["riser"][:int(1.86 * SR)], .05, .03); T0 = raw["tremolo"][int(.4 * SR):int(6.4 * SR)]
    def hit(n, at, v, r=1.): y = raw[n]; y = np.interp(np.arange(0, len(y), r), np.arange(len(y)), y); put(fx, at - (len(y) / SR if n == "riser" else 0), fade(y, .003, .02), v)   # у riser время — конец
    def shiver(a, b, v): y = np.resize(np.concatenate([T0, T0[::-1]]), int((b - a) * SR)); put(fx, a, fade(y * np.linspace(.25, 1, len(y)) ** 1.5, .3, .04), v)
    six = D["reveal"][5]; st = S["stamp"] + 1.35; mine = S["mine"] + .3
    PLAN = [("drop", .02, .22), ("riser", S["killer"] - .02, .14, 1.), ("braam", S["killer"], .2), ("sting", end(1) + .02, .2), ("drop", S["locked"] + .22, .28), ("braam", S["visit"], .16), ("sting", end(6) + .02, .18), ("riser", mine - .02, .16, .9), ("braam", mine, .25),
        ("drop", S["wall"] + .15, .16), ("braam", end(12) + .02, .2), ("drop", end(14) + .02, .16), ("sting", S["check"], .16), ("riser", S["nov"], .1, 1.), ("sting", S["got"], .22), ("riser", w(24, 0), .14, .9), ("braam", end(25) + .02, .16), ("sting", end(27) + .02, .16), ("riser", st - .02, .16, .9), ("drop", st, .28),
        ("drop", end(38) + .02, .14), ("sting", S["wait"], .16), ("braam", end(41) + .02, .16), ("riser", six + .5, .17, .8), ("drop", S["jour"], .28), ("sting", S["row"] + .3, .18), ("riser", S["sign"], .13, .9), ("braam", end(52) + .02, .26), ("drop", S["seven"], .18), ("sting", S["time"], .22),
        ("riser", S["light"] - .02, .2, .65), ("sting", S["proof"], .14), ("braam", S["err"], .2), ("drop", end(65) + .02, .28), ("drop", S["title"], .12)]
    for p in PLAN: hit(*p)
    for a, b, v in ((.05, S["killer"], .09), (S["write"], S["visit"], .07), (S["back"], mine, .1), (S["wall"], end(12), .09), (S["hide"], S["slip"], .08), (S["nov"], S["got"], .09), (S["read"], S["shake"], .11), (S["stamp"], st, .12), (S["fix"], S["spell"], .07), (S["page"], end(52), .09), (S["seven"], S["last"] + .5, .13)): shiver(a, b, v)
    for p in PLAN:   # музыка гаснет за миг до удара и возвращается из тишины
        if p[0] != "riser" and p[1] < S["title"] - 1: mus *= np.interp(tt, [p[1] - .3, p[1] - .05, p[1] + .5, p[1] + 1.6], [1, .15, .15, 1])
    return mus, fx * (1 - .5 * gate), PLAN
