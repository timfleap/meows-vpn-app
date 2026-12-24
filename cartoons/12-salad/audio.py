"""Голоса, музыка и шумы. -> out/mix.wav, out/voice.json (открытие рта по кадрам)"""
import sys, json, wave; sys.path.insert(0, "../06-last-call")
from synth import *
END, N = 20.6, int(20.6 * SR); B, C, GR, E = 3.4, 7.8, 11.6, 16.3
LINES = [("boy", .02, 1.84, 9.45), ("gran", .04, 2.72, 11.75), ("boy", 1.94, 3.76, 14.25), ("dad", .17, 3.8, 16.5)]
bus = {k: np.zeros(N) for k in "vmf"}
def put(b, x, at, g=1.): i = int(at * SR); x = x[:max(0, N - i)]; bus[b][i:i + len(x)] += x * g
mouth = {}
for who, a, b, at in LINES:
    x = load(f"voice/{who}.mp3")[int(a * SR):int(b * SR)]; x = fade(x / (np.sqrt((x ** 2)[np.abs(x) > .02].mean()) + 1e-6) * .16, .01, .04); put("v", x, at)
    env = np.zeros(int(END * 24) + 2)
    for i in range(len(env)): q = x[max(0, int((i / 24 - at - .02) * SR)):max(0, int((i / 24 - at + .04) * SR))]; env[i] = min(1, np.sqrt((q ** 2).mean()) / .2) if len(q) else 0
    mouth[who] = (np.array(mouth.get(who, np.zeros(len(env)))) + env).round(3).tolist()
json.dump(mouth, open("out/voice.json", "w"))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pizz(m, d=.4): t = tl(d); f = hz(m); return fade(sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (9 + 5 * k)) / k for k in (1, 2, 3, 4)), .002, .03)
def snap(): return noise(.07, 1500, 7000) * np.exp(-tl(.07) * 70)
def choir(ms, d):
    t = tl(d); y = 0
    for m in ms:
        for c in (-.06, 0, .07): f = hz(m + c) * (1 + .004 * np.sin(2 * np.pi * 5 * t + m)); y = y + sum(np.sin(2 * np.pi * k * np.cumsum(f) / SR + c * 9) * (np.exp(-((k * hz(m) - 750) / 420) ** 2) + .35 * np.exp(-((k * hz(m) - 1150) / 300) ** 2) + .05) for k in range(1, 9))
    return norm(y) * np.minimum(1, t / .5) * np.minimum(1, (d - t) / .15)
# крадётся: контрабас и щелчки пальцами, свой мотив
q = .4; walk = [40, 47, 46, 43, 40, 45, 43, 42]
for i in range(int(C / q)):
    t = .1 + i * q; g = .42 if t < B else .5; put("m", pizz(walk[i % 8] + (12 if i % 16 > 11 else 0), .5), t, g)
    if i % 2: put("m", snap(), t, .3)
    if t >= B: put("m", noise(.04, 6000, 15000) * np.exp(-tl(.04) * 90), t + q / 2, .22)
for t, m in ((1.7, 64), (1.9, 67), (2.1, 70), (3.3, 76), (4.9, 71), (5.1, 70), (5.3, 67), (6.5, 64), (6.7, 67), (6.9, 71)): put("m", pizz(m, .35), t, .2)
for i in range(7): put("f", noise(.07, 90, 600) * np.exp(-tl(.07) * 45), .25 + i * .3 * 2 / 1.0 * .99 if i < 5 else 6.45 + (i - 5) * .1, .2)
h = tl(C - B); put("f", fade(np.sign(np.sin(2 * np.pi * 100 * h)) * .5 + np.sin(2 * np.pi * 200 * h), .05, .1) * (.7 + .3 * np.sin(2 * np.pi * 7 * h)), B, .025)
for t in (B, 4.4, 6.0): put("f", beep(1400, .07), t, .07)
put("f", creak(1.0, 90), 4.3, .1); put("f", fade(glide(np.linspace(300, 900, int(.3 * SR))), .02, .1), 6.0, .12)
# божественный холодильник
put("f", noise(.12, 80, 1200) * np.exp(-tl(.12) * 30), C + .05, .7); put("f", noise(.8, 300, 5000) * np.sin(np.pi * tl(.8) / .8) ** 2, C + .1, .25); put("m", choir((60, 64, 67, 72, 76), 3.35), C + .45, .5)
for i, m in enumerate((84, 88, 91, 96, 91, 88, 91, 96)): put("m", fade(np.sin(2 * np.pi * hz(m) * tl(.8)) * np.exp(-tl(.8) * 6), .002, .1), C + .8 + i * .16, .1)
# попался: царапнула пластинка, удар, сирена
s = tl(.25); put("f", band(rng.standard_normal(len(s)), 500, 4500) * np.sin(2 * np.pi * 14 * s) ** 2, GR - .18, .35); put("f", boom(1.2), GR, .8); put("f", fade(norm(sum(np.sign(glide(np.full(int(.45 * SR), hz(m)))) for m in (50, 56, 61))), .004, .25), GR, .16); w = tl(2.2); put("f", fade(band(np.sign(glide(620 + 260 * np.sin(2 * np.pi * 2.07 * w))), 400, 3000), .02, .3), GR + .05, .055)
# папа: тишина, жуёт, дурацкий кларнет
def reed(m, d): t = tl(d); f = hz(m) * (1 - .04 * np.exp(-t * 14)); return fade(sum(np.sin(2 * np.pi * k * np.cumsum(f * np.ones(len(t))) / SR) / k for k in (1, 3, 5, 7)), .02, .06)
for t, m, d in ((E + .02, 48, .22), (E + .25, 47, .25)): put("m", reed(m, d), t, .22)
for t in (E + .12, E + .3, 17.85, 18.05): put("f", noise(.07, 900, 5000) * np.exp(-tl(.07) * 40), t, .22)
for t, m, d in ((19.75, 55, .16), (19.93, 54, .16), (20.11, 53, .16), (20.29, 48, .3)): put("m", reed(m, d) + .6 * pizz(m - 12, d), t, .28)
put("f", beep(2600, .12), 20.2, .08)
rev = lambda x, d, g: x + g * norm(verb(x, d, 6000)[:N]) * np.abs(x).max(); e = np.convolve(np.abs(bus["v"]), np.ones(4800) / 4800, "same"); duck = 1 - .6 * np.clip(e / .06, 0, 1)
m = rev(bus["v"], .7, .05) * 1.5 + rev(bus["m"], 1.6, .2) * duck * .62 + rev(bus["f"], 1.4, .15) * .75 * duck; m = np.tanh(1.3 * m / np.percentile(np.abs(m), 99.9)) * .85; m[-2400:] *= np.linspace(1, 0, 2400)
with wave.open("out/mix.wav", "wb") as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((m * 32767).astype("<i2").tobytes())
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
for who, a, b, at in LINES: i, j = int(at * SR), int((at + b - a) * SR); print(who, at, round(at + b - a, 2), "голос над фоном", round(db(bus["v"][i:j] * 1.5) - db((bus["m"] * .62 + bus["f"] * .75)[i:j] * duck[i:j]), 1), "дБ")
