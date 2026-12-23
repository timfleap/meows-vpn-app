"""Вторая часть: голоса с обработкой + шумы -> out/mix.wav. Инструменты — ../06-last-call/synth.py."""
import json, os, sys, wave
sys.path.insert(0, "../06-last-call")
from synth import *
OLD = "../06-last-call/voice/"
T = json.load(open("out/timing.json")); N = int(T["total"] * SR); tt = np.arange(N) / SR; vox, bg, hits = (np.zeros((2, N)) for _ in range(3)); L = T["lines"]; hush = np.ones(N)
S = {s["id"]: s["start"] for s in T["shots"]}; ids = list(S); E = {a: S[b] if b else T["total"] for a, b in zip(ids, ids[1:] + [None])}
own = lambda s: [l for l in L if l["shot"] == s]; W = lambda s, n, k: own(s)[n]["words"][k]["t"]; A = lambda s, n=0: own(s)[n]["start"]; Z = lambda s, n=0: own(s)[n]["end"]
def add(bus, at, x, v=1., pan=0.):
    i = int(max(0, at) * SR)
    if i < N: x = x[:N - i]; bus[0, i:i + len(x)] += x * v * min(1, 1 - pan); bus[1, i:i + len(x)] += x * v * min(1, 1 + pan)
def wide(bus, at, x, v, d=2.6, br=5000): add(bus, at, verb(x, d, br, 1), v, -1); add(bus, at, verb(x, d, br, 2), v, 1)
def bed(x, a, b, v, up=1., dn=.6): x = x * np.clip(np.arange(len(x)) / SR / up, 0, 1); n = int(dn * SR); x = x[:int((b - a) * SR)]; x[-n:] *= np.linspace(1, 0, n); add(bg, a, x, v)
def quiet(a, b, k=.97): global hush; hush = hush * (1 - k * np.clip((tt - a) * 12, 0, 1) * (tt < b))
def lvl(y, r=.15): return y * np.clip(r / np.sqrt(np.mean(y[np.abs(y) > .015] ** 2) + 1e-9), .3, 6)

# --- голоса. Файл реплики -> mp3; rec и child — запись Генри из первой части
F = {"narrator": "voice/narrator.mp3", "linda": "voice/linda.mp3", "sleuth": "voice/sleuth.mp3", "rec": OLD + "henry.mp3", "henry": OLD + "henry.mp3", "child": OLD + "henry.mp3", "it": OLD + "it.mp3"}
raw = {k: load(f) for k, f in F.items()}; low, sub, kid = pitch(F["it"], .8), pitch(F["it"], .55), pitch(F["henry"], 1.62); nlow, nsub = pitch(F["narrator"], .8), pitch(F["narrator"], .56)
for l in L:
    k, a, b = l["src"]; cut = lambda x: fade(x[int(a * SR):int(b * SR)], .01, .04); x = cut(raw[k]); at = l["start"]; fx = l["fx"]
    if fx == "n":
        x = lvl(x) + .5 * lvl(band(x, 60, 220), .05)
        if l["shot"] == "you":   # голос рассказчика на ходу становится чужим
            m = min(len(x), len(cut(nlow)), len(cut(nsub))); u = np.clip((np.arange(m) / SR + at - W("you", 0, 3)) / 1.6, 0, 1); y = np.tanh(2 * lvl(cut(nlow)[:m], .17)) * .6 + lvl(cut(nsub)[:m], .13) * .8; x = x[:m] * (1 - .75 * u) + y * u; wide(vox, at, y * u, .3, 3.2, 3000)
        add(vox, at, x); wide(vox, at, x, .10)
    elif fx == "l": x = lvl(x); add(vox, at, x); wide(vox, at, x, .06, 1)
    elif fx == "r": x = lvl(x) + .6 * lvl(band(x, 60, 200), .06); x = x * (1.9 if l["shot"] == "because" else 1); add(vox, at, x, 1, .15); wide(vox, at, x, .1, 1.4); l["shot"] == "because" and wide(vox, at, lvl(cut(pitch(F["sleuth"], .6)), .1), .5, 2.4)
    elif fx == "h": y = np.tanh(3.2 * lvl(band(x, 380, 3300), .16)) * .55; add(vox, at, lvl(y)); add(bg, at - .1, fade(noise(len(x) / SR + .3, 500, 4000), .05, .1), .03)
    elif fx == "p": y = lvl(np.tanh(3 * lvl(band(x, 420, 3400), .16)) * .5, .14); add(vox, at, y, 1, .3); wide(vox, at, y, .04, .8)
    elif fx == "child": y = lvl(cut(kid), .15); q = lvl(cut(pitch(F["henry"], .7)), .06); add(vox, at, y); add(vox, at + .02, q, 1, .4); wide(vox, at, y, .3, 3.4); v = verb(y[::-1], 1.8)[::-1]; add(vox, at + len(y) / SR - len(v) / SR, v, .2, -.4)
    else: y = lvl(cut(low), .17); z = lvl(cut(sub), .13); m = min(len(y), len(z)); add(vox, at, np.tanh(2 * y[:m]) * .6 + z[:m] * .8); wide(vox, at, y, .28, 3.2, 3000); v = verb(y[::-1], 1.6)[::-1]; add(vox, at + len(y) / SR - len(v) / SR, v, .22, -.3)

# --- фон: гул, дождь за окном, писк монитора
hum = lambda n: np.sin(2 * np.pi * 60 * tl(n)) + .4 * np.sin(2 * np.pi * 180 * tl(n)) + .5 * noise(n, 100, 700)
for a, b, f, v in ((0, S["wake"], 41, .22), (S["wake"], S["ward"], 36, .18), (S["ward"], S["found"], 39, .16), (S["found"], S["hour"], 37, .18), (S["hour"], S["no"], 34, .22), (S["no"], S["truth"], 41, .15), (S["truth"], S["why"], 38, .26), (S["why"], S["ring"], 36, .2), (A("ring"), S["hat"], 33, .22), (S["hat"], E["hat"] - 1.75, 31, .3), (W("empty", 0, 4), S["any"], 45, .13), (S["any"], S["you"], 38, .2), (S["you"], S["card"], 33, .3), (S["card"], T["total"], 33, .28)): bed(cluster(b - a, f), a, b, v, 1.2, .5)
for a, b, v in ((S["ward"], S["found"], .11), (S["found"], W("found", 0, 4), .07), (S["alive"], S["hour"], .05), (S["no"], S["play"], .05), (S["why"], S["ring"], .06), (S["hat"], E["hat"] - 1.75, .1)): bed(noise(b - a, 200, 5000), a, b, v, .15, .15); bed(hum(b - a), a, b, .02, .1, .1)
for a, b, g in ((S["ward"] + .3, S["found"], 1.), (S["alive"], S["hour"], .9), (S["no"], S["play"], .55), (S["why"], S["because"], .7), (S["ring"] + .4, S["who"], .8), (S["who"], S["hat"], .45), (S["hat"], E["hat"] - 1.8, .4)):   # монитор пищит чаще, когда страшнее
    for q in np.arange(a, b, g): add(hits, q, beep(1180, .08), .035, -.4)

# --- события
add(hits, 0, crack(3, .1), .5); bed(noise(5, 600, 6000), 0, S["wake"], .02, .1, .1); wide(hits, .15, boom(3), .7)
b = W("wake", 0, 6) - .3; q = S["wake"]; bed(np.sin(2 * np.pi * 990 * tl(9)), q, b, .05, .3, .02)
for u in (0, .6): add(hits, b + u, beep(1250, .16), .1); wide(hits, b + u, heart(), .6)
q = W("wake", 0, 7); wide(hits, q, boom(2.5), .7); add(hits, q, breath(1., 5000)[:int(.5 * SR)], .35); bed(strings(1.8, (1396, 1480, 1568), 1.1), q, E["wake"], .05, .05, .3)
wide(hits, S["ward"] + .5, thunder(), .45); q = W("ward", 0, 6); add(hits, q - .2, creak(1.4, 44), .5, .5); wide(hits, q + .9, boom(1.5), .4)
for i in range(3): wide(hits, W("ward", 0, 7) + .75 + i * .55, noise(.09, 60, 500) * np.exp(-tl(.09) * 40), .5, 1.2)
wide(hits, S["found"] + .3, thunder(), .3); q = W("found", 0, 4) - .15; wide(hits, q, boom(2.5), .6); [wide(hits, q + .5 + i * .8, beep(1900, .03), .12, 2.8) for i in range(3)]
q = W("hour", 0, 1); wide(hits, q, boom(2), .5)
for i in range(9): u = W("hour", 0, 2) + i * .35; u < E["hour"] and add(hits, u, crack(1, .01), .5, .3 * (-1) ** i)
for k in (5, 9): wide(hits, W("hour", 0, k), boom(1.8), .6)
for q in np.arange(S["no"], E["no"], .7): add(hits, q, heart(), .3)
add(hits, W("play", 0, 1) - .1, crack(2, .05), .8); bed(noise(9, 700, 6000), W("play", 0, 1), E["play"], .02, .1, .2); q = A("play", 2) - .5; bed(riser(.6), q - .6, q, .3, .1, .02); wide(hits, q, boom(3), .7); bed(strings(3.4, (1864, 1975, 2093), .97), q, E["play"], .035, .3, .4)
q = W("truth", 0, 3); u = W("truth", 0, 5)
for i in range(5): add(hits, q + (u - q) / 5 * i, crack(9, .2), .5, .3 * (-1) ** i)
wide(hits, W("truth", 0, 4), thunder(3), .7); wide(hits, u, boom(3), .55)
q = W("because", 0, 3); add(hits, q + .1, creak(1.2, 40), .45); wide(hits, q + .4, thunder(3), .6); bed(strings(1.7, (1244, 1318, 1396), 1.2), q, E["because"], .07, .4, .05)
q = S["ring"]; quiet(q - .04, q + .04, .9)
for i in range(2): u = q + .1 + i * 1.0; add(hits, u, fade(np.sign(np.sin(2 * np.pi * 150 * tl(.6))) * noise(.6, 80, 400), .01, .02), .16); [add(hits, u + p, fade(np.sin(2 * np.pi * f * tl(.14)), .004, .05), .11) for p, f in ((0, 1318), (.16, 1046), (.32, 1318))]
add(hits, A("ring") - .45, crack(2, .04), .5); q = W("ring", 0, 4); wide(hits, q, boom(3), .7); bed(strings(E["ring"] - q, (880, 932, 988), 1.15), q, E["ring"], .04, 2, .1)
for q in np.arange(q + .3, E["who"], .62): add(hits, q, heart(), .45)
for q in np.arange(S["who"], E["who"], 1.1): add(hits, q, breath(1., 4000), .1, .2)
q = S["hat"]; [(add(hits, q + u, crack(3, .05), .6), wide(hits, q + u, boom(1), .35)) for u in (.5, 1.6, 2.7)]; add(hits, q + .9, creak(1.9, 36), .5, .3); add(hits, q + 2.1, crack(12, .8), .5); [add(hits, q + 1. + i * .09, noise(.06, 2500, 9000) * np.exp(-tl(.06) * 50), .12, .5) for i in range(18)]
q = E["hat"] - 1.75; bed(riser(1.4), q - 1.4, q, .22, .3, .02); quiet(q - .04, q + .1, .99); p = q + .1; wide(hits, p, boom(3.5), 1.1); add(hits, p, strings(.95, (1396, 1480, 1661, 2217)), .4); hen = lambda k: pitch(F["henry"], k)[int(41.4 * SR):int(42.35 * SR)]; [add(hits, p, fade(np.tanh(4 * hen(k)), .003, .05), v, o) for k, v, o in ((1.6, .4, -.4), (.7, .5, .4))]; quiet(q + 1.05, S["empty"], .985)
bed(noise(6, 150, 1500), S["empty"], E["empty"], .012, .5, .3); q = W("empty", 0, 4); mur = np.tanh(3 * lvl(band(raw["henry"][int(2.6 * SR):int(6.2 * SR)][::-1], 420, 3200), .15)); add(hits, q, fade(mur, .3, .4), .16)
for i, (k, s) in enumerate((("henry", 5), ("linda", 2), ("sleuth", 5), ("narrator", 6), ("henry", 9))): add(hits, S["any"] + .2 + i * .45, fade(raw[k][int(s * SR):int((s + 1.2) * SR)][::-1], .2, .4), .2, (-.8, .8, -.4, .5, 0)[i])
for k in (5, 7): q = W("any", 0, k) - .1; wide(hits, q, boom(1.2), .45); [add(hits, q + p, fade(np.sin(2 * np.pi * f * tl(.14)), .004, .05), .1) for p, f in ((.1, 1318), (.26, 1046), (.42, 1318), (.7, 1318), (.86, 1046))]
q = W("you", 0, 3); wide(hits, q, boom(3), .6); [add(hits, u, heart(), .5) for u in np.arange(q, E["you"], .8)]; bed(riser(E["you"] - q), q, E["you"], .28, 1, .03)
q = S["card"]; wide(hits, q, boom(4), 1.); a, b = [int(x * SR) for x in json.load(open(OLD + "words.json"))["it"][6][1:]]
for k, (y, v) in enumerate(((low, .7), (sub, .7), (raw["it"], .25))): wide(hits, q + 4. + k * .03, fade(y[a:b + int(.1 * SR)], .02, .1), v); add(hits, q + 4. + k * .03, fade(y[a:b + int(.1 * SR)], .02, .1), v, (-.4, 0, .5)[k])

# --- сведение: фон прижимается под голосом, под репликой не ближе 9 дБ
n = int(.12 * SR) // 48; env = np.interp(np.arange(N), np.arange(len(vox[0][::48])) * 48, np.convolve(np.abs(vox).max(0)[::48], np.ones(n) / n, "same")); duck = 1 - .5 * np.minimum(1, env * 12); fon = bg * .95 + hits * .85
for l in L: i, j = int(l["start"] * SR), int(l["end"] * SR); p = lambda x: np.sqrt((x[:, i:j] ** 2).mean()) + 1e-9; r = p(vox * 1.15) / p(fon * duck); duck *= 1 - (1 - np.clip(r / 2.8, .25, 1)) * np.clip((tt - l["start"] + .15) / .15, 0, 1) * np.clip((l["end"] + .2 - tt) / .2, 0, 1)
mix = np.tanh((vox * 1.15 + fon * duck * hush) * 1.1) * .95
with wave.open("out/mix.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32000).astype("<i2").tobytes())
db = lambda x: round(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9), 1)
for s in ids: i, j = int(S[s] * SR), int(E[s] * SR); print(s, db(mix[:, i:j]), end="  ")
print()
if os.environ.get("CHECK"): [print(f'{l["start"]:6.1f} {l["fx"]:6} голос {db(vox[:, i:j] * 1.15)} разница {round(db(vox[:, i:j] * 1.15) - db((fon * duck * hush)[:, i:j]), 1)}') for l in L for i, j in [(int(l["start"] * SR), int(l["end"] * SR))]]
