"""Голоса ElevenLabs + шумы (../23-censor-2/fx.py) + музыка (score.py) -> out/mix.wav."""
import json, sys, wave
sys.path.append("../23-censor-2")
from fx import *
from score import build
D = json.load(open("out/timing.json")); TOT = D["total"]; N = int(TOT * SR); tt = np.arange(N) / SR; L = D["lines"]; S = {s["id"]: s["start"] for s in D["shots"]}; O = [s["id"] for s in D["shots"]]; E = lambda k: S[O[O.index(k) + 1]]
m = Mix(N); W = lambda i, j: L[i]["words"][j]["t"]; end = lambda i: L[i]["end"]
# --- голоса: рассказ у самого микрофона, разговор в тесной деревянной будке
raw = {"n": load("voice/tihon.mp3", "atempo=1.05"), "t": load("voice/tihon.mp3"), "l": load("voice/lev.mp3"), "g": load("voice/german.mp3")}; WET = {"n": (.03, .5), "t": (.07, .45), "l": (.07, .45), "g": (.08, .5)}
for l in L:
    who = l["who"]; _, a, b = l["src"]; a = max(0, a - .05); q0 = l["start"] - .05; x = lvl(fade(raw[who][int(a * SR):int((b + .05) * SR)], .008, .06))
    if who in "ng": m.add(m.vox, q0, .2 * lvl(band(x, 70, 230), .04))
    m.add(m.vox, q0, x); m.wide(m.vox, q0, x, *WET[who])
def keys(q, v=.12, n=3, f=2100): [m.ding(q + i * .045 + rng.random() * .02, f * (1 + .35 * rng.random()), v * (1 - i * .15), 15) for i in range(n)]
def train(a, b, v=.05): x = noise(b - a, 40, 420) * (.6 + .4 * np.abs(np.sin(tl(b - a) * 9))); m.add(m.bg, a, fade(x, .5, .8), v); [m.wood(q, .13, 45) for q in np.arange(a + .3, b - .3, .62)]
def fire(a, b, v=.1): m.add(m.bg, a, fade(noise(b - a, 60, 900) * (.6 + .4 * np.abs(noise(b - a, 1, 6))), .3, .3), v); [m.hit(q, crack(3, .05), .16 * rng.random()) for q in np.arange(a, b, .13)]
def grind(a, b, v=.09): t = tl(b - a); m.hit(a, fade(noise(b - a, 1800, 9000) * .6 + .4 * np.sign(np.sin(2 * np.pi * 310 * t + 3 * np.sin(t * 40))) * .3, .08, .12), v)
# --- фон: лампа гудит, вокзал за стенкой
m.add(m.bg, 0, fade(noise(TOT, 60, 300), .2, 1.), .012); train(S["out"], S["cramp"] + 1.); train(S["come"] - .6, S["glove"] + .5, .06); train(S["left"] + .4, S["mark"], .03)
fire(S["fire"], S["watch"] + .6)
for k in ("name", "six", "turn"): m.tick(S[k], E(k), .1)
# --- шумы по планам
m.whoosh(.02, .3, .3); m.stamp(.3, 1.1); m.wood(.32, .7, 70); m.paper(S["print"] + .3, .2); m.heart(S["eyes"] + .1, S["out"], .5, .8); m.whoosh(S["out"] - .15, .5, .25); m.ding(S["out"] + .35, 660, .1, 5)
grind(S["work"], E("work")); m.hit(S["cramp"] + 2.4, creak(.6, 80), .3); m.wood(S["cramp"] + 2.9, .4, 60)
for q in (.2, .5, .8, 1.05, 1.3): m.wood(S["drop"] + q, .3, 120); keys(S["drop"] + q, .13)
for k in ("bent", "ring", "three"): m.whoosh(S[k], .22, .16); keys(S[k] + .2, .1, 2 if k != "three" else 5)
m.ding(S["ring"] + .5, 1568, .1, 5); m.clack(S["glance"] + .55, .7); grind(S["mill"] + .1, E("mill") - .1); keys(E("mill"), .1); m.whoosh(S["secret"] + .65, .2, .1); keys(S["twin"] + .7, .16); m.ding(S["twin"] + 1.1, 1318, .12, 6); keys(S["give"] + .4, .14)
m.hit(S["wall"] + .25, creak(1.1, 50), .4); m.whoosh(S["wall"] + .3, 1., .2, 200, 1800)
for i in range(26): m.ding(S["wall"] + .5 + i * .13 + rng.random() * .08, 1700 + 2300 * rng.random(), .035, 11)
m.whoosh(S["many"], 1.6, .2, 300, 3000); m.whoosh(S["slam"] + .02, .26, .35); m.wood(S["slam"] + .28, 1.1, 40); m.boom(S["slam"] + .28, .9, 1.8)
for q in (.25, .5, .75, 1.15): m.wood(S["knock"] + q, .7, 62)
for q in np.arange(S["pick"] + .1, E("pick"), .23): m.clack(q, .3 + .2 * rng.random())
m.hit(S["pick"] + .2, breath(.7, 2600), .3); m.hit(S["pick"] + 1.6, breath(.7, 2600), .3); m.heart(S["pick"], S["watch"] + 1.4, .55, .6)
for q in np.arange(S["watch"], S["watch"] + 1.6, .2): m.wood(q, .22, 300)
keys(S["all"] + .9, .08, 4); m.clack(S["lev"] + .02, .8); m.hit(S["lev"], creak(.5, 90), .3); m.ding(S["lev"] + .12, 1760, .14, 6); m.steps(S["lev"] + .15, S["lev"] + .8, .28, .25); m.wood(S["kefir"] + .35, .6, 100); m.ding(S["kefir"] + .35, 1100, .1, 12); m.paper(S["kefir"] + .9, .16, .3); m.paper(S["kefir"] + 1.2, .16, .3); grind(S["boy"], E("boy"), .05)
m.wood(S["doors"], .9, 48); m.ding(S["doors"], 196, .3, 3); m.ding(S["doors"], 293, .2, 3)
for i in range(7): m.clack(S["town"] + .2 + i * .19, .16)
for i in range(4): m.wood(S["fri"] + i * .28 + .2, .3, 110); m.ding(S["fri"] + i * .28 + .2, 880 * 2 ** (i / 6), .09, 10)
for q in (.1, .4, .7, 1.): m.paper(S["wipe"] + q, .2, .26)
m.hit(S["come"], creak(.9, 55), .5); m.whoosh(S["come"] + .1, 1.2, .3, 200, 2500); m.steps(S["this"] + .1, S["this"] + 1.1, .5, .35); m.wood(S["glove"] + .35, .6, 70); m.paper(S["may"], .3); m.wood(S["may"] + .05, .5, 90)
m.paper(S["pay"] + 1.2, .4, .5); m.whoosh(S["take"] + .1, .3, .14); m.heart(S["knew"], S["inst"], .5, .85); m.ding(S["tooth"] + .5, 1568, .14, 6)
for i in range(4): m.clack(S["inst"] + .25 + i * .35, .3)
m.ding(S["nina1"] + .1, 1046, .08, 4); m.ding(S["nina1"] + .35, 1318, .07, 4); m.wind([(S["six"], E("six"))], .06); m.heart(S["nina2"], S["ok"], .62, .8); m.hit(S["vice"] + .5, creak(.8, 65), .35); m.ding(S["clock"] + .4, 1400, .09, 9); m.tick(S["clock"], E("clock"), .22)
m.hit(S["left"], creak(.28, 90), .35); m.wood(S["left"] + .3, .9, 50); keys(S["left"] + .34, .14, 6); m.steps(S["left"] + .5, S["left"] + 1.4, .42, .16); m.clack(S["lens"] + .55, .8); m.hit(S["lens"] + .1, breath(.6, 2200), .2)
for i in range(5): m.scratch(S["mark"] + i * .3, S["mark"] + i * .3 + .2, .13)
m.ding(S["mark"] + 2.1, 880, .14, 6); m.ding(S["mark"] + 3.7, 880, .14, 6); m.ding(S["mark"] + 3.95, 1108, .14, 6); m.whoosh(S["stolen"] + .1, .6, .16, 200, 1500); m.whoosh(S["turn"] + .5, 1.4, .1, 300, 1800)
m.ding(S["two"] - .02, 1760, .2, 7); m.ding(S["two"] + .1, 2093, .2, 7); m.boom(end(63) + .02, .9, 2.); m.heart(S["face"], S["open"], .55, .8); m.hit(S["open"] + .05, creak(1., 48), .5)
for i in range(16): m.ding(S["open"] + .4 + i * .12, 1700 + 2300 * rng.random(), .03, 11)
m.wind([(S["nobody"], S["title"])], .09); m.heart(S["nail"], S["title"] - .3, .85, .7); m.ding(S["nail"] + 1.4, 1244, .1, 3); m.clack(S["title"] + .1, 1.); keys(S["title"] + .15, .14, 4); m.wood(S["title"] + .75, .5, 60); m.wood(S["title"] + 1.25, .4, 70)
# --- сведение: под словами фон и музыка тише голоса
vox, fon = m.vox, m.bg + m.hits; theme, fx, PLAN = build(D, S, L, N); rms = lambda x: np.sqrt((x ** 2).mean()) + 1e-9
for l in L:
    i, j = int(l["start"] * SR), int(l["end"] * SR); v = rms(vox[0, i:j]); g = np.clip((tt - l["start"] + .16) / .12, 0, 1) * np.clip((l["end"] + .04 - tt) / .06, 0, 1)
    fon *= 1 - (1 - np.clip(v / rms(fon[:, i:j]) / 3.4, .1, 1)) * g; k = 1 - (1 - np.clip(v / rms((theme + fx)[i:j] / 1.2) / 2.6, .3, 1)) * g; theme *= k; fx *= k
mix = np.tanh((vox * 1.2 + fon * 1.2 + theme + fx) * 1.1) * .95 * np.clip((TOT - tt) / .4, 0, 1)
with wave.open("out/mix.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32000).astype("<i2").tobytes())
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); cut = lambda x, l: x[..., int(l["start"] * SR):int(l["end"] * SR)]
for name, z in (("фон", fon), ("музыка с эффектами", (theme + fx) / 1.2)): q = [db(cut(vox[0], l)) - db(cut(z, l)) for l in L]; print("голос минус %s, дБ: мин %.1f, реплика %d; среднее %.1f" % (name, min(q), int(np.argmin(q)), np.mean(q)))
