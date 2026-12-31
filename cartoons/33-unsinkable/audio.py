"""python3 audio.py: голос + музыка (под словами тише) + море, гудки, удары -> out/mix.wav. Шумы — синтез."""
import json, sys, wave
sys.path[:0] = ["../23-censor-2"]
from fx import *
D = json.load(open("out/timing.json")); TOT = D["total"]; N = int(TOT * SR); S = {s["id"]: s["start"] for s in D["shots"]}; tt = np.arange(N) / SR; m = Mix(N); O = [s["id"] for s in D["shots"]] + ["end"]; S["end"] = TOT; W = [w for l in D["lines"] for w in l["words"]]
v = load("out/voice.wav")[:N]; v *= .17 / np.sqrt((v[np.abs(v) > .02] ** 2).mean()); m.add(m.vox, 0, v)
def bed(a, b, v, lo, hi, f=.55, k=.5): d = S[O[O.index(b) + 1]] - S[a]; m.add(m.bg, S[a], fade(noise(d, lo, hi) * (1 - k + k * np.sin(tl(d) * f * 6.28) ** 2), .15, .2), v)
bed("hook", "hook", .5, 70, 900, .4); bed("hook", "hook", .1, 2500, 9000, 1, .2); bed("liner", "live1", .2, 200, 2600); bed("night", "boat", .2, 120, 900, .3); bed("boat", "live2", .13, 200, 2200); bed("britannic", "britannic", .2, 200, 2600); bed("blast", "blast", .5, 60, 1500, 1, .2); bed("live3", "back", .2, 200, 2600); bed("name", "name", .14, 200, 2200)
def horn(q, v, f=98, d=1.3): t = tl(d); m.wide(m.hits, q, fade(np.tanh(1.6 * sum(np.sin(2 * np.pi * f * r * t) / (1 + i * .6) for i, r in enumerate((1, 1.26, 2, 3.01, 4.02)))) , .09, .4), v, 1.8, 2500)
def gull(q, v, f=1500): t = tl(.35); m.hit(q, glide(f + 700 * np.sin(np.pi * t / .35)) * np.sin(np.pi * t / .35) ** 2 * (.7 + .3 * np.sin(2 * np.pi * 11 * t)), v, .3)
def water(q, v, d=.9): m.hit(q, noise(d, 300, 7000) * np.exp(-tl(d) * 5), v); m.hit(q, boom(.7), v * .6)
def crash(q, v): m.boom(q, v, 2.2); m.hit(q, noise(1.6, 100, 4200) * np.exp(-tl(1.6) * 4), v * .7); m.hit(q + .08, creak(1.1, 55), v * .5); m.hit(q, crack(14, .5), v * .5)
m.hit(.25, thunder(3.), .5); m.hit(2.15, thunder(1.6), .3)
for i in range(3): m.stamp(.62 + i * .2, .32)
horn(S["liner"] + .1, .13); [gull(S[a] + b, .05, f) for a, b, f in (("liner", .9, 1500), ("liner", 1.25, 1650), ("deck", .8, 1450), ("deck", 2.1, 1600), ("britannic", 1.4, 1550), ("back", .5, 1500), ("back", 1.7, 1350), ("name", 3.6, 1500), ("name", 3.95, 1650))]
m.steps(S["deck"] + .1, S["ram"] - .1, .45, .09); [m.ding(S["deck"] + .3 + i * .45, 2900 + 200 * (i % 2), .025) for i in range(6)]; m.whoosh(S["ram"] + .55, .6, .25, 100, 1200); crash(S["ram"] + 1.12, .8); [m.ding(S["live1"] + i * .07, 3000, .04) for i in range(6)]
for s, q in (("live1", .12), ("live2", .18), ("live3", .72)): m.stamp(S[s] + q, .42)
horn(S["night"] + .15, .11, 82, 1.6); m.boom(S["titanic"], .4, 1.6); m.hit(S["boat"] + .1, creak(1.2, 60), .12); m.whoosh(S["boat"] + .95, .5, .13); m.hit(S["boat"] + 1.5, noise(.2, 200, 1800) * np.exp(-tl(.2) * 20), .3)
horn(S["britannic"] + .1, .1, 110); crash(S["blast"], 1.05); water(S["blast"] + .25, .4, 1.2)
a, b = S["screw"], S["live3"]; d = b - a; m.add(m.bg, a, fade(noise(d, 60, 1600) * (.35 + .65 * np.sin(tl(d) * 13.5) ** 2) * np.linspace(.7, 1, int(d * SR)), .05, .05), .55); m.whoosh(S["jump"] + .15, .9, .25); water(S["live3"], .75, 1.2); water(S["live3"] + .32, .5); m.hit(S["live3"] + .5, breath(.7), .13)
m.steps(S["back"] + .1, S["back"] + 1.35, .42, .12); m.stamp(W[65]["t"], .35); [m.ding(W[63]["t"] + i * .08, f, .05, 4) for i, f in enumerate((784, 988, 1175, 1568))]; horn(W[65]["e"] - .1, .12, 98, 1.5)
for i, s in enumerate(D["shots"]): i and s["id"] not in ("blast", "live1", "titanic", "jump", "live3") and m.whoosh(s["start"] - .12, .28, .1, 500, 5000)
mu = np.zeros(N); T = load("sound/theme.mp3")[:N]; mu[:len(T)] = T; mu *= np.interp(tt, [0, S["blast"] - .05, S["blast"], S["blast"] + .5, 30.6, 31.6, TOT - .7, TOT], [1, 1, .6, 1, 1.15, 2.6, 2.6, 0])
e = np.convolve(np.abs(v), np.ones(9600) / 9600, "same"); e = np.pad(e, (0, N - len(e))); duck = 1 - .5 * np.clip(e / .05, 0, 1)
y = m.vox * 1.25 + (m.bg * .36 + np.tanh(m.hits * 1.1) * .5) * (.55 + .45 * duck) + mu * .85 * duck; y = np.tanh(y * 1.15) * .85
pcm = (np.clip(y.T, -1, 1) * 32767).astype("<i2"); w = wave.open("out/mix.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
k = np.abs(v) > .02; o = (y - m.vox)[0][:len(v)]; print("голос громче остального, дБ:", round(20 * np.log10(np.sqrt((v[k] ** 2).mean()) * 1.25 / np.sqrt((((m.bg * .36 + np.tanh(m.hits * 1.1) * .5) * (.55 + .45 * duck) + mu * .85 * duck)[0][:len(v)][k] ** 2).mean())), 1), "пик", round(np.abs(y).max(), 2))
