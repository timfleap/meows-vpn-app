"""Голоса + шумы по планам + музыка (score.py) -> out/mix.wav. Под каждым словом фон и музыка держатся ниже голоса; проверка в конце."""
import json, sys, wave
sys.path.append("../23-censor-2")
from fx import *
from score import build
from voice import loud, rms, speak
D = json.load(open("out/timing.json")); TOT = D["total"]; N = int(TOT * SR); tt = np.arange(N) / SR; L = D["lines"]; S = {s["id"]: s["start"] for s in D["shots"]}; O = [s["id"] for s in D["shots"]]; E = lambda k: S[O[O.index(k) + 1]] if k != O[-1] else TOT
m = Mix(N); end = lambda i: L[i]["end"]; gain = lambda *p: np.interp(tt, [a for a, _ in p], [b for _, b in p]); speak(m, D)
# --- фон места: дождь и мотор в начале (тихо), вода на кухне, камин, тиканье
R = noise(TOT + .1, 900, 9000)[:N]; low = band(R, 200, 1600) * 2.2; out = gain((0, 0), (S["ride"], 0), (S["ride"] + .1, .8), (S["pair"], .8), (S["pair"] + .05, .15), (S["rule"], .15), (S["rule"] + .05, .7), (S["hall"], .7), (S["hall"] + .1, .05), (S["behind"], .05), (S["dishes"], 0), (S["night"], 0), (S["night"] + .3, .12), (TOT, .2))
m.add(m.bg, 0, R * out, .035); m.add(m.bg, 0, low * out, .03); eng = np.sin(2 * np.pi * 47 * tt) + .5 * np.sin(2 * np.pi * 94 * tt); m.add(m.bg, 0, eng * gain((0, .25), (S["ride"], .3), (S["ride"] + .1, .8), (S["pair"], .7), (S["pair"] + .05, .3), (S["rule"], 0)), .03)
m.add(m.bg, S["dishes"], fade(noise(E("dishes") - S["dishes"], 600, 5200), .2, .4), .06)                     # кран
for q in np.arange(S["dishes"] + .1, E("dishes"), .45): m.hit(q, noise(.2, 1400, 6000) * np.sin(np.pi * tl(.2) / .2), .07); m.ding(q + .1, 2100 + 500 * rng.random(), .035, 22)
fire = noise(E("promise") - S["slit"], 120, 900); m.add(m.bg, S["slit"], fade(fire, .3, .3), .05)
for q in S["slit"] + np.sort(rng.random(26)) * (E("promise") - S["slit"]): m.hit(q, crack(1, .01), .25 * rng.random())
for a, b in (("forks", "lift"), ("fingers", "tray"), ("plaque", "strike"), ("empty", "slit")): m.tick(S[a] + .1, S[b], .14)
# --- шумы по планам
def storm(q, v): m.hit(q, crack(4, .05), v * .4); m.hit(q + .02, noise(2.4, 35, 320) * np.exp(-tl(2.4) * 2.2) * (1 + .5 * np.sin(tl(2.4) * 19)) * 2.2, v); m.boom(q, v * .8, 2.)
for q, v in ((.46, .5), (.98, .6)): m.wood(q, .3 * v, 75); m.paper(q, .5 * v, .22)
m.whoosh(S["ride"] - .06, .7, .25, 250, 4200); m.whoosh(S["drop"] + .1, .9, .16, 1500, 9000); storm(S["rule"] + .98, .25); storm(S["house"] + .1, .5)
for i in range(4): m.wood(S["hall"] + .12 + i * .4, .14, 150)
m.hit(S["her"] + .06, breath(.5, 2400), .3); m.heart(S["ribbon"] + .3, S["behind"] - .1, .62, .7); storm(S["behind"] + .1, .6); m.hit(S["turn"] - .3, breath(.4, 2600), .35)
for q in (.12, .62): m.wood(S["cane"] + q, .8, 95); m.wide(m.hits, S["cane"] + q, crack(2, .01), .3, 1.8)
m.whoosh(S["dishes"] - .12, .5, .25, 500, 6000); m.paper(S["offer"] + .1, .45, .5); m.paper(S["brother"] + .15, .3, .4); m.scratch(S["sign"] + .35, S["sign"] + 1.45, .3); m.ding(S["stone"] + .1, 1568, .14, 5); m.ding(S["stone"] + .2, 2349, .08, 6)
m.boom(S["table"], .6, 2.); m.ding(S["lady"] + .2, 2600, .05, 16); m.wood(S["forks"] + .3, .25, 220); m.ding(S["forks"] + .3, 3100, .12, 14); m.whoosh(S["lift"] + .9, 1.2, .12, 800, 5000); m.whoosh(S["fingers"] + .6, 1.8, .16, 1500, 8000); m.heart(S["fingers"] + .2, S["tray"], .55, .7)
h = S["tray"] + .3; m.clack(h, 1.4); m.wood(h, .9, 120)
for i in range(16): m.ding(h + abs(rng.normal(0, .13)), 1800 + 3600 * rng.random(), .16, 11)
for i in range(3): m.ding(h + .1 + i * .13, 640, .2, 7)
m.hit(S["ayshe"] - .02, breath(.5, 2500), .4); m.ding(S["blaze"] + .05, 1175, .16, 4); m.ding(S["blaze"] + .12, 1760, .12, 4); m.wood(S["out"] + .05, .8, 70); m.whoosh(S["real"] + 1.2, .5, .15, 900, 6000); m.boom(end(22), .6, 2.)
for i in range(6): m.wood(S["night"] + .1 + i * .44, .16, 150)
storm(S["night"] + .5, .35); m.hit(S["smear"] + .3, noise(.35, 300, 2600) * np.sin(np.pi * tl(.35) / .35), .25); m.scratch(S["birth"] + .4, S["birth"] + .8, .12); m.hit(S["wide"] + .1, breath(.6, 2300), .3)
for i in range(3):                                                                                              # полночь
    q = S["strike"] - .05 + i * 1.5; t = tl(3.); b = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, a, k in ((196, 1, 1.1), (392, .6, 1.8), (470, .5, 2.2), (588, .35, 3.), (1050, .2, 5.))); m.hit(q, b, .42 * .6 ** i); m.wide(m.hits, q, b, .1 * .6 ** i, 2.4)
m.paper(S["deal"] + .05, .4, .45); m.paper(S["page"] + .55, .55, .8); m.scratch(S["will"] + 1.1, S["will"] + 3.2, .1); m.hit(S["slit"] - .15, creak(.8, 62), .4); m.heart(S["eye"], S["promise"], .5, .8); m.hit(S["promise"] + 1.5, breath(.5, 2300), .3)
for i in range(7): m.wood(S["run"] - .1 + i * .17, .42, 120)
m.hit(S["run"], breath(.7, 2700), .35)
for i in range(6): m.clack(S["locked"] + .38 + i * .19, .8); m.ding(S["locked"] + .38 + i * .19, 1300 + 400 * rng.random(), .1, 16)
m.wood(S["locked"] + .3, .9, 55)
for i in range(4): m.whoosh(S["dying"] + .28 + i * .33, .3, .3, 300, 2600)
for q in (.95, 1.4): m.wood(S["dying"] + q, .4, 70)
m.hit(S["breath"] + .1, breath(.9, 1800), .3); m.heart(S["ask"] + .1, S["veilup"] + .5, .5, .8); storm(S["title"] - .05, .7); m.heart(S["title"] + 1.2, TOT - .8, .85, .45)
# --- сведение: под словами фон ниже голоса на 15 дБ, музыка — на 14
vox, fon = m.vox * 1.3, (m.bg + m.hits) * 1.05; mus, fx, PLAN = build(D, S, L, N); st = lambda x: np.sqrt(np.convolve(x ** 2, np.ones(4800) / 4800, "same"))
for l in L:
    i, j = int(l["start"] * SR), int(l["end"] * SR); v = min(loud(vox[0, int(w["t"] * SR):int(w["e"] * SR)]) for w in l["words"] if w["e"] - w["t"] > .05); g = np.clip((tt - l["start"] + .16) / .13, 0, 1) * np.clip((l["end"] + .06 - tt) / .1, 0, 1)
    for bus, d in ((fon, 15), (mus, 15), (fx, 17)): bus *= 1 - (1 - np.minimum(1, v / 10 ** (d / 20) / (np.percentile(st(np.atleast_2d(bus)[0, i:j]), 92) + 1e-9))) * g
fon = np.tanh(fon / .42) * .42; fx = np.tanh(fx / .34) * .34                        # удары не громче крика: иначе зритель убавит звук и потеряет голос
mix = np.tanh((vox + fon + mus + fx) * 1.05) * .95 * np.clip((TOT - tt) / .5, 0, 1)
with wave.open("out/mix.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32000).astype("<i2").tobytes())
db = lambda x: 20 * np.log10(x + 1e-9); bed = fon[0] + mus + fx; W = [(i, w["w"], db(loud(vox[0, int(w["t"] * SR):int(w["e"] * SR)])), db(rms(bed[int(w["t"] * SR):int(w["e"] * SR)]))) for i, l in enumerate(L) for w in l["words"] if w["e"] - w["t"] > .05]
print("слов", len(W), "| голос по словам: мин %.1f, медиана %.1f, макс %.1f дБ" % tuple(np.percentile([q[2] for q in W], (0, 50, 100)))); d = [q[2] - q[3] for q in W]; print("голос выше фона: мин %.1f, медиана %.1f дБ" % (min(d), np.median(d)))
print("начало:", *(f"{w} {v:.0f}/{v - b:+.0f}" for i, w, v, b in W if i < 2)); print("ближе всего к фону:", *(f"{i}:{w} {v - b:.0f}" for i, w, v, b in sorted(W, key=lambda q: q[2] - q[3])[:8]))
print("тише всех:", *(f"{i}:{w} {v:.0f}/{v - b:+.0f}" for i, w, v, b in sorted(W, key=lambda q: q[2])[:8]))
