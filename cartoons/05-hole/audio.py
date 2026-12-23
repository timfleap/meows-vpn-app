"""Музыка и шумы + голос -> out/mix.wav. Всё привязано к началу планов и слов.
--beep: мат закрыт писком -> out/mix-beep.wav."""
import json, sys, wave
import numpy as np
from synth import *

T = json.load(open("out/timing.json")); N = int(T["total"] * SR); tt = np.arange(N) / SR; mix, mus = np.zeros(N), np.zeros(N)
S = {s["id"]: s["start"] for s in T["shots"]}; E = {a["id"]: b["start"] for a, b in zip(T["shots"], T["shots"][1:])}
W = lambda s, n, k: [l["words"] for l in T["lines"] if S[s] - .05 <= l["start"] < E[s] - .05][n][k]
with wave.open("out/voice.wav") as w: voice = np.frombuffer(w.readframes(w.getnframes()), "<i2") / 32768
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
def add(at, x, v=1., bus=None):
    b = mix if bus is None else bus; i = int(max(0, at) * SR)
    if i < N: x = x[:N - i]; b[i:i + len(x)] += x * v
def pad(fs, a, b, v, up=1.2): e = np.clip((tt - a) / up, 0, 1) * np.clip((b - tt) / .5, 0, 1); mus[:] += sum(np.sin(2 * np.pi * f * tt + n) * (1 + .4 * np.sin(2 * np.pi * (.11 + .05 * n) * tt)) for n, f in enumerate(fs)) / len(fs) * e * v

# музыка: хитрая пиццикато-тема -> пульс -> хор и колокола -> сердце
B = W("yard", 1, 5) + .1; beat = 60 / 104; th = [0, 7, 3, 7, 0, 8, 3, 6]; i = 0
for q in np.arange(0, S["same"], beat / 2):
    if not (B - .1 < q < B + .9 or W("wait", 0, 4) < q): add(q, pluck(146.8 * 2 ** (th[i % 8] / 12)), .2, mus); i % 4 == 0 and add(q, pluck(73.4, .7), .3, mus); i % 4 == 2 and add(q, noise(.05) * np.exp(-tl(.05) * 90), .05, mus)
    i += 1
for n, q in enumerate(np.arange(S["same"], W("rope", 1, 5), beat / 2)): add(q, pluck([110, 110, 130.8, 103.8][n // 8 % 4], .4), .24, mus); n % 2 == 0 and add(q, kick(), .42, mus)
for n, q in enumerate(np.arange(S["wave"], W("past", 1, 0) - .1, beat / 2)): add(q, pluck([98, 98, 116.5, 92.5][n // 8 % 4], .4), .24, mus); n % 2 == 0 and add(q, kick(), .42, mus); add(q + beat / 4, blip(1174 if n % 2 else 1046, .06), .05, mus)
pad([73.4, 110, 116.5], S["hole"], S["throw"], .13); pad([55, 82.4, 87.3], W("rope", 1, 0), W("rope", 1, 5), .2); pad([55, 58.3, 82.4], W("past", 1, 0), W("sky", 1, 3), .24)
D = W("sky", 1, 3)
for f, a, b, v in ((220, D, S["stack"], .11), (261.6, D, S["stack"], .1), (329.6, D + .3, S["stack"], .09), (174.6, S["stack"] - .2, S["jerk"], .13), (261.6, S["stack"] - .2, S["jerk"], .12), (349.2, S["stack"], S["jerk"], .11), (440, S["stack"] + .5, W("stack", 1, 5), .1)): add(a, choir(f, b - a), v, mus)
for n, q in enumerate(np.arange(S["stack"], W("stack", 1, 4), .3)): add(q, bell([698, 880, 1046, 1318, 1046, 880][n % 6], 1.8), .05, mus)
for q in np.arange(S["jerk"], W("it", 0, 3), .8): add(q, kick(), .6, mus); add(q + .2, kick(), .35, mus)
pad([55, 58.3, 116.5], S["jerk"], S["it"], .2); add(W("old", 1, 0), choir(220, 3.4), .1, mus); add(W("old", 1, 0), choir(261.6, 3.4), .09, mus)

# шумы
for s in ("look", "hole", "throw", "same", "rope", "wave", "past", "stack", "jerk", "old", "say", "it"): add(S[s] - .2, whoosh(), .3)
for q in np.arange(.9, B - .5, .39): add(q, thud(), .2)
add(B - .42, sweep(1500, 240, .42), .22); add(B, boom(1.3), .9); add(B, noise(.35, 3) * np.exp(-tl(.35) * 12), .5); add(B + .4, thud(), .4)
add(W("hole", 0, 3), boom(), .6); add(S["hole"] + .4, noise(4, 90) * np.sin(np.pi * tl(4) / 4), .35)
q = W("throw", 0, 5); add(q - .2, whoosh(.3), .4); add(q + .15, sweep(900, 60, 1.6, .9), .22)
for n in range(9): add(W("wait", 0, 0) + n * .42, blip(1900 if n % 2 else 1500, .04), .16)
add(W("wait", 0, 4), boom(1.2), .6); add(W("same", 1, 2), boom(1.2), .6); add(W("same", 1, 2), bell(880, 1.4), .12)
for n in range(4): add(W("same", 2, 0) + n * .45, whoosh(.36), .28)
for n in range(5): add(S["rope"] + .3 + n * .33, creak(.28), .22)
add(W("rope", 1, 0), noise(3.4, 60) * np.minimum(1, tl(3.4)), .4); L = W("rope", 1, 5); add(L - .1, sweep(200, 1600, .75, .3), .14); add(E["rope"] - .05, bell(1318, 2), .16)
add(S["screen"] + .1, blip(1500), .15); add(W("screen", 1, 4), blip(1760, .1), .16); add(W("screen", 2, 1), boom(1.4), .7)
for n in range(int((W("wave", 1, 3) - W("wave", 1, 0)) / .11)): add(W("wave", 1, 0) + n * .11, blip(2300, .02), .12)
add(W("wave", 1, 3), bell(990, 1.6), .16); add(W("wave", 1, 3), boom(1), .5)
for n in range(3): add(S["past"] + .3 + n * .55, sweep(700 - n * 140, 200 - n * 30, .5, 1), .16)
add(D, boom(2.6), 1.); add(D - .6, noise(.7, 30) * tl(.7), .5); add(D, noise(2, 60) * np.exp(-tl(2)), .5); add(W("sky", 2, 2), creak(.6), .25)
add(W("stack", 1, 4) + .1, sweep(1200, 200, .4), .12); add(W("stack", 1, 5) - .02, boom(1), .6)
for q in (.15, .5, .85): add(S["jerk"] + q, creak(.24), .45); add(S["jerk"] + q, thud(), .6)
for n in range(6): add(W("jerk", 1, 0) + n * .36, creak(.2), .3)
for q in np.arange(W("old", 1, 0), E["old"], .2): add(q, whoosh(.22), .16)
add(S["say"] + .38, boom(1), .9); add(W("say", 0, 1), thud(), .7); add(W("say", 1, 1), kick(), .7); add(W("say", 1, 2), boom(1.6), .45)
G = W("it", 0, 3); P = W("it", 1, 0); r = P - .16 - G; x = tl(r); add(G, (sweep(48, 190, r) + .5 * np.sin(2 * np.pi * np.cumsum(70 + 160 * (x / r) ** 2) / SR)) * (x / r) ** 1.4, .5)
for f in (466, 493, 523, 554): add(G + .3, choir(f, r + .8)[:int((r - .3) * SR)], .1)
for n in range(9): add(G + .15 + n * .19, thud(), .5); add(G + .15 + n * .19, creak(.14), .3)
add(G, noise(r, 80) * (x / r), .5); add(S["title"], boom(2.8), 1.); add(S["title"], bell(220, 3), .2); pad([55, 58.3, 82.4], S["title"], T["total"], .2, .2)

if "--beep" in sys.argv:
    for l in T["lines"]:
        for k, w in enumerate(w for w in l["text"].split() if any(c.isalpha() for c in w)):
            if "@" in w: a, b = l["words"][k] - .02, (l["words"] + [l["end"] + .03])[k + 1] - .02; i, j = int(a * SR), int(b * SR); voice = voice.copy(); voice[i:j] = np.sin(2 * np.pi * 1000 * np.arange(j - i) / SR) * .2; print("писк", round(a, 2), round(b, 2), w)
hush = 1 - np.clip((tt - P + .16) * 40, 0, 1) * (tt < S["title"] - .02); mus *= hush; mix *= hush   # тишина под последнее слово
voice = voice + .25 * smooth(voice, 70); env = smooth(np.abs(voice), 7200); duck = 1 - .5 * np.minimum(1, env * 14); bg = (mus * .72 + mix * .72) * duck; out = (voice + bg) * np.minimum(1, (T["total"] - tt) / .7)
with wave.open("out/mix-beep.wav" if "--beep" in sys.argv else "out/mix.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.tanh(out) * 32000).astype("<i2").tobytes())
m = env > .02; db = lambda x: round(20 * np.log10(np.sqrt((x ** 2).mean())), 1); print("голос", db(voice[m]), "фон под голосом", db(bg[m]))
