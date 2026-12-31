"""python3 audio.py: голос + своя музыка + звуки -> out/mix.wav. Всё синтез, чужих записей нет."""
import json, sys, wave
sys.path[:0] = ["../23-censor-2"]
from fx import *
D = json.load(open("out/timing.json")); TOT = D["total"]; N = int(TOT * SR); S = {s["id"]: s["start"] for s in D["shots"]}; E = {s["id"]: s["end"] for s in D["shots"]}; Q = {s["id"]: s["lines"] for s in D["shots"]}; tt = np.arange(N) / SR; m = Mix(N)
W = lambda sh, w: next(x["t"] for l in D["lines"] for x in l["words"] if S[sh] <= x["t"] < E[sh] and x["w"].lower().startswith(w))
v = load("out/voice.wav")[:N]; v = np.pad(v, (0, N - len(v))); m.add(m.vox, 0, v)
def bed(a, b, vol, lo, hi, f=.4, k=.5): d = E[b] - S[a]; m.add(m.bg, S[a], fade(noise(d, lo, hi) * (1 - k + k * np.sin(tl(d) * f * 3.14) ** 2), .15, .2), vol)
def tone(q, f, d, vol, a=.02, r=.3, h=(1, .4, .2), wide=1): t = tl(d); x = fade(sum(np.sin(2 * np.pi * f * (i + 1) * t) * c for i, c in enumerate(h)), a, r); m.add(m.hits, q, x, vol); wide and m.wide(m.hits, q, x, vol * .4, 1.6, 4000)
def bellbox(q, f, vol): t = tl(1.6); x = (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 6) + .15 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12)) * np.exp(-t * 3.4); MU.append((q, x, vol))
MU = []; HZ = lambda n: 440 * 2 ** ((n - 69) / 12)
# своя колыбельная-считалка (ля минор): в детстве светло, в игре — медленно и низко
TUNE = [(0, 76), (1, 74), (2, 72), (3, 69), (4, 71), (5, 72), (6, 74), (8, 72), (9, 71), (10, 69), (11, 68), (12, 69), (14, 64)]
def tune(a, b, beat, tr, vol, stop=1e9):
    q = a
    while q < b:
        for k, n in TUNE:
            if q + k * beat < min(b, stop): bellbox(q + k * beat, HZ(n + tr), vol)
        q += 16 * beat
tune(S["yard"] + .2, E["yard3"], .3, 12, .11); tune(S["ask"], E["ask2"], .5, 0, .06); tune(S["still"], E["still"], .42, 0, .07); tune(S["ledger"], E["ruble"], .5, 0, .06); tune(S["fin"] + .4, E["fin"], .42, 0, .1)
def drone(a, b, n, vol, pul=0):   # тёмная подложка: две расстроенные пилы через мягкий срез
    d = E[b] - S[a]; t = tl(d); x = sum(np.sin(2 * np.pi * HZ(n) * r * t + p) / (1 + i * .7) for i, (r, p) in enumerate(((1, 0), (1.006, 1), (2.003, 2), (2.99, .4), (4.02, 1.3)))); x = np.tanh(x * .7) * (1 - pul * (.5 - .5 * np.sin(t * 2 * np.pi * 1.5) ** 6)); m.add(m.bg, S[a], fade(x, .8, .5), vol)
drone("hook", "hook2", 33, .5); drone("kitchen", "goon", 33, .22); drone("pocket", "stop", 31, .2); drone("call", "call3", 32, .34); drone("bus", "bus2", 31, .36); drone("hall", "ask2", 33, .26); drone("field", "smile", 29, .4); drone("panic", "gate", 32, .5, .6); drone("still", "go", 33, .3); drone("trip", "sleeve", 32, .42); drone("count", "split2", 31, .34); drone("ledger", "end", 33, .34)
def pulse(a, b, step, vol, n=45):   # маятник напряжения
    for i, q in enumerate(np.arange(a, b, step)): t = tl(.3); m.hit(q, np.sin(2 * np.pi * HZ(n + (0, 0, 3, 0, 0, 0, 1, 0)[i % 8]) * t) * np.exp(-t * 14) + .25 * noise(.3, 900, 5000) * np.exp(-t * 60), vol, (-.2, .2)[i % 2])
pulse(S["bus"], E["bus2"], .5, .16); pulse(S["rule"], E["smile"], .5, .16); pulse(S["panic"], E["gate"], .2, .24, 40); pulse(S["go"], E["go"], .3, .2); pulse(S["count"], E["split2"], .5, .15)
def gun(q, vol=1.): m.boom(q, .9 * vol, 1.8); m.hit(q, crack(4, .05), .7 * vol); m.wide(m.hits, q + .02, noise(1.3, 90, 1500) * np.exp(-tl(1.3) * 5), .5 * vol, 1.8, 1800)
def click(q, vol=.5): m.clack(q, vol); m.hit(q + .02, noise(.3, 60, 400) * np.exp(-tl(.3) * 12), vol * .6)
def ring(a, b, vol):   # механический звонок
    q = a
    while q < b: d = min(1.0, b - q); t = tl(d); x = sum(np.sin(2 * np.pi * f * t) * c for f, c in ((1180, 1), (1490, .8), (2960, .35), (3710, .2))) * (.35 + .65 * np.abs(np.sin(2 * np.pi * 13 * t))); m.add(m.hits, q, fade(x, .005, .12), vol); m.wide(m.hits, q, fade(x, .005, .12), vol * .4, 1.8, 5000); q += 1.7
def lampon(q, vol=.4): m.hit(q, crack(2, .03), vol); m.hit(q, fade(np.sign(np.sin(2 * np.pi * 100 * tl(.5))) * .3 + noise(.5, 2000, 6000) * .2, .01, .3), vol * .5)
def siren(q, vol, f=330, d=.7): t = tl(d); x = np.tanh(2 * np.sin(2 * np.pi * f * t)) * .6 + .3 * np.tanh(2 * np.sin(2 * np.pi * f * 1.26 * t)); m.wide(m.hits, q, fade(x, .01, .25), vol, 1.6, 3000)
bed("yard", "yard3", .1, 200, 1800); [m.steps(S["yard"] + .1, W("yard2", "стоп"), .5 + i * .07, .07) for i in range(2)]; bed("hook", "hook2", .26, 120, 900, .3)
m.stamp(S["hook"], .9); siren(S["hook"] + .02, .14, 110, 1.6); [gun(S["hook2"] + x, .5) for x in (.35, .8, 1.15, 1.6)]; lampon(S["title"] + .1, .7); m.boom(S["title"] + .1, .9, 2.2)
bed("kitchen", "goon", .06, 100, 500); m.tick(S["kitchen"], E["kitchen"], .2); [m.paper(S["kitchen"] + .3 + i * .16, .12) for i in range(9)]; [m.ding(q, 940, .035, 14) for q in np.arange(S["mom"] + .1, E["mom"], .95)]; [m.stamp(S["goon"] - .02 + x, .45) for x in (0, .2)]
bed("pocket", "call3", .26, 160, 1300, .3); [m.ding(S["pocket"] + .3 + i * .17, 3200 + i * 210, .035, 12) for i in range(6)]; ring(W("stop", "зазвонил") - .25, E["stop2"], .085); click(S["call"] - .02, .6); [m.add(m.bg, S["call"], fade(noise(E["call2"] - S["call"], 900, 3000), .05, .1), .05)]; m.boom(S["call"] + .05, .5, 2); m.boom(Q["call"][0][1] + .05, .7, 2); click(E["call3"] - .25, .4)
def engine(a, b, vol, f=38): d = E[b] - S[a]; t = tl(d); m.add(m.bg, S[a], fade(np.tanh(2 * np.sin(2 * np.pi * f * t + 2 * np.sin(2 * np.pi * 9 * t))) * .6 + noise(d, 40, 400) * .7, .8, .4), vol)
engine("bus", "bus2", .3); m.whoosh(S["bus"], 1.5, .25, 100, 1500); m.hit(S["bus"] + 1.55, noise(.6, 1500, 8000) * np.exp(-tl(.6) * 5), .2); m.stamp(S["bus2"] - .05, .5)
bed("hall", "ask2", .1, 60, 500, .2); [lampon(S["hall"] + x, .4) for x in (.02, .3, .55)]; siren(S["host"] - .05, .07, 440, .4); lampon(S["host"] + (E["host"] - S["host"]) * .37, .5); m.boom(S["host"] + (E["host"] - S["host"]) * .72, .7); m.boom(S["gosha"], .4)
bed("field", "cross", .3, 140, 1000, .3); m.stamp(S["field"], .6); m.steps(S["field"] + .3, E["field"], .33, .12); siren(S["rule"] - .05, .08, 440, .4); m.boom(W("rule", "«стоп"), .6)
r = Q["run"][0][1] - .45; [m.steps(S["run"] + i * .07, r, .33, .1) for i in range(4)]; m.stamp(r, .7); siren(r, .06, 196, .8); m.heart(r + .3, E["sneeze"] - .9, .62, .5); m.hit(S["sneeze"] + .55, breath(.6, 2600), .3); m.hit(S["sneeze"] + 1.15, noise(.28, 500, 6500) * np.exp(-tl(.28) * 11), .9); gun(S["sneeze"] + 1.75, 1.1); m.hit(S["sneeze"] + 2.1, boom(.5), .5)
lampon(S["board"] + (E["board"] - S["board"]) * .32, .7); q = S["board"] + (E["board"] - S["board"]) * .62; [lampon(x, .22) for x in np.arange(q, E["board"], .11)]
[gun(S["panic"] + x, .75) for x in (0, .62, 1.12, 1.62, 1.95, 2.2, 3.2, 3.75, 4.05, 4.3, 4.65)]; [lampon(S["panic"] + 2.7 + i * .06, .2) for i in range(8)]; m.run(S["panic"], E["gate"], .19, .16); siren(S["panic"], .07, 294, 5); [m.stamp(q, .3) for q in np.arange(S["gate"] + .05, E["gate"], .22)]
m.heart(S["still"] + .1, E["still"], .8, .65); [gun(S["still"] + x, .16) for x in (.5, 1.7, 3.1)]; siren(S["clock"] - .05, .08, 440, .4); m.tick(S["clock"], E["go"], .5); m.steps(S["go"], E["go"], .52, .16); r = Q["run2"][0][1] - .45; [m.steps(S["run2"] + i * .1, r, .42, .12) for i in range(2)]; m.stamp(r, .7); m.heart(r + .3, E["run2"], .6, .5)
k = S["trip"] + (E["trip"] - S["trip"]) * .56; m.steps(S["trip"], k, .5, .14); m.hit(k, noise(.6, 800, 5000) * np.exp(-tl(.6) * 6), .5); m.stamp(S["sleeve"], .5); m.heart(S["sleeve"] + .2, E["sleeve"], .55, .65); m.run(S["cross"], S["cross"] + (E["cross"] - S["cross"]) * .7, .26, .25); siren(S["cross"] + (E["cross"] - S["cross"]) * .75, .12, 247, 1.2)
d = E["count"] - S["count"]; [lampon(x, .14) for x in np.arange(S["count"], S["count"] + d * .6, .075)]; siren(S["split"] - .05, .07, 440, .4); [m.ding(x, 1900, .02, 20) for x in np.arange(S["split"] + .3, E["split"], .07)]; m.boom(W("split2", "два") - .05, 1., 2)
[m.ding(x, 1500, .02, 22) for x in np.arange(S["ledger"] + .4, E["ledger"] - .4, .1)]; lampon(S["ruble"], .7); m.boom(S["ruble"], .9, 2); bed("count", "end", .08, 60, 500, .2); m.boom(Q["end"][0][1] + .1, 1.1, 2.4); lampon(S["fin"] + .12, .6); lampon(S["fin"] + 1.4, .3)
import re   # звук каждого перехода берётся из src/cuts.js
def slam(q): m.stamp(q, 1.1); m.boom(q, .9, 1.8); t = tl(1.2); m.wide(m.hits, q, sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in ((187, 5), (311, 7), (523, 9), (1130, 14))) * .5, .4, 1.8, 3500); m.hit(q - .22, noise(.22, 120, 1800) * tl(.22) / .22, .4); m.hit(q + .08, creak(.4, 70), .22); m.hit(q + .08, noise(.4, 150, 1200) * np.exp(-tl(.4) * 5), .3)
def riser(q, d=.5): t = tl(d); m.hit(q - d, noise(d, 300, 6000) * (t / d) ** 3, .35)
for sh, k in re.findall(r"(\w+): '(\w+)'", re.search(r"CUTS = \{(.*?)\}", open("src/cuts.js").read())[1]):
    q = S[sh]
    if k == "gate": slam(q)
    if k == "lamp": click(q - .1, .7); lampon(q + .12, .5)
    if k == "beam": riser(q, .4); m.hit(q, fade(np.sign(np.sin(2 * np.pi * 55 * tl(.7))) * np.exp(-tl(.7) * 5), .005, .2), .3); m.boom(q, .5)
    if k == "guard": m.whoosh(q - .26, .55, .4, 80, 900); [m.stamp(q + x, .28) for x in (-.18, .2)]
    if k == "zoom": m.whoosh(q - .16, .3, .3, 250, 4500); m.boom(q, .45, 1)
    if k == "whip": m.whoosh(q - .14, .28, .34, 600, 7000)
k = S['yard2'] + (E['yard2'] - S['yard2']) * .85; m.boom(k, .8, 1.6); m.whoosh(k - .2, .3, .3, 200, 3000); m.stamp(S['yard2'] + (E['yard2'] - S['yard2']) * .46, .5); m.heart(S['yard2'] + (E['yard2'] - S['yard2']) * .5, k - .2, .5, .5)
mu = np.zeros((2, N))
for q, x, vol in MU: i = int(q * SR); x = x[:N - i]; mu[:, i:i + len(x)] += x * vol; [mu.__setitem__((c, slice(i + s, min(N, i + s + len(x)))), mu[c, i + s:i + s + len(x)] + x[:max(0, N - i - s)] * vol * .3) for c, s in ((0, 9000), (1, 14000))]
hush = np.ones(N)   # тишина перед словом «чихнул» и после «звонил»
for a, b in ((S["sneeze2"] + .02, E["sneeze2"] - .1),): hush *= np.interp(tt, [a, a + .4, b, b + .1], [1, .25, .25, 1])
en = np.convolve(np.abs(v), np.ones(9600) / 9600, "same"); duck = 1 - .55 * np.clip(en / .045, 0, 1)
back = (m.bg * .34 + np.tanh(m.hits * 1.05) * .5 * (.6 + .4 * duck) + mu * .9) * duck ** .6 * hush * np.interp(tt, [0, .05, TOT - .7, TOT], [0, 1, 1, 0]); G = np.zeros(N)   # под каждой репликой фон опускается ровно настолько, чтобы голос был громче на 10 дБ
for l in D["lines"]:
    a, b = int(l["start"] * SR), int(l["end"] * SR); d = 20 * np.log10(np.sqrt((v[a:b] ** 2).mean()) * 1.3 / (np.sqrt((back[:, a:b] ** 2).mean()) + 1e-9)); G = np.minimum(G, np.interp(tt, [l["start"] - .12, l["start"], l["end"], l["end"] + .15], [0, min(0, d - 10.5), min(0, d - 10.5), 0]))
back = back * 10 ** (G / 20); y = np.tanh((m.vox * 1.3 + back) * 1.1) * .87
pcm = (np.clip(y.T, -1, 1) * 32767).astype("<i2"); w = wave.open("out/mix.wav", "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes()); w.close()
for l in D["lines"]:
    a, b = int(l["start"] * SR), int(l["end"] * SR); d = 20 * np.log10(np.sqrt((v[a:b] ** 2).mean()) * 1.3 / (np.sqrt((back[0][a:b] ** 2).mean()) + 1e-9))
    if d < 9: print("тесно", round(d, 1), l["words"][0]["w"], l["start"])
print("пик", round(np.abs(y).max(), 2))
