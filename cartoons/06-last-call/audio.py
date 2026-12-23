"""Голоса с обработкой + шумы + музыка -> out/mix.wav (стерео). Время берётся из out/timing.json."""
import json, wave
import numpy as np
from synth import *

T = json.load(open("out/timing.json")); N = int(T["total"] * SR); tt = np.arange(N) / SR; vox, bg, hits = (np.zeros((2, N)) for _ in range(3)); L = T["lines"]
S = {s["id"]: s["start"] for s in T["shots"]}; ids = list(S); E = {a: S[b] if b else T["total"] for a, b in zip(ids, ids[1:] + [None])}
own = lambda s: [l for l in L if l["shot"] == s]; W = lambda s, n, k: own(s)[n]["words"][k]["t"]; A = lambda s, n=0: own(s)[n]["start"]
def add(bus, at, x, v=1., pan=0.):
    i = int(max(0, at) * SR)
    if i < N: x = x[:N - i]; bus[0, i:i + len(x)] += x * v * min(1, 1 - pan); bus[1, i:i + len(x)] += x * v * min(1, 1 + pan)
def wide(bus, at, x, v, d=2.6, br=5000): add(bus, at, verb(x, d, br, 1), v, -1); add(bus, at, verb(x, d, br, 2), v, 1)
def bed(x, a, b, v, up=1., dn=.6, bus=bg): x = x * np.clip(np.arange(len(x)) / SR / up, 0, 1); n = int(dn * SR); x[-n:] *= np.linspace(1, 0, n); add(bus, a, x[:int((b - a) * SR)], v)

# --- голоса
raw = {k: load(f"voice/{k}.mp3") for k in ("narrator", "linda", "henry", "it", "radio")}; low, sub = pitch("voice/it.mp3", .8), pitch("voice/it.mp3", .55)
for l in L:
    k, a, b = l["src"]; cut = lambda x: fade(x[int(max(0, a) * SR):int(b * SR)], .008, .03); x = cut(raw[k]); at = l["start"] - .04 + max(0, -a); lvl = lambda y, r=.15: y * np.clip(r / np.sqrt(np.mean(y[np.abs(y) > .015] ** 2) + 1e-9), .3, 6)
    if l["who"] == "n": x = lvl(x) + .5 * lvl(band(x, 60, 220), .05); add(vox, at, x); wide(vox, at, x, .10)
    elif l["who"] == "l": x = lvl(x); add(vox, at, x); wide(vox, at, x, .05, 1)
    elif l["who"] == "h" and len(l["words"]) == 1:   # крик: сам крик + выше + ниже + искажение
        y = lvl(x, .3); y = np.tanh(3 * y); add(hits, at, y, .5); add(hits, at, lvl(cut(pitch("voice/henry.mp3", 1.3)), .2), .5, -.6); add(hits, at, lvl(cut(pitch("voice/henry.mp3", .7)), .25), .7, .6); wide(hits, at, y, .35, 3)
    elif l["who"] == "h": see = l["shot"] in ("help", "hide", "eye"); ph = np.tanh(3.2 * lvl(band(x, 380, 3300), .16)) * .55; add(vox, at, lvl(ph, .15) * (.6 if see else 1) + (lvl(x) * .55 if see else 0)); wide(vox, at, ph, .07, 1.6); add(bg, at - .1, fade(noise(len(x) / SR + .3, 500, 3500) * (rng.random(int((len(x) / SR + .3) * SR)) > .5), .05, .1), .012)
    elif l["who"] == "d": y = lvl(cut(low), .17); z = lvl(cut(sub), .13); m = min(len(y), len(z)); y, z = y[:m], z[:m]; add(vox, at, np.tanh(2 * y) * .6 + z * .8); add(vox, at, lvl(x, .05), 1, .5); wide(vox, at, y, .25, 3.2, 3000); q = verb(y[::-1], 1.6)[::-1]; add(vox, at + len(y) / SR - len(q) / SR, q, .22, -.3)
    else: add(vox, at, lvl(np.tanh(6 * lvl(band(x, 500, 2800), .2)) * .4 + .05 * noise(len(x) / SR, 600, 3000)[:len(x)], .13)); add(hits, at - .16, fade(noise(.12, 800, 4000)), .2); add(hits, at + len(x) / SR, fade(noise(.2, 800, 4000)), .2)

# --- дождь, гром, гул помещений
for s, v in (("city", .13), ("church", .13), ("after", .08)): bed(noise(E[s] - S[s], 300, 9000), S[s], E[s], v, .3, .3); bed(noise(E[s] - S[s], 40, 220), S[s], E[s], v * .9, .3, .3)
q = W("rite", 0, 3) - .15; bed(noise(E["rite"] - q, 300, 9000), q, E["rite"], .12, .2, .3); wide(hits, S["city"] + .35, thunder(), .5); wide(hits, W("city", 0, 5), thunder(), .4); wide(hits, S["church"] + .25, thunder(), .5); wide(hits, W("church", 0, 6), thunder(), .45)
for s in ("desk", "pick", "where", "tense", "ask", "dead", "name", "map", "lights", "radio"): n = E[s] - S[s]; bed(np.sin(2 * np.pi * 60 * tl(n)) + .4 * np.sin(2 * np.pi * 180 * tl(n)) + .5 * noise(n, 100, 700), S[s], E[s] - (3.2 if s == "lights" else 0), .02, .1, .1)
for a, b, f, v in ((S["city"], S["pick"], 41, .16), (S["help"], S["where"], 46, .16), (S["church"], S["rite"], 41, .2), (S["rite"], S["walls"], 49, .17), (S["walls"], S["straps"], 37, .24), (S["straps"], S["hide"], 41, .15), (S["hide"], A("eye"), 38, .24), (S["smile"], S["lights"] + 2.5, 35, .26), (S["after"], S["call"], 41, .2)): bed(cluster(b - a, f), a, b, v, 1.2, .5)

# --- события
for q in (S["desk"] + .1, S["desk"] + 2.2): add(hits, q, ring(), .13)
add(hits, A("pick") - .35, crack(2, .05), .4); add(hits, S["where"] + .1, beep(1400), .06); [add(hits, S["where"] + .5 + i * .8, beep(880, .07), .05) for i in range(3)]
for i, q in enumerate(np.arange(S["help"], E["help"], 1.25)): add(hits, q, breath(), .07, .2)
bell = lambda f: sum(np.sin(2 * np.pi * f * k * tl(5)) * np.exp(-tl(5) * d) * a for k, a, d in ((1, 1, .8), (2.02, .6, 1.1), (2.74, .45, 1.5), (4.1, .2, 2.4))); wide(hits, S["church"] + .1, bell(98), .2, 3); wide(hits, S["church"] + 3.2, bell(98), .16, 3)
add(hits, S["bed"] + .3, creak(1.6, 45), .22, -.5); q = W("bed", 0, 5); wide(hits, q, np.concatenate([raw["henry"][int(9.7 * SR):int(12.8 * SR)][::-1], np.zeros(10)]), .5, 2.5)   # чужие голоса: реплика задом наперёд
for i, k in enumerate((.6, .75, 1.35, 1.6)): add(hits, q + .1 + i * .13, fade(pitch("voice/henry.mp3", k)[int(11.1 * SR):int(12.8 * SR)], .1, .3), .34, (-.9, .8, -.5, .9)[i])
bed(strings(E["bed"] - q, up=1.12), q, E["bed"], .05, 1.6, .05)
for i in range(9): add(hits, S["rite"] + .1 + i * .19, creak(.17, 95), .13, .3)
add(hits, S["rite"], fade(pitch("voice/linda.mp3", .6)[int(15.1 * SR):int(17.2 * SR)][::-1], .05, .2), .22, .4); q = W("rite", 0, 7); wide(hits, q, boom(2), .35); wide(hits, q + .1, fade(raw["henry"][int(41.36 * SR):int(42.9 * SR)], .02, .3), .14, 3, 900); add(hits, W("rite", 0, 10), boom(1.2), .25)
add(hits, S["walls"] + .05, creak(1.7, 38), .6, -.3); add(hits, S["walls"] + .1, creak(1.5, 52), .35, .4)
for k, v in ((4, .5), (5, .5), (6, .55)): wide(hits, W("walls", 0, k) - .08, boom(2), v); add(hits, W("walls", 0, k) - .08, crack(5, .2), .4)
q = W("walls", 0, 7); wide(hits, q - .02, thunder(3), .9); bed(strings(1.9), q, q + 1.9, .15, .02, 1.); wide(hits, q, boom(3.5), .7)
for i in range(5): add(hits, A("straps", 1) - .1 + i * .62, creak(.5, 60 + 12 * (i % 2)), .2, .7 * (-1) ** i)
add(hits, S["hide"], boom(1.2), .45); add(hits, S["hide"] + .05, crack(4, .1), .5)
for q in np.arange(S["hide"] + .8, A("eye", 1) - 1.0, 1.05): k = np.clip((q - S["hide"]) / 20, 0, 1); add(hits, q, heart(), .22 + .4 * k); 
for q in np.arange(S["slot"], S["eye"], 1.35): add(hits, q, breath(1.2, 2400), .05, -.2)
a, b = S["turn"] + .75, W("turn", 0, 4)
for i in range(5): add(hits, a + (b - a) / 5 * i, crack(9, .2), .75, .3 * (-1) ** i); add(hits, a + (b - a) / 5 * i, creak(.25, 48), .3)
wide(hits, b, boom(3), .75); bed(strings(1.4, (1864, 1975, 2093)), b, E["turn"], .11, .02, .2)
a = S["ceil"] + .45
for i in range(26): q = a + i * .125; k = i / 26; q < E["ceil"] and (add(hits, q, crack(3, .04), .25 + .5 * k, .7 * (-1) ** i), add(hits, q, noise(.05, 80, 500) * np.exp(-tl(.05) * 60), .3 + .5 * k, .6 * (-1) ** i))
bed(riser(E["ceil"] - a), a, E["ceil"], .22, .3, .04); add(hits, a + .3, fade(pitch("voice/henry.mp3", .5)[int(41.4 * SR):int(43 * SR)], .3, .4), .16)
q = A("eye", 1); hush = 1 - .97 * (np.clip((tt - q + 2.3) * 2, 0, 1) * (tt < q - .03)); add(vox, q - .66, crack(3, .05), .3)   # перед криком — тишина и один мокрый щелчок
wide(hits, q, boom(3.5), 1.1); add(hits, q, strings(1.9, (1396, 1480, 1568, 1661, 2217)), .4); add(hits, q, fade(noise(1.9, 300, 9000), .001, .1), .3)
q = E["eye"]; add(hits, S["dead"] + .45, fade(np.sin(2 * np.pi * 1000 * tl(.85)), .01, .02), .07)
wide(hits, S["smile"], boom(2.5), .5); q = A("smile", 1); bed(riser(.9), q - .9, q, .3, .1, .02); wide(hits, q, boom(3), .6); [add(hits, S["name"] + i * .8, heart(), .5) for i in range(4)]
a, b = W("map", 0, 4) - .3, E["map"]
for i, q in enumerate(a + (b - a) * (1 - (1 - np.linspace(0, .97, 15)) ** 1.6)): add(hits, q, beep(980 + 25 * i, .09), .09 + .006 * i)
bed(riser(b - a), a, b, .2, .5, .05)
for i, q in enumerate((.5, 1.15, 1.8, 2.5)): wide(hits, S["lights"] + q, boom(1.5), .45 + .12 * i); add(hits, S["lights"] + q, crack(3, .05), .7)
q = E["lights"] - 1.35; add(hits, A("lights") - 1.1, breath(1.3, 1800), .16, .8); add(hits, S["lights"] + 2.9, creak(2.2, 33), .4, .3); p = q + .16; wide(hits, p, boom(3), 1.1); add(hits, p, strings(.8, (1661, 1760, 1864, 2349)), .42); add(hits, p, fade(np.tanh(4 * raw["linda"][int(16.2 * SR):int(17.0 * SR)]), .01, .1), .2); add(hits, p, fade(np.tanh(5 * pitch("voice/henry.mp3", 1.6)[int(41.4 * SR):int(42.2 * SR)]), .005, .05), .4)
hush *= 1 - .98 * (np.clip((tt - q + .02) * 40, 0, 1) * (tt < p - .005)); hush *= 1 - .99 * (np.clip((tt - q - .97) * 60, 0, 1) * (tt < S["radio"]))
for i in range(5): t = tl(.6); add(hits, S["radio"] + .1 + i * .82, fade(glide(620 + 260 * np.sin(2 * np.pi * t / 1.2)), .03, .1), .07, .5)
for i in range(4): add(hits, S["radio"] + .3 + i * 1.3, creak(.6, 80), .1, -.4)
t = tl(4); add(hits, S["after"] + .1, band(glide(700 + 250 * np.sin(2 * np.pi * .7 * t)), 300, 1500) * np.exp(-t * .5), .035, -.6); wide(hits, A("after", 1), boom(3), .5)
[add(hits, S["line"] + .2 + i, beep(1000, .06), .06) for i in range(5)]; q = W("line", 0, 5); wide(hits, q, boom(3), .6); add(hits, q + .5, breath(1.4, 2000), .14, .7)
q = S["call"]; hush *= 1 - .9 * (np.clip((tt - q + .1) * 10, 0, 1) * (tt < q + .05)); mel = [(0, 1318), (.16, 1046), (.32, 1318), (.48, 1568), (.8, 1318), (.96, 1046)]
for r in range(2): [add(hits, q + .1 + r * 2 + a, fade(np.sin(2 * np.pi * f * tl(.16)) + .3 * np.sin(4 * np.pi * f * tl(.16)), .004, .05), .13) for a, f in mel]; add(hits, q + .1 + r * 2, fade(np.sign(np.sin(2 * np.pi * 150 * tl(1.))) * noise(1., 80, 400), .01, .02), .14)
p = S["next"] - .5; wide(hits, p, boom(.5), 1.); add(hits, p, fade(strings(.2, (1661, 1760, 1864)), .001, .02), .45); hush *= 1 - .97 * ((tt > p + .22) & (tt < S["next"] + .85))
# концовка: ровный тон, удар сердца, глаза, титр и шёпот (моменты — из src/next.js)
q = S["next"]; add(hits, q + .9, fade(np.sin(2 * np.pi * 990 * tl(2.6)), .3, .02), .06); bed(cluster(5.4, 36), q + .9, q + 6.3, .2, 1.5, .1)
for b in (3.5, 4.15): add(hits, q + b, beep(1250, .16), .12); wide(hits, q + b, heart(), .7)
wide(hits, q + 4.75, boom(3), .9); add(hits, q + 4.75, breath(1.0, 5000)[:int(.5 * SR)], .5); bed(strings(1.5, (1396, 1480, 1568), 1.25), q + 4.75, q + 6.25, .13, .02, .05); bed(riser(1.4), q + 4.9, q + 6.3, .3, .1, .03)
wide(hits, q + 6.3, boom(4), 1.); bed(cluster(4.3, 33), q + 6.3, T["total"], .3, .3, 1.2); a, b = [int(x * SR) for x in json.load(open("voice/words.json"))["it"][6][1:]]
for k, (y, v) in enumerate(((low, .7), (sub, .7), (raw["it"], .25))): wide(hits, q + 8.6 + k * .03, fade(y[a:b + int(.1 * SR)], .02, .1), v); add(hits, q + 8.6 + k * .03, fade(y[a:b + int(.1 * SR)], .02, .1), v, (-.4, 0, .5)[k])

# --- сведение
k = int(.12 * SR); env = np.convolve(np.abs(vox).max(0)[::48], np.ones(k // 48) / (k // 48), "same"); env = np.interp(np.arange(N), np.arange(len(env)) * 48, env); duck = 1 - .5 * np.minimum(1, env * 12)
for l in L:   # под каждой репликой фон не ближе 9 дБ к голосу
    i, j = int(l["start"] * SR), int(l["end"] * SR); p = lambda x: np.sqrt((x[:, i:j] ** 2).mean()) + 1e-9; r = p(vox * 1.15) / p((bg * .95 + hits * .85) * duck)
    if l["who"] != "h" or len(l["words"]) > 1: duck *= 1 - (1 - np.clip(r / 2.8, .25, 1)) * np.clip((tt - l["start"] + .15) / .15, 0, 1) * np.clip((l["end"] + .2 - tt) / .2, 0, 1)
mix = (vox * 1.15 + (bg * .95 + hits * .85) * duck) * np.where(np.abs(vox).max(0) > 1e-4, np.maximum(hush, .9), hush); mix = np.tanh(mix * 1.1) * .95
with wave.open("out/mix.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32000).astype("<i2").tobytes())
db = lambda x: round(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9), 1); m = env > .02; print("голос", db(vox[:, m] * 1.15), "фон под голосом", db(((bg * .95 + hits * .85) * duck)[:, m]))
for s in ids: i, j = int(S[s] * SR), int(E[s] * SR); print(s, db(mix[:, i:j]), end="  ")
if __import__("os").environ.get("CHECK"):   # разборчивость: голос против фона по каждой реплике
    b = (bg * .95 + hits * .85) * duck; print()
    for l in L: i, j = int(l["start"] * SR), int(l["end"] * SR); v = db(vox[:, i:j] * 1.15); f = db(b[:, i:j]); print(f'{l["start"]:6.1f} {l["who"]} голос {v} фон {f} разница {round(v - f, 1)}', l["words"][0]["w"])
