"""Голос Лейлы + дождь, мотор, гром, шаги + тема (ней, струнные) + напряжение -> out/mix.wav."""
import json, sys, wave
sys.path.append("../23-censor-2")          # набор шумов общий с «Цензором»
from fx import *
D = json.load(open("out/timing.json")); TOT = D["total"]; N = int(TOT * SR); tt = np.arange(N) / SR; L = D["lines"]; S = {s["id"]: s["start"] for s in D["shots"]}; O = [s["id"] for s in D["shots"]]; E = lambda k: S[O[O.index(k) + 1]] if k != O[-1] else TOT
m = Mix(N); W = lambda i, j: L[i]["words"][j]["t"]; end = lambda i: L[i]["end"]
gain = lambda *p: np.interp(tt, [a for a, _ in p], [b for _, b in p])
# --- голос: близко, тёплый низ, в зале больше эха
raw = load("voice/leyla.mp3", "atempo=1.1"); prev = 0
for i, l in enumerate(L):
    a, b = (q / 1.1 for q in l["src"]); pre = min(.08, max(0, a - prev)); prev = b; x = lvl(fade(raw[int((a - pre) * SR):int((b + .06) * SR)], .008, .06)); q = l["start"] - pre
    m.add(m.vox, q, x); m.add(m.vox, q, .2 * lvl(band(x, 90, 260), .04)); m.wide(m.vox, q, x, .05 if i < 2 else .11, .9 if i < 2 else 1.7)
# --- фон: в машине дождь глухой, снаружи полный, в зале за окнами
R = noise(TOT + .1, 900, 9000)[:N]; low = band(R, 200, 1600) * 2.2; out = gain((0, 0), (S["ride"], 0), (S["ride"] + .03, 1), (S["pair"], 1), (S["pair"] + .03, .15), (S["rule"], .15), (S["rule"] + .03, .8), (S["hall"], .8), (S["hall"] + .05, .06), (TOT, .06))
m.add(m.bg, 0, R * out, .05); m.add(m.bg, 0, low * (1 - out * .6), .045)
eng = sum(np.sin(2 * np.pi * np.cumsum(f * (1 + .03 * np.sin(tt * 2.3))) / SR) / k for k, f in ((1, 47.), (1.6, 94.), (2.6, 141.))) * (1 + .3 * np.sin(2 * np.pi * 23.5 * tt)); m.add(m.bg, 0, eng * gain((0, .5), (S["ride"], .5), (S["ride"] + .04, 1), (S["pair"], 1), (S["pair"] + .04, .45), (S["rule"] - .05, .4), (S["rule"], 0)), .045)
m.whoosh(S["ride"] - .06, .9, .5, 250, 5200); m.whoosh(S["ride"] + .35, .8, .3, 900, 8000)
def thunder(q, v): m.hit(q, crack(4, .05), v * .5); m.hit(q + .02, noise(2.4, 35, 320) * np.exp(-tl(2.4) * 2.2) * (1 + .5 * np.sin(tl(2.4) * 19)) * 2.2, v); m.boom(q, v * .8, 2.)
for q, v in ((.46, .75), (.98, 1.)): m.paper(q - .16, .2); m.wood(q, .42 * v, 75); m.paper(q, .55 * v, .22)       # пачки денег
m.whoosh(S["drop"] + .1, .9, .22, 1500, 9000); m.paper(S["drop"] + .2, .16, .6)                                      # шёлк фаты
thunder(S["rule"] + .98, .32); thunder(S["house"] + .1, .75); m.steps(S["house"] + .1, S["hall"], .36, .22)
for i in range(4):
    q = S["hall"] + .12 + i * .4; m.wood(q, .16, 150); m.wide(m.hits, q, crack(1, .01), .12, 1.6)                      # каблуки по мрамору
for i in range(4): m.whoosh(S["hall"] + .1 + i * .16, .22, .1, 400, 3000)                                            # свечи вспыхивают
thunder(S["hall"] + .62, .35); m.hit(S["her"] + .06, breath(.5, 2400), .4); m.heart(S["her"] + .1, S["behind"] - .1, .62, .75); m.scratch(S["ribbon"] + .2, S["ribbon"] + .6, .1)
m.wood(S["behind"] - .2, .22, 60); thunder(S["behind"] + .08, .42); m.boom(S["title"], .45, 2.)
# --- тема и напряжение
DIR = "../22-censor-1/sound/"; mus, fx = np.zeros(N), np.zeros(N)
def put(bus, at, x, v): i = int(max(0, at) * SR); x = x[max(0, int(-at * SR)):][:max(0, N - i)]; bus[i:i + len(x)] += x * v
x = load("sound/theme.mp3"); mus += fade(x[:N], .05, .6) * (.085 / np.sqrt(np.mean(x[:N] ** 2)))
sm = {n: load(f"{DIR}{n}.mp3") for n in ("riser", "braam", "tremolo", "sting", "drop")}; sm = {n: y / np.sqrt(np.convolve(y ** 2, np.ones(4800) / 4800, "same").max()) for n, y in sm.items()}; sm["riser"] = fade(sm["riser"][:int(1.86 * SR)], .05, .03); T0 = sm["tremolo"][int(.4 * SR):int(6.4 * SR)]
def hit(n, at, v, r=1.): y = sm[n]; y = np.interp(np.arange(0, len(y), r), np.arange(len(y)), y); put(fx, at - (len(y) / SR if n == "riser" else 0), fade(y, .003, .02), v)
def shiver(a, b, v): y = np.resize(T0, int((b - a) * SR)); put(fx, a, fade(y * np.linspace(.25, 1, len(y)) ** 1.5, .3, .04), v)
ya = W(3, 3)
PLAN = [("drop", .02, .2), ("riser", S["ride"] - .02, .09, 1.6), ("sting", end(0) + .02, .14), ("drop", end(1) + .02, .22), ("braam", S["house"] + .1, .12), ("riser", S["face"] - .02, .16, 1.5), ("sting", S["face"], .15), ("braam", ya - .02, .3), ("drop", end(4) + .02, .2), ("riser", S["behind"] + .06, .2, 1.5), ("braam", S["behind"] + .08, .27), ("sting", S["behind"] + .1, .2), ("drop", S["title"], .16)]
for p in PLAN: hit(*p)
shiver(S["rule"], end(1), .08); shiver(S["hall"], S["face"], .1); shiver(S["ribbon"], S["behind"], .13); shiver(S["title"], TOT, .05)
for q, a, b in ((S["face"], .3, .5), (ya, .3, .8), (S["behind"] + .08, .4, .7)): mus *= gain((0, 1), (q - a, 1), (q - .05, .08), (q + b, .1), (q + b + .5, .85), (TOT, 1))   # перед ударом тишина
# --- сведение: под словами фон и музыка тише голоса
vox, fon = m.vox, m.bg + m.hits; rms = lambda x: np.sqrt((x ** 2).mean()) + 1e-9
for l in L:
    i, j = int(l["start"] * SR), int(l["end"] * SR); v = rms(vox[0, i:j]); g = np.clip((tt - l["start"] + .16) / .12, 0, 1) * np.clip((l["end"] + .04 - tt) / .06, 0, 1)
    fon *= 1 - (1 - np.clip(v / rms(fon[:, i:j]) / 3.4, .1, 1)) * g; k = 1 - (1 - np.clip(v / rms((mus + fx)[i:j]) / 3.2, .15, 1)) * g; mus *= k; fx *= k
mix = np.tanh((vox * 1.25 + fon * 1.1 + mus + fx) * 1.15) * .95 * np.clip((TOT - tt) / .35, 0, 1)
with wave.open("out/mix.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32000).astype("<i2").tobytes())
db = lambda x: 20 * np.log10(rms(x)); cut = lambda x, l: x[..., int(l["start"] * SR):int(l["end"] * SR)]
for n, z in (("фон", fon), ("музыка", mus + fx)): print("голос минус", n, *(f"{db(cut(vox[0], l) * 1.25) - db(cut(z, l)):.1f}" for l in L), "дБ")
