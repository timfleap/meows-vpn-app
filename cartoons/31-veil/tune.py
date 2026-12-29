"""Музыка и напряжение: тема «Фаты» по сценам и удары из списков серии (ep/epN.py). Без слов и барабанов."""
from fx import *
DIR = "../22-censor-1/sound/"
OWN = False   # свои удары и скрипки: владелец попросил убрать, турецкие ставит сам; списки HITS и SHIVER остались как метки мест
def build(K, C):
    N, TOT = K.N, K.TOT; tt = np.arange(N) / SR; mus, fx = np.zeros(N), np.zeros(N)
    def put(bus, at, x, v): i = int(max(0, at) * SR); x = x[max(0, int(-at * SR)):][:max(0, N - i)]; bus[i:i + len(x)] += x * v
    T = load("../29-veil/sound/theme.mp3"); k = SR // 2; c = np.cumsum(np.pad(T ** 2, (k, k + 1))); e = np.sqrt((c[2 * k + 1:] - c[:-2 * k - 1])[:len(T)] / (2 * k + 1)); T = T * np.clip((.08 / (e + 1e-4)) ** .6, 0, 3); T *= .075 / np.sqrt(np.mean(T ** 2))
    loop = np.concatenate([T[:-SR], T[-SR:] * np.linspace(1, 0, SR) + T[:SR] * np.linspace(0, 1, SR), T[SR:]]); KIND = {}
    def kind(n):   # plain — тема, slow — ниже и медленнее, dark — ещё и глуше, high — светлее для финала
        if n not in KIND: r = {"plain": 1, "slow": .89, "dark": .84, "high": 1.06}[n]; x = loop if r == 1 else np.interp(np.arange(0, len(loop) - 1, r), np.arange(len(loop)), loop); KIND[n] = band(x, 40, 2400) if n == "dark" else x
        return KIND[n]
    for a, b, n, off, v in C.SCENES: a, b = K.at(a), K.at(b); x = np.tile(kind(n), 2)[int(off * SR):]; put(mus, a - .3, fade(x[:int((b - a + .7) * SR)], .6, .5), v)
    if not OWN: return mus, fx
    sm = {n: load(f"{DIR}{n}.mp3") for n in ("riser", "braam", "tremolo", "sting", "drop")}; sm = {n: y / np.sqrt(np.convolve(y ** 2, np.ones(4800) / 4800, "same").max()) for n, y in sm.items()}; sm["riser"] = fade(sm["riser"][:int(1.86 * SR)], .05, .03); T0 = sm["tremolo"][int(.4 * SR):int(6.4 * SR)]; dips = []
    for row in C.HITS:   # («удар», время, громкость[, темп]); у riser время — конец
        n, q, v = row[0], K.at(row[1]), row[2]; r = row[3] if len(row) > 3 else 1.; y = sm[n]; y = np.interp(np.arange(0, len(y), r), np.arange(len(y)), y); put(fx, q - (len(y) / SR if n == "riser" else 0), fade(y, .003, .02), v); dips += [q] * (n == "braam" and q < K.at("title") - 1)
    for a, b, v in C.SHIVER: a, b = K.at(a), K.at(b); y = np.resize(np.concatenate([T0, T0[::-1]]), int((b - a) * SR)); put(fx, a, fade(y * np.linspace(.25, 1, len(y)) ** 1.5, .3, .04), v)
    for q in dips: mus *= np.interp(tt, [q - .3, q - .05, q + .5, q + 1.5], [1, .12, .15, 1])   # перед ударом музыка пропадает и возвращается из тишины
    return mus, fx
