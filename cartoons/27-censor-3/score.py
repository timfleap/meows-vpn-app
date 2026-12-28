"""Музыка и напряжение (общие файлы серии 1). Схема: скрипки дрожат -> нарастание -> обрыв музыки -> удар."""
from fx import *
DIR = "../22-censor-1/sound/"
def build(D, S, L, N):
    tt = np.arange(N) / SR; mus, fx, gate = np.zeros(N), np.zeros(N), np.zeros(N)   # gate: 1, пока кто-то говорит
    for l in L: gate = np.maximum(gate, np.clip((tt - l["start"] + .15) / .15, 0, 1) * np.clip((l["end"] + .25 - tt) / .25, 0, 1))
    def put(bus, at, x, v): i = int(max(0, at) * SR); x = x[max(0, int(-at * SR)):][:max(0, N - i)]; bus[i:i + len(x)] += x * v
    end = lambda i: L[i]["end"]; w = lambda i, j: L[i]["words"][j]["t"]
    x = load(DIR + "theme.mp3"); k = SR // 2; c = np.cumsum(np.pad(x ** 2, (k, k + 1))); e = np.sqrt((c[2 * k + 1:] - c[:-2 * k - 1])[:len(x)] / (2 * k + 1)); x = x * np.clip((.06 / (e + 1e-4)) ** .55, 0, 3)
    a, quiet, back, off = S["house"], S["rows"] + .3, S["recall"], S["off"] + .85   # буквы загораются в тишине, темнота — тоже
    put(mus, a, fade(x[:int((quiet - a) * SR)], .3, 1.2), .72); put(mus, back, fade(x[int(60 * SR):int((60 + off - back) * SR)], 1.2, .1), .66); put(mus, S["title"] + .1, fade(x[:int(5. * SR)], .005, 1.2), .5); mus *= 1 - .35 * gate
    raw = {n: load(f"{DIR}{n}.mp3") for n in ("riser", "braam", "tremolo", "sting", "drop")}; raw = {n: y / np.sqrt(np.convolve(y ** 2, np.ones(4800) / 4800, "same").max()) for n, y in raw.items()}
    raw["riser"] = fade(raw["riser"][:int(1.86 * SR)], .05, .03); T0 = raw["tremolo"][int(.4 * SR):int(6.4 * SR)]
    def hit(n, at, v, r=1.): y = raw[n]; y = np.interp(np.arange(0, len(y), r), np.arange(len(y)), y); put(fx, at - (len(y) / SR if n == "riser" else 0), fade(y, .003, .02), v)   # у riser время — конец
    def shiver(a, b, v): y = np.resize(np.concatenate([T0, T0[::-1]]), int((b - a) * SR)); put(fx, a, fade(y * np.linspace(.25, 1, len(y)) ** 1.5, .3, .04), v)
    knock = S["knock"] + .07; six = D["reveal"][5]; key = S["lock"] + .7; dark = off
    PLAN = [("drop", .02, .2), ("riser", w(0, 9) - .02, .14, 1.05), ("braam", w(0, 9), .24), ("sting", end(1) + .02, .18), ("braam", S["door"], .13), ("sting", S["waited"], .2), ("riser", S["monster"], .16, .85), ("braam", S["monster"] + .02, .24),
        ("drop", S["poured"], .16), ("sting", S["knife"], .24), ("braam", end(16) + .02, .16), ("riser", knock - .02, .2, .8), ("drop", knock, .28), ("drop", end(26) + .02, .17), ("braam", end(28) + .02, .24), ("drop", S["first"], .15),
        ("sting", end(35) + .02, .2), ("riser", six + .5, .17, .75), ("braam", S["master"], .3), ("drop", S["chief"] + .9, .2), ("riser", S["put"], .12, .9), ("braam", end(42) + .02, .24), ("sting", S["waits"], .2), ("drop", end(48) + .02, .2),
        ("riser", w(50, 1), .15, .8), ("braam", w(50, 3), .22), ("sting", S["stood"], .16), ("riser", key - .02, .17, .85), ("drop", key, .28), ("braam", end(57) + .02, .22), ("riser", end(59) + .1, .17, .8), ("braam", S["ruler2"], .27), ("sting", S["same"], .16), ("riser", S["note"], .15, 1.2), ("drop", S["note"] + .02, .28), ("braam", end(63) + .02, .2), ("sting", dark, .25)]
    for p in PLAN: hit(*p)
    for a, b, v in ((.05, w(0, 9), .08), (S["house"], S["dad"], .08), (S["turn"], S["mom"], .12), (S["poured"], knock, .12), (S["who"], end(28), .07), (S["looks"], end(35), .07), (S["recall"], end(42), .09), (S["graf"], S["need"], .08), (S["went"], S["tea3"], .09), (S["letter"], key, .11), (S["ask2"], S["ruler2"], .12), (S["same"], dark, .13)): shiver(a, b, v)
    for p in PLAN:   # музыка гаснет за миг до удара и возвращается из тишины
        if p[0] != "riser": mus *= np.interp(tt, [p[1] - .3, p[1] - .05, p[1] + .5, p[1] + 1.6], [1, .15, .15, 1])
    return mus, fx * (1 - .5 * gate), PLAN
