"""Музыка и «вау»-эффекты ElevenLabs (sound/*.mp3) поверх готового сведения. Голоса и шумы не трогает."""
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
    # эффекты: (файл, момент пика, доводка пика внутри файла, громкость, скорость)
    raw = {n: load(f"sound/{n}.mp3") for n in ("gasp", "wow", "dun", "boom", "kolya-gasp")}; raw = {n: x / np.sqrt(np.convolve(x ** 2, np.ones(4800) / 4800, "same").max()) for n, x in raw.items()}
    end = lambda i: L[i]["end"]; PLAN = [("boom", end(1) + .02, 0, .2, 1), ("gasp", end(1) + .14, .95, .13, 1), ("kolya-gasp", S["chill"] - .02, .38, .1, 1), ("gasp", end(20) + .1, .95, .13, .95), ("boom", end(25) + .02, 0, .18, 1),
        ("wow", end(28) + .25, .85, .14, 1), ("kolya-gasp", S["peek"] + .02, .38, .1, 1.05), ("boom", end(40) + .02, 0, .2, .9), ("gasp", end(40) + .16, .95, .13, 1.06), ("dun", S["gulp"] - .02, 0, .15, 1), ("gasp", end(52) + .25, .95, .15, .97),
        ("boom", end(53) + .02, 0, .2, 1), ("dun", end(57) + .02, 0, .2, 1), ("gasp", S["turn"] + .95, .95, .16, 1.03)]
    for n, at, pk, v, r in PLAN: y = raw[n]; y = np.interp(np.arange(0, len(y), r), np.arange(len(y)), y); put(fx, at - pk / r, fade(y, .003, .1), v)
    return mus, fx * (1 - .5 * gate), PLAN
