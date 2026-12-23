"""Музыка и шумы синтезом + голос -> out/mix.wav. Чужих сэмплов нет."""
import json, wave
import numpy as np

SR = 48000
T = json.load(open("out/timing.json")); N = int(T["total"] * SR); tt = np.arange(N) / SR
S = {s["id"]: s["start"] for s in T["shots"]}; E = {a["id"]: b["start"] for a, b in zip(T["shots"], T["shots"][1:])}
L = lambda shot, n: [l["start"] for l in T["lines"] if S[shot] - .05 <= l["start"] < E[shot] - .05][n]
W = lambda shot, n, k: [l["words"] for l in T["lines"] if S[shot] - .05 <= l["start"] < E[shot] - .05][n][k]
rng = np.random.default_rng(3); mix = np.zeros(N); mus = np.zeros(N)
with wave.open("out/voice.wav") as w:
    voice = np.frombuffer(w.readframes(w.getnframes()), "<i2") / 32768
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]

def smooth(x, n): c = np.cumsum(np.insert(x, 0, 0)); y = (c[n:] - c[:-n]) / n; return np.pad(y, (n // 2, len(x) - len(y) - n // 2))
def norm(x): return x / (np.abs(x).max() + 1e-9)
def tl(d): return np.arange(int(d * SR)) / SR
def noise(d, n=1): x = rng.standard_normal(int(d * SR)); return norm(smooth(x, n)) if n > 1 else norm(x)
def add(at, x, v=1., bus=None):
    b = mix if bus is None else bus; i = int(max(0, at) * SR)
    if i < N: x = x[:N - i]; b[i:i + len(x)] += x * v
def sweep(f0, f1, d, dec=0.): t = tl(d); f = f0 * (f1 / f0) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * dec) * np.minimum(1, t * 200) * np.minimum(1, (d - t) * 60)
def kick(): t = tl(.32); return np.sin(2 * np.pi * (46 * t + 9 * (1 - np.exp(-t * 26)) / 2)) * np.exp(-t * 11)
def boom(d=1.6): t = tl(d); return np.tanh(2 * np.sin(2 * np.pi * (40 * t + 5 * (1 - np.exp(-t * 9)))) * np.exp(-t * 2.8)) + .4 * noise(d, 40) * np.exp(-t * 6)
def whoosh(d=.42): t = tl(d); return noise(d, 14) * np.sin(np.pi * t / d) ** 3
def blip(f=880, d=.12): t = tl(d); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 32)
def thud(): t = tl(.25); return np.sin(2 * np.pi * 120 * t) * np.exp(-t * 26) + .5 * noise(.25, 20) * np.exp(-t * 40)
def bell(f, d=2.6): t = tl(d); return sum(np.sin(2 * np.pi * f * k * t) * a for k, a in ((1, 1), (2.01, .35), (3.9, .12))) * np.exp(-t * 1.7) * np.minimum(1, t * 90)
def saw(f, d): t = tl(d); return sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 7)) * np.exp(-t * 5) * np.minimum(1, t * 200)

F = W("crash", 0, 3) + .12
# музыка: 112 bpm, минорный бас с пульсом; на 20:00 обрывается, дальше — стекло и гул
beat = 60 / 112; end = S["siren"]; bass = [55, 55, 65.4, 49]; arp = [0, 3, 7, 12, 7, 3, 10, 7]; i = 0
for q in np.arange(0, end, beat / 2):
    bar = int(i // 8) % 4; f = bass[bar]; add(q, saw(f, beat / 2), .17 if i % 2 else .22, mus)
    if i % 2 == 0: add(q, kick(), .55, mus)
    if i % 4 == 2: add(q, noise(.14, 3) * np.exp(-tl(.14) * 30), .13, mus)
    add(q + beat / 4, noise(.04) * np.exp(-tl(.04) * 120), .05, mus); add(q, blip(f * 4 * 2 ** (arp[i % 8] / 12), .2), .05 + .03 * (q > S["home"]), mus); i += 1
for a, b in ((W("back", 0, 3), S["home"]), (F - .5, F + .3)): mus *= 1 - .8 * np.clip((tt - a) * 20, 0, 1) * np.clip((b - tt) * 20, 0, 1)
Z = S["quiet"]
def pad(fs, a, b, v): e = np.clip((tt - a) / 1.2, 0, 1) * np.clip((b - tt) / .6, 0, 1); globals()["mus"] = mus + sum(np.sin(2 * np.pi * f * tt + n) * (1 + .4 * np.sin(2 * np.pi * (.13 + .04 * n) * tt)) for n, f in enumerate(fs)) / len(fs) * e * v
pad([110, 164.8, 220, 246.9, 329.6], Z + .3, S["knock"] + .1, .16); pad([55, 58.3, 82.4], S["knock"], S["title"] + 1, .22); pad([110, 116.5, 155.6], S["stay"], S["title"], .1)
notes = [659, 784, 988, 880, 659, 1175, 988, 740]
for n, q in enumerate(np.arange(Z + .5, S["knock"] - .2, .72)): add(q, bell(notes[n % 8]), .075, mus); add(q + .27, bell(notes[n % 8]), .03, mus)
for q in np.arange(S["man"], S["title"], .62): add(q, kick(), .5, mus); add(q + .19, kick(), .3, mus)
for q in np.arange(S["stay"], S["title"] - .1, .31): add(q, blip(1400, .04), .07, mus)

# шумы по событиям
for s in ("phone", "dream", "calc", "out", "step", "rise", "back", "home", "fridge", "tie", "water", "face", "valve", "floor", "siren", "shoes", "cars", "plan", "look", "man", "stay", "belt"): add(S[s] - .2, whoosh(), .3)
add(L("city", 1) + .48, boom(), .6); add(L("city", 1) + .48, sweep(300, 90, .5, 3), .2)
for q in (0, .16, .32): add(S["phone"] + .15 + q, blip(1320 if q else 990), .22)
add(S["dream"] + .1, sweep(400, 1100, .8, 1), .07); add(W("calc", 1, 2), boom(1.2), .55)
for q in np.arange(.2, 1.3, .13): add(S["calc"] + q, noise(.07, 5) * np.hanning(int(.07 * SR)), .1)
for q in np.arange(S["out"] + .5, E["out"], .285): add(q, thud(), .3)
add(S["step"] + .5, thud(), .8); add(S["step"] + .52, sweep(160, 700, .9, 1), .14); add(S["rise"], sweep(220, 1250, E["rise"] - S["rise"], .2), .1)
add(W("back", 0, 3), thud(), 1.); add(W("back", 0, 3), blip(300, .2), .3); add(E["back"] - .5, sweep(1500, 180, .5), .22)
for n in range(3): add(L("home", 1) + n * .16, blip(700 + n * 120), .16)
add(S["fridge"], sweep(180, 330, 1.2, .6), .12); add(F - .47, sweep(900, 120, .47), .15); add(F, boom(2.2), 1.1); add(F, noise(.5, 3) * np.exp(-tl(.5) * 9), .5)
for q in np.arange(S["tie"] + .3, S["tie"] + 1.5, .11): add(q, noise(.03, 4) * np.exp(-tl(.03) * 90), .3)
add(S["tie"] + 1.6, blip(1180, .25), .18); e = E["water"] - S["water"]; add(S["water"], noise(e, 5) * np.minimum(1, (e - tl(e)) * 8), .16)
for q in np.arange(S["ball"], E["face"], .27): add(q + rng.random() * .1, sweep(260 + rng.random() * 200, 700 + rng.random() * 300, .09), .1)
for q in np.arange(S["valve"] + .1, S["valve"] + .8, .16): add(q, sweep(700, 900, .13), .06)
add(S["valve"] + .55, blip(1180, .25), .15)
for q in (.2, .62): add(W("floor", 0, 4) + q, thud(), .6); add(W("floor", 0, 4) + q, blip(2100, .05), .3)
d = E["siren"] - S["siren"]; t = tl(d); f = 420 + 330 * (.5 - .5 * np.cos(2 * np.pi * t / 1.25)); ph = 2 * np.pi * np.cumsum(f) / SR; add(S["siren"], (np.sin(ph) + .35 * np.sin(2 * ph) + .2 * np.sin(3 * ph)) * np.minimum(1, t * 4), .2)
add(Z - .02, sweep(900, 30, 1.3, 1.2), .4); add(Z, boom(2.4), .5)
for n in range(16): add(Z + .4 + n * .13, sweep(500 + 60 * (n * 7 % 11), 1000 + 60 * (n * 5 % 13), .07), .05)
add(S["cars"] + .32, sweep(110, 420, .35, 5), .5); add(S["cars"] + .34, thud(), .8)
for n in range(3): add(S["plan"] + .2 + n * .13, blip(900 + 200 * n, .16), .12)
for q in (.1, .42, .74, .95, 1.25, 1.5): add(S["knock"] + q, thud() + .3 * noise(.25, 6) * np.exp(-tl(.25) * 50), .95)
b = L("knock", 1); add(b - .12, boom(2), .6)
for q in (.9, 1.15): add(b + q, thud(), .7)
for q in np.arange(S["man"] + .1, E["man"], .8): add(q, thud(), .5); add(q + .22, thud(), .5)
for sh, q in (("stay", 3), ("stay", 5), ("jump", 4)): add(W(sh, 0, q), boom(.7), .4)
add(L("jump", 1) + .5, boom(.9), .5); add(E["belt"] - .16, noise(.05) * np.exp(-tl(.05) * 90), .9); add(E["belt"] - .16, blip(1900, .1), .5); add(S["title"] + .05, boom(2.6), .8)

mus *= np.where((tt > S["siren"]) & (tt < Z), 0, 1); hush = 1 - np.clip((tt - E["belt"] + .5) * 6, 0, 1) * (tt < E["belt"] - .17); mus *= hush
voice = voice + .3 * smooth(voice, 70); env = smooth(np.abs(voice), 7200); duck = 1 - .5 * np.minimum(1, env * 14)
out = voice * 1.0 + (mus * .66 + mix * .75) * duck; out *= np.minimum(1, (T["total"] - tt) / .7)
with wave.open("out/mix.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.tanh(out) * 32000).astype("<i2").tobytes())
m = env > .02; db = lambda x: round(20 * np.log10(np.sqrt((x ** 2).mean())), 1); print("голос", db(voice[m]), "фон под голосом", db(((mus * .66 + mix * .75) * duck)[m]))
