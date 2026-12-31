"""python3 audio.py: голос + музыка (под словами тише) + море, гудки, удары -> out/mix.wav. Шумы — синтез."""
import json, sys, wave
sys.path[:0] = ["../23-censor-2"]
from fx import *
D = json.load(open("out/timing.json")); TOT = D["total"]; N = int(TOT * SR); S = {s["id"]: s["start"] for s in D["shots"]}; tt = np.arange(N) / SR; m = Mix(N); O = [s["id"] for s in D["shots"]] + ["end"]; S["end"] = TOT; W = [w for l in D["lines"] for w in l["words"]]
v = load("out/voice.wav")[:N]; v *= .17 / np.sqrt((v[np.abs(v) > .02] ** 2).mean()); m.add(m.vox, 0, v)
def bed(a, b, v, lo, hi, f=.55, k=.5): d = S[O[O.index(b) + 1]] - S[a]; m.add(m.bg, S[a], fade(noise(d, lo, hi) * (1 - k + k * np.sin(tl(d) * f * 6.28) ** 2), .15, .2), v)
bed("key", "key", .3, 70, 900, .3); bed("dock", "off", .2, 200, 2600); bed("pocket", "pocket", .14, 200, 2200); bed("sail", "sail", .2, 200, 2600); bed("night", "nest", .24, 100, 900, .3); bed("night", "eyes", .1, 900, 3800, .35, .8); bed("berg", "hit", .4, 70, 1500, .8, .3); bed("miss", "miss", .22, 200, 2200); bed("name", "name", .14, 200, 2200)
def horn(q, v, f=98, d=1.3): t = tl(d); m.wide(m.hits, q, fade(np.tanh(1.6 * sum(np.sin(2 * np.pi * f * r * t) / (1 + i * .6) for i, r in enumerate((1, 1.26, 2, 3.01, 4.02)))) , .09, .4), v, 1.8, 2500)
def gull(q, v, f=1500): t = tl(.35); m.hit(q, glide(f + 700 * np.sin(np.pi * t / .35)) * np.sin(np.pi * t / .35) ** 2 * (.7 + .3 * np.sin(2 * np.pi * 11 * t)), v, .3)
def water(q, v, d=.9): m.hit(q, noise(d, 300, 7000) * np.exp(-tl(d) * 5), v); m.hit(q, boom(.7), v * .6)
def crash(q, v): m.boom(q, v, 2.2); m.hit(q, noise(1.6, 100, 4200) * np.exp(-tl(1.6) * 4), v * .7); m.hit(q + .08, creak(1.1, 55), v * .5); m.hit(q, crack(14, .5), v * .5)
def bell(q, v): [m.wide(m.hits, q, np.sin(2 * np.pi * 620 * r * tl(1.6)) * np.exp(-tl(1.6) * (2.4 + i)) / (1 + i * .5), v, 1.4, 7000) for i, r in enumerate((1, 2.4, 3.9, 5.2))]
def keys(q, v): [m.ding(q + d, f, v * k, 9) for d, f, k in ((0, 4100, 1), (.05, 5300, .7), (.13, 4600, .8), (.2, 6100, .4))]
m.boom(0, .3, 1.8); keys(.12, .06); keys(W[3]["t"], .05); horn(S["dock"] + .1, .12); [gull(S[a] + b, .05, f) for a, b, f in (("dock", .9, 1500), ("dock", 1.3, 1650), ("off", .4, 1450), ("sail", .7, 1550), ("name", 1.6, 1500))]
m.stamp(S["order"] + .35, .28); m.hit(S["order"] + 1.3, noise(.25, 1500, 7000) * np.exp(-tl(.25) * 12), .12); m.steps(S["off"] + .05, S["pocket"] - .1, .44, .13); keys(W[26]["t"] - .05, .07); m.stamp(S["locker"] + .3, .3); m.hit(S["locker"] + .42, crack(9, .3), .3); keys(S["locker"] + .5, .04); horn(S["sail"] + .15, .11, 88, 1.5)
m.hit(S["nest"] + .3, creak(1.2, 60), .12); m.hit(S["eyes"] + .25, breath(.7), .13); [bell(S["berg"] + .02 + i * .24, .16) for i in range(3)]; crash(S["hit"] - .24, .85); water(S["hit"] + .62, .4, 1.2)
m.stamp(S["court"] + .1, .3); m.whoosh(S["miss"] + .25, 1, .16, 100, 1400); horn(S["miss"] + .4, .07, 98, 1.1); [m.ding(W[62]["t"] + i * .08, f, .05, 4) for i, f in enumerate((784, 988, 1175, 1568))]; m.stamp(W[63]["t"], .35); keys(W[66]["t"], .05); m.stamp(W[69]["t"] - .1, .6); m.stamp(W[69]["t"] + .12, .2)
for i, s in enumerate(D["shots"]): i and s["id"] not in ("berg", "hit", "eyes", "yes", "howmuch") and m.whoosh(s["start"] - .12, .28, .1, 500, 5000)
mu = np.zeros(N); T = load("sound/theme.mp3")[:N]; mu[:len(T)] = T; mu *= np.interp(tt, [0, S["berg"], S["hit"], S["court"] + .4, 29, 30.5, TOT - .5, TOT], [1.15, 1.35, .7, 1, .9, .6, .6, 0])
q = next(w for w in W if w["w"].startswith("Поздно")); hush = np.interp(tt, [q["t"] - .1, q["t"] - .02, q["e"], q["e"] + .15], [1, .22, .22, 1]); m.hits *= hush; m.bg *= hush; mu *= .5 + .5 * hush  # удар звучит до и после слова, не поверх
e = np.convolve(np.abs(v), np.ones(9600) / 9600, "same"); e = np.pad(e, (0, N - len(e))); duck = 1 - .5 * np.clip(e / .05, 0, 1)
y = m.vox * 1.25 + (m.bg * .36 + np.tanh(m.hits * 1.1) * .5) * (.55 + .45 * duck) + mu * .85 * duck; y = np.tanh(y * 1.15) * .85
pcm = (np.clip(y.T, -1, 1) * 32767).astype("<i2"); w = wave.open("out/mix.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
k = np.abs(v) > .02; o = (y - m.vox)[0][:len(v)]; print("голос громче остального, дБ:", round(20 * np.log10(np.sqrt((v[k] ** 2).mean()) * 1.25 / np.sqrt((((m.bg * .36 + np.tanh(m.hits * 1.1) * .5) * (.55 + .45 * duck) + mu * .85 * duck)[0][:len(v)][k] ** 2).mean())), 1), "пик", round(np.abs(y).max(), 2))
