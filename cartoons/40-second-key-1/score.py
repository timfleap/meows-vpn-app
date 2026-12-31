"""Музыка и удары (файлы сериала «Цензор», ../22-censor-1/sound). Тёплая часть приглушена, напряжение растёт с приходом Германа."""
from fx import *
DIR = "../22-censor-1/sound/"
def build(D, S, L, N):
    tt = np.arange(N) / SR; mus, fx, gate = np.zeros(N), np.zeros(N), np.zeros(N)
    for l in L: gate = np.maximum(gate, np.clip((tt - l["start"] + .15) / .15, 0, 1) * np.clip((l["end"] + .25 - tt) / .25, 0, 1))
    def put(bus, at, x, v): i = int(max(0, at) * SR); x = x[max(0, int(-at * SR)):][:max(0, N - i)]; bus[i:i + len(x)] += x * v
    x = load(DIR + "theme.mp3"); x = np.interp(np.arange(0, len(x), .92), np.arange(len(x)), x)   # ниже и медленнее, чем в «Цензоре»
    k = SR // 2; c = np.cumsum(np.pad(x ** 2, (k, k + 1))); e = np.sqrt((c[2 * k + 1:] - c[:-2 * k - 1])[:len(x)] / (2 * k + 1)); x = x * np.clip((.06 / (e + 1e-4)) ** .55, 0, 3); y = np.tile(x, 3)
    def bed(a, b, v, src=0, lo=40, hi=16000, i=.6, o=.6): put(mus, a, fade(band(y[int(src * SR):int((src + b - a) * SR)], lo, hi), i, o), v)
    end = lambda i: L[i]["end"]; two = S["two"]
    bed(0, S["out"] + .2, 1.05, 0, i=.05); bed(S["out"], S["secret"] + .4, .85, 14, 60, 2400); bed(S["secret"], S["fire"], 1., 30); bed(S["fire"], S["lev"], 1.1, 4); bed(S["lev"], S["come"], .85, 48, 60, 2400); bed(S["come"], S["left"] + .5, 1.05, 8); bed(S["left"], two - .5, .8, 60, 40, 3500, .6, .2); bed(two + .1, D["total"], 1.1, 20, i=.8, o=1.5)
    mus *= 1 - .35 * gate
    raw = {n: load(f"{DIR}{n}.mp3") for n in ("riser", "braam", "tremolo", "sting", "drop")}; raw = {n: q / np.sqrt(np.convolve(q ** 2, np.ones(4800) / 4800, "same").max()) for n, q in raw.items()}
    raw["riser"] = fade(raw["riser"][:int(1.86 * SR)], .05, .03); T0 = raw["tremolo"][int(.4 * SR):int(6.4 * SR)]
    def hit(n, at, v, r=1.): q = raw[n]; q = np.interp(np.arange(0, len(q), r), np.arange(len(q)), q); put(fx, at - (len(q) / SR if n == "riser" else 0), fade(q, .003, .02), v)   # у riser время — конец
    def shiver(a, b, v): q = np.resize(np.concatenate([T0, T0[::-1]]), int((b - a) * SR)); put(fx, a, fade(q * np.linspace(.25, 1, len(q)) ** 1.5, .3, .04), v)
    PLAN = [("drop", .3, .26), ("sting", S["ger0"], .16), ("riser", S["eyes"] - .02, .14, .9), ("braam", S["eyes"], .22), ("sting", end(4) + .02, .16), ("drop", S["secret"], .14), ("sting", S["many"], .13), ("riser", S["slam"] + .26, .16, .9), ("braam", S["slam"] + .28, .26), ("riser", S["watch"] + 1.1, .13, .8), ("drop", end(25) + .02, .26),
        ("riser", S["come"] + .3, .13, .8), ("braam", S["come"] + .32, .24), ("sting", S["glove"], .18), ("drop", S["may"], .22), ("drop", S["knew"], .22), ("sting", S["tooth"] + .5, .16), ("riser", S["nina2"] - .02, .15, 1.), ("braam", L[51]["start"] - .03, .26), ("sting", S["other"], .16), ("drop", end(55) + .02, .18), ("sting", S["stolen"], .13),
        ("riser", two - .25, .18, .62), ("braam", end(63) + .02, .3), ("sting", end(64) + .02, .18), ("braam", S["nobody"], .18), ("drop", S["nail"] + 1.4, .3), ("drop", S["title"] + .1, .2)]
    for p in PLAN: hit(*p)
    for a, b, v in ((.05, S["eyes"], .09), (S["fire"], S["watch"] + 1.2, .11), (S["come"], S["no"], .08), (S["take"], S["inst"], .08), (S["name"], S["ok"], .12), (S["mark"], S["stolen"], .06), (S["turn"], two - .25, .14), (S["face"], S["nail"] + 1.4, .1)): shiver(a, b, v)
    for p in PLAN:   # музыка гаснет за миг до удара и возвращается из тишины
        if p[0] != "riser" and p[1] < S["title"] - 1: mus *= np.interp(tt, [p[1] - .3, p[1] - .05, p[1] + .4, p[1] + 1.4], [1, .2, .2, 1])
    return mus, fx * (1 - .5 * gate), PLAN
