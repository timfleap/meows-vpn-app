"""Музыка и напряжение ElevenLabs (sound/*.mp3) поверх готового сведения. Голоса и шумы не трогает.
Схема: скрипки дрожат -> нарастание -> обрыв музыки -> удар. Без голосов зала: владелец их отклонил."""
from synth import *
VOL = 1.       # общая громкость музыки: 0 — выключить
def build(D, S, L, N):
    tt = np.arange(N) / SR; mus, fx = np.zeros(N), np.zeros(N); gate = np.zeros(N)   # gate: 1, пока кто-то говорит
    for l in L: gate = np.maximum(gate, np.clip((tt - l["start"] + .15) / .15, 0, 1) * np.clip((l["end"] + .25 - tt) / .25, 0, 1))
    def put(bus, at, x, v): i = int(max(0, at) * SR); x = x[max(0, int(-at * SR)):][:max(0, N - i)]; bus[i:i + len(x)] += x * v
    # тема сдвинута на .8 с: пульс вступает на падении линейки (32.8), струнные — когда открывается дверь (80.8)
    x = load("sound/theme.mp3"); k = SR // 2
    c = np.cumsum(np.pad(x ** 2, (k, k + 1))); e = np.sqrt((c[2 * k + 1:] - c[:-2 * k - 1])[:len(x)] / (2 * k + 1))
    put(mus, .8, fade(x * np.clip((.06 / (e + 1e-4)) ** .55, 0, 3), .01, 1.), .75)
    hole = np.interp(tt, [S["slide"] + .2, S["slide"] + .9, S["name"] + 1.2, S["also"] + .3], [1, 0, 0, 1]); mus *= hole   # тишина, пока загораются буквы
    put(mus, S["title"] + .1, fade(x[:int(2.6 * SR)], .005, .8), .5); mus *= VOL * (1 - .35 * gate)
    raw = {n: load(f"sound/{n}.mp3") for n in ("riser", "braam", "tremolo", "sting", "drop")}; raw = {n: x / np.sqrt(np.convolve(x ** 2, np.ones(4800) / 4800, "same").max()) for n, x in raw.items()}
    raw["riser"] = fade(raw["riser"][:int(1.86 * SR)], .05, .03); T0 = raw["tremolo"][int(.4 * SR):int(6.4 * SR)]
    def hit(n, at, v, r=1.): y = raw[n]; y = np.interp(np.arange(0, len(y), r), np.arange(len(y)), y); put(fx, at - (len(y) / SR if n == "riser" else 0), fade(y, .003, .02), v)   # у riser время — конец
    def shiver(a, b, v): n = int((b - a) * SR); y = np.concatenate([T0, T0[::-1]])[:n]; put(fx, a, fade(y * np.linspace(.25, 1, len(y)) ** 1.5, .3, .04), v)
    end = lambda i: L[i]["end"]; on = L[35]["words"][6]["t"]; env = S["turn"] + .72; dark = S["out"] + .62
    PLAN = [("riser", end(1), .12, .9), ("braam", end(1) + .02, .22), ("riser", S["chill"] - .03, .13, .8), ("sting", S["chill"], .17), ("braam", end(19) + .02, .19), ("drop", end(25) + .02, .2), ("riser", end(28) + .02, .12, .8), ("braam", end(28) + .04, .2),
        ("riser", on, .14, .75), ("sting", on, .18), ("drop", on, .2), ("drop", end(37) + .02, .18), ("sting", end(40) + .02, .22), ("riser", end(43), .14, .8), ("drop", end(43) + .02, .24), ("braam", S["smile"], .16), ("sting", end(52) + .02, .24), ("braam", end(53) + .02, .24),
        ("sting", end(57) + .02, .26), ("drop", end(57) + .02, .22), ("riser", env - .02, .17, 1.35), ("braam", env, .28), ("drop", dark, .24)]
    for p in PLAN: hit(*p)
    for a, b, v in ((S["eyes"], end(25), .07), (S["drape"], on, .08), (on + .4, end(37), .1), (S["note"] + .2, end(40), .1), (S["call"], end(57), .12)): shiver(a, b, v)
    for p in PLAN:   # музыка гаснет за миг до удара и возвращается из тишины
        if p[0] != "riser": mus *= np.interp(tt, [p[1] - .3, p[1] - .05, p[1] + .5, p[1] + 1.6], [1, .1, .1, 1])
    return mus, fx * (1 - .5 * gate), PLAN
