"""Голос, шумы по смыслу (толпа — только шаги, без голосов), тёмная музыка -> out/mix.wav."""
import json, sys, wave; sys.path[:0] = ["../23-censor-2"]
from fx import *
D = json.load(open("out/timing.json")); TOT = D["total"]; N = int(TOT * SR); tt = np.arange(N) / SR; S = {s["id"]: s["start"] for s in D["shots"]}; ids = [s["id"] for s in D["shots"]]; m = Mix(N); Z = "../22-censor-1/sound/"
w = lambda s, n=0: [q for q in D["words"] if q["w"] == s][n]["a"]
end = lambda k: S[ids[ids.index(k) + 1]] if k != ids[-1] else TOT
v = lvl(load("out/voice.wav")[:N]); v = np.pad(v, (0, N - len(v))); v = v + .35 * lvl(band(v, 70, 220), .05); m.add(m.vox, 0, v); m.wide(m.vox, 0, v, .03, .6)
for s in D["shots"][1:]: m.whoosh(s["start"] - .16, .34, .22)
def crowd(a, b, v):   # топот многих ног
    for i, q in enumerate(np.arange(a, b, .055)): m.hit(q + rng.random() * .05, noise(.09, 70, 900) * np.exp(-tl(.09) * 45), v * (.5 + rng.random()), (rng.random() - .5) * 1.4)
for k, g in (("crowd", .5), ("boy", .22), ("eve", .5), ("wrong", .4), ("shout", .42), ("open", .5), ("pass", .4)): crowd(S[k], end(k), g)
m.stamp(.02, .9); m.boom(w("тупик."), .8); m.boom(w("пятнадцать."), .9); m.heart(S["boy"], w("пятнадцать."), .55, .6); m.clack(w("Ислам."), .5)
m.ding(w("Запомни"), 880, .12, 6); m.clack(w("служебная") - .1, .7); m.ding(w("карточка."), 1320, .08, 9); m.boom(w("запомнил."), .6); m.heart(S["eve"], S["dead"], .5, .6); m.stamp(w("ловушка."), 1.)
for i in range(3): m.clack(S["three"] + .32 + i * .22, .6)
m.boom(w("третья") - .05, .8); m.boom(w("жизни."), .7)
for k in ("shout", "second", "could"): m.stamp(S[k] + .05, .7)
m.boom(w("«Стреляют!") - .02, .7); m.heart(S["second"], S["open"], .5, .75); m.ding(S["open"] - .12, 1760, .16, 12); m.switch(S["open"], .9); m.steps(w("уходит"), end("last"), .55, .4); m.boom(w("последним."), .8); m.heart(S["smoke"], S["street"], .62, .6)
m.ding(w("Все", 1), 660, .1, 3); m.ding(w("Все", 1) + .12, 990, .09, 3); m.wind([(S["home"], S["medal"])], .1); m.ding(S["candles"], 196, .22, 1.1); m.clack(S["medal"] + .15, .5); m.hit(w("не", 3), noise(.3, 500, 7000) * np.exp(-tl(.3) * 12), .25); m.tick(S["club"], S["quote"], .1)
m.stamp(w("первым...") - .1, .6); m.stamp(w("последним?") - .1, .6); m.ding(w("Один."), 880, .1, 6); m.ding(w("Два."), 660, .1, 6)
mus = np.zeros(N)
def put(at, x, g): i = int(max(0, at) * SR); x = x[max(0, int(-at * SR)):][:max(0, N - i)]; mus[i:i + len(x)] += x * g
def one(n): y = load(Z + n + ".mp3"); return y / np.sqrt(np.convolve(y ** 2, np.ones(4800) / 4800, "same").max())
th = load(Z + "theme.mp3"); th = th / np.sqrt((th ** 2).mean()); n = int((TOT + 1) * SR); a = int(10 * SR); y = th[a:a + n]
if len(y) < n: f = 2 * SR; r = np.linspace(0, 1, f); k = n - len(y); y = np.concatenate([y[:-f], y[-f:] * (1 - r) + th[a:a + f] * r, th[a + f:a + f + k]])
put(0, fade(y, .3, 1.5), .042)
R, B, Tr, P, St = (one(q) for q in ("riser", "braam", "tremolo", "drop", "sting")); R = fade(R[:int(1.86 * SR)], .05, .03); put(0, B, .2)
hits = [(w("пятнадцать."), P, .16), (w("ловушка."), B, .22), (S["open"], P, .2), (w("последним."), B, .16)]
for q, x, g in hits: put(q - 1.86, R, .085); put(q, x, g)
for k, d in (("eve", 5), ("three", 4), ("second", 3), ("smoke", 3)): put(S[k], fade(Tr[int(.4 * SR):int((.4 + d) * SR)], .6, .5), .05)
put(w("последним?"), St, .1); duck = 1 - .45 * np.clip(np.convolve(np.abs(v), np.ones(9600) / 9600, "same") / .06, 0, 1); cut = np.ones(N)
for q, *_ in hits: cut *= np.interp(tt, [q - .3, q - .22, q - .02, q], [1, .12, .12, 1])
cut *= np.interp(tt, [S["candles"] - .4, S["candles"], S["medal"], S["medal"] + 1], [1, .5, .5, 1])   # тишина памяти
mix = np.tanh((m.vox * 1.15 + (m.bg + m.hits) * .42 + mus * duck * cut) * 1.05) * .9 * np.clip((TOT - tt) / .4, 0, 1)
with wave.open("out/mix.wav", "wb") as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((mix.T * 32000).astype("<i2").tobytes())
r = lambda x: round(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9), 1); print("голос", r(m.vox), "музыка", r(mus * duck), "шумы", r(m.hits * .42))
