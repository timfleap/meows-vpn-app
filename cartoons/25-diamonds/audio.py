"""Голос + удары под инфографику (../23-censor-2/fx.py) + музыка из ../22-censor-1/sound -> out/mix.wav."""
import json, sys, wave; sys.path.insert(0, "../23-censor-2")
from fx import *
D = json.load(open("out/timing.json")); TOT = D["total"]; N = int(TOT * SR); tt = np.arange(N) / SR; S = {s["id"]: s["start"] for s in D["shots"]}; m = Mix(N); Z = "../22-censor-1/sound/"
def w(s, n=0): return [q for q in D["words"] if q["w"] == s][n]
v = lvl(load("out/voice.wav")[:N]); v = np.pad(v, (0, N - len(v))); v = v + .35 * lvl(band(v, 70, 220), .05); m.add(m.vox, 0, v); m.wide(m.vox, 0, v, .03, .6)
for s in D["shots"][1:]: m.whoosh(s["start"] - .16, .34, .28)
for q in np.arange(.5, 2.4, .07): m.ding(q, 2300 + 500 * (q % .14 > .07), .025, 40)          # счётчик денег
m.stamp(w("бутерброда.")["a"] + .02, .95); m.clack(S["city"] + .08, .5); a = w("Его")["a"] - .5
for i in range(4): m.ding(a + i * .3, 1500 + 160 * i, .09, 22); m.clack(a + i * .3, .3)
m.boom(w("два")["a"] - .2, .6); m.steps(S["gang"] + .1, S["alarm"], .42, .26); m.heart(S["alarm"], S["road"], .62, .55); m.boom(w("молчала.")["a"], .7)
for q in np.arange(w("ста")["a"] - .3, w("ста")["a"] + .5, .08): m.clack(q, .16)
m.boom(w("пусты.")["a"], .9); m.hit(w("мусор")["a"], noise(.3, 500, 7000) * np.exp(-tl(.3) * 12), .3); m.stamp(w("мусор")["a"] + .05, .7); m.paper(S["bag"] + .05, .4); m.clack(w("надкусанный")["a"] + .1, .6)
m.heart(S["dna"], w("торговца.")["a"], .55, .7); m.stamp(w("торговца.")["a"] + .15, 1.); m.hit(w("десять")["a"], boom(1.2), .8); m.clack(w("десять")["a"] + .02, .9); m.ding(w("сих")["a"], 196, .2, 1.6)
mus = np.zeros(N)
def put(at, x, g): i = int(max(0, at) * SR); x = x[max(0, int(-at * SR)):][:max(0, N - i)]; mus[i:i + len(x)] += x * g
def one(n): y = load(Z + n + ".mp3"); return y / np.sqrt(np.convolve(y ** 2, np.ones(4800) / 4800, "same").max())
th = load(Z + "theme.mp3"); th = th / np.sqrt((th ** 2).mean()); put(0, fade(th[int(20 * SR):int((20 + TOT) * SR)], .3, 1.), .042)   # тёмное пианино
R, B, Tr, P, St = (one(n) for n in ("riser", "braam", "tremolo", "drop", "sting")); R = fade(R[:int(1.86 * SR)], .05, .03); hb = w("бутерброда.")["a"]
put(0, B, .13); put(hb, P, .2); put(S["gang"], fade(Tr[int(.4 * SR):int(4 * SR)], .6, .4), .05); put(S["road"] - 1.86, R, .07); put(S["road"], P, .15); tr = w("торговца.")["a"] + .1; put(tr - 1.86, R, .1); put(tr, B, .22); put(w("сих")["a"], St, .12)
duck = 1 - .45 * np.clip(np.convolve(np.abs(v), np.ones(9600) / 9600, "same") / .06, 0, 1); cut = np.interp(tt, [hb - .75, hb - .65, hb - .02, hb], [1, .12, .12, 1]) * np.interp(tt, [tr - .3, tr - .24, tr - .02, tr], [1, .15, .15, 1])
mix = np.tanh((m.vox * 1.15 + (m.bg + m.hits) * .42 + mus * duck * cut) * 1.05) * .9 * np.clip((TOT - tt) / .4, 0, 1)
with wave.open("out/mix.wav", "wb") as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((mix.T * 32000).astype("<i2").tobytes())
r = lambda x: round(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9), 1); print("голос", r(m.vox), "музыка", r(mus * duck), "шумы", r(m.hits * .42))
