"""Музыка: тема «Фаты» (ней, струнные, фортепиано) по сценам и напряжение на поворотах. Без слов и барабанов."""
from fx import *
DIR = "../22-censor-1/sound/"
def build(D, S, L, N):
    tt = np.arange(N) / SR; TOT = D["total"]; mus, fx = np.zeros(N), np.zeros(N); end = lambda i: L[i]["end"]; w = lambda i, j: L[i]["words"][j]["t"]
    def put(bus, at, x, v): i = int(max(0, at) * SR); x = x[max(0, int(-at * SR)):][:max(0, N - i)]; bus[i:i + len(x)] += x * v
    T = load("../29-veil/sound/theme.mp3"); k = SR // 2; c = np.cumsum(np.pad(T ** 2, (k, k + 1))); e = np.sqrt((c[2 * k + 1:] - c[:-2 * k - 1])[:len(T)] / (2 * k + 1)); T = T * np.clip((.08 / (e + 1e-4)) ** .6, 0, 3); T *= .075 / np.sqrt(np.mean(T ** 2))
    loop = np.concatenate([T[:-SR], T[-SR:] * np.linspace(1, 0, SR) + T[:SR] * np.linspace(0, 1, SR), T[SR:]]); slow = lambda r: np.interp(np.arange(0, len(loop) - 1, r), np.arange(len(loop)), loop)
    def scene(a, b, x, v, i=.5, o=.5): put(mus, a - i * .5, fade(x[:int((b - a + i * .5 + o * .5) * SR)], i, o), v)
    scene(0, S["behind"], loop, .8, .8, .3); scene(S["dishes"], S["table"], loop[int(9 * SR):], .95, .8, .6); scene(S["table"], S["tray"], slow(.89)[int(4 * SR):], .85, .5, .15); scene(S["real"], S["night"] + .3, loop[int(20 * SR):], .9, .4, .8)
    scene(S["night"] + .4, S["strike"], band(slow(.84), 40, 2400), 1.05, 1., .3); scene(S["deal"] + .8, S["slit"], band(slow(.84), 40, 2400)[int(14 * SR):], 1., .8, .6); scene(S["slit"], S["run"], slow(.89)[int(22 * SR):], .75, .6, .2); scene(S["run"], S["dying"], loop[int(24 * SR):], 1., .1, .8); scene(S["title"] + .3, TOT + .2, loop[int(2 * SR):], 1.15, .8, .8)
    sm = {n: load(f"{DIR}{n}.mp3") for n in ("riser", "braam", "tremolo", "sting", "drop")}; sm = {n: y / np.sqrt(np.convolve(y ** 2, np.ones(4800) / 4800, "same").max()) for n, y in sm.items()}; sm["riser"] = fade(sm["riser"][:int(1.86 * SR)], .05, .03); T0 = sm["tremolo"][int(.4 * SR):int(6.4 * SR)]
    def hit(n, at, v, r=1.): y = sm[n]; y = np.interp(np.arange(0, len(y), r), np.arange(len(y)), y); put(fx, at - (len(y) / SR if n == "riser" else 0), fade(y, .003, .02), v)   # у riser время — конец
    def shiver(a, b, v): y = np.resize(np.concatenate([T0, T0[::-1]]), int((b - a) * SR)); put(fx, a, fade(y * np.linspace(.25, 1, len(y)) ** 1.5, .3, .04), v)
    PLAN = [("sting", end(0) + .03, .12), ("drop", end(1) + .03, .2), ("riser", S["face"] - .02, .13, 1.4), ("braam", end(3) + .03, .26), ("drop", end(4) + .03, .2), ("riser", S["behind"] + .08, .16, 1.5), ("braam", S["behind"] + .1, .26), ("sting", end(6) + .03, .2), ("drop", S["cane"] + .12, .2), ("drop", end(10) + .03, .18), ("sting", end(11) + .05, .1),
        ("braam", S["table"] + .02, .2), ("sting", end(13) + .03, .14), ("drop", end(15) + .03, .18), ("sting", end(17) + .03, .12), ("braam", end(18) + .03, .16), ("riser", S["tray"] + .28, .2, .8), ("braam", S["tray"] + .3, .26), ("sting", S["blaze"], .16), ("braam", end(20) + .02, .22), ("drop", end(21) + .02, .22), ("braam", end(22) + .03, .18),
        ("riser", w(24, 3) - .02, .13, 1.2), ("sting", S["smear"] + .3, .16), ("braam", end(24) + .02, .24), ("riser", w(26, 3) - .05, .16, 1.), ("braam", end(26) + .02, .3), ("drop", end(27) + .03, .16), ("sting", end(28) + .03, .16), ("drop", end(30) + .03, .16), ("braam", end(31) + .02, .28), ("sting", end(32) + .03, .16),
        ("riser", S["locked"] + .28, .16, 1.3), ("braam", S["locked"] + .3, .2), ("drop", S["dying"] + 1.27, .24), ("sting", end(34) + .03, .16), ("riser", w(36, 0) - .02, .2, .8), ("braam", S["title"] - .1, .32), ("drop", S["title"], .22)]
    for p in PLAN: hit(*p)
    for a, b, v in ((S["rule"], end(1), .06), (S["hall"], S["face"], .08), (S["ribbon"], S["behind"], .1), (S["hush"], S["dishes"] - .1, .1), (S["lift"], end(16), .08), (S["fingers"], S["tray"] + .28, .14), (S["touch"], end(24), .09), (S["birth"], end(26), .12), (S["will"], S["empty"], .07), (S["cold"], end(31), .11), (S["run"], S["locked"] + .3, .12), (S["dying"], S["title"] - .12, .13)): shiver(a, b, v)
    for p in PLAN:   # перед ударом музыка пропадает и возвращается из тишины
        if p[0] == "braam" and p[1] < S["title"] - 1: mus *= np.interp(tt, [p[1] - .3, p[1] - .05, p[1] + .5, p[1] + 1.5], [1, .12, .15, 1])
    return mus, fx, PLAN
