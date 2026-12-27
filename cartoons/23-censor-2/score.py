"""Музыка и напряжение ElevenLabs (общие файлы серии 1). Схема: скрипки дрожат -> нарастание -> обрыв музыки -> удар."""
from fx import *
DIR = "../22-censor-1/sound/"
def build(D, S, L, N):
    tt = np.arange(N) / SR; mus, fx, gate = np.zeros(N), np.zeros(N), np.zeros(N)   # gate: 1, пока кто-то говорит
    for l in L: gate = np.maximum(gate, np.clip((tt - l["start"] + .15) / .15, 0, 1) * np.clip((l["end"] + .25 - tt) / .25, 0, 1))
    def put(bus, at, x, v): i = int(max(0, at) * SR); x = x[max(0, int(-at * SR)):][:max(0, N - i)]; bus[i:i + len(x)] += x * v
    end = lambda i: L[i]["end"]; w = lambda i, j: L[i]["words"][j]["t"]
    # тема сдвинута на 3.2 с: пульс вступает на «Печать моя», струнные — на «И тут я понял»
    x = load(DIR + "theme.mp3"); k = SR // 2; c = np.cumsum(np.pad(x ** 2, (k, k + 1))); e = np.sqrt((c[2 * k + 1:] - c[:-2 * k - 1])[:len(x)] / (2 * k + 1)); x = x * np.clip((.06 / (e + 1e-4)) ** .55, 0, 3)
    quiet = S["rows"] + .3; back = S["write"]
    put(mus, 3.2, fade(x[:int((quiet - 3.2) * SR)], .3, 1.2), .75); put(mus, back, fade(x[int(84 * SR):int((84 + S["title"] - back) * SR)], 1.2, .2), .62); put(mus, S["title"] + .1, fade(x[:int(2.6 * SR)], .005, .8), .5); mus *= 1 - .35 * gate
    raw = {n: load(f"{DIR}{n}.mp3") for n in ("riser", "braam", "tremolo", "sting", "drop")}; raw = {n: y / np.sqrt(np.convolve(y ** 2, np.ones(4800) / 4800, "same").max()) for n, y in raw.items()}
    raw["riser"] = fade(raw["riser"][:int(1.86 * SR)], .05, .03); T0 = raw["tremolo"][int(.4 * SR):int(6.4 * SR)]
    def hit(n, at, v, r=1.): y = raw[n]; y = np.interp(np.arange(0, len(y), r), np.arange(len(y)), y); put(fx, at - (len(y) / SR if n == "riser" else 0), fade(y, .003, .02), v)   # у riser время — конец
    def shiver(a, b, v): y = np.concatenate([T0, T0[::-1]])[:int((b - a) * SR)]; put(fx, a, fade(y * np.linspace(.25, 1, len(y)) ** 1.5, .3, .04), v)
    seal = w(2, 2) + .12; hand = S["dict"] + .72; dark = S["shut"] + 1.05
    PLAN = [("sting", end(1) + .02, .16), ("riser", seal - .02, .13, 1.1), ("braam", seal, .22), ("drop", end(5) + .02, .2), ("braam", S["empty"], .13), ("riser", S["shout"], .12, .8), ("sting", S["candle"], .2), ("braam", end(18) + .02, .18), ("sting", end(20) + .02, .15), ("drop", end(23) + .02, .2),
        ("braam", end(26) + .02, .17), ("riser", end(30) - .3, .1, .8), ("braam", end(30) + .02, .22), ("drop", end(34) + .02, .2), ("sting", w(38, 0), .18), ("riser", end(41), .13, .9), ("braam", end(42) + .02, .24), ("riser", S["found"], .13, .8), ("sting", end(45) + .02, .24), ("drop", end(47) + .02, .16),
        ("sting", end(48) + .02, .18), ("drop", end(50) + .02, .2), ("riser", end(53), .14, .75), ("braam", end(53) + .02, .26), ("sting", end(56) + .02, .14), ("riser", D["reveal"][6] + .5, .16, .75), ("sting", S["wait"], .2), ("drop", end(67) + .02, .24), ("riser", hand - .02, .16, 1.), ("braam", hand, .27), ("sting", S["last"], .24), ("drop", dark, .26)]
    for p in PLAN: hit(*p)
    for a, b, v in ((.05, seal, .07), (S["hear"], end(5), .1), (S["ran"], S["candle"], .09), (S["left"], end(20), .08), (S["sheet"], end(30), .08), (S["known"], end(42), .08), (S["window"], end(53), .09), (S["cross"], end(63), .06), (S["lit"], dark, .13)): shiver(a, b, v)
    for p in PLAN:   # музыка гаснет за миг до удара и возвращается из тишины
        if p[0] != "riser": mus *= np.interp(tt, [p[1] - .3, p[1] - .05, p[1] + .5, p[1] + 1.6], [1, .1, .1, 1])
    return mus, fx * (1 - .5 * gate), PLAN
