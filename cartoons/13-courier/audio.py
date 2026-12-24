"""Голоса, музыка и шумы. -> out/mix.wav, out/voice.json (открытие рта по кадрам)"""
import sys, json, wave; sys.path.insert(0, "../06-last-call")
from synth import *
END, N = 27.0, int(27.0 * SR); B, C, D, OPEN, TURN, SHAKE, POP = 4.2, 7.6, 13.4, 16.2, 19.4, 22.2, 24.3; CUT = ((7.6, 4.4), (9.0, 2.7), (10.4, 1.5), (11.9, .8), (13.4, 0))
LINES = [("courier", .15, 3.5, 12.55), ("client", .02, 2.6, 16.65), ("courier", 4.15, 6.9, 20.3)]
bus = {k: np.zeros(N) for k in "vmf"}
def put(b, x, at, g=1.): i = int(at * SR); x = x[:max(0, N - i)]; bus[b][i:i + len(x)] += x * g
mouth = {}
for who, a, b, at in LINES:
    x = load(f"voice/{who}.mp3")[int(a * SR):int(b * SR)]; x = fade(x / (np.sqrt((x ** 2)[np.abs(x) > .02].mean()) + 1e-6) * .16, .01, .04); put("v", x, at); env = np.zeros(int(END * 24) + 2)
    for i in range(len(env)): q = x[max(0, int((i / 24 - at - .02) * SR)):max(0, int((i / 24 - at + .04) * SR))]; env[i] = min(1, np.sqrt((q ** 2).mean()) / .2) if len(q) else 0
    mouth[who] = (np.array(mouth.get(who, np.zeros(len(env)))) + env).round(3).tolist()
json.dump(mouth, open("out/voice.json", "w"))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pizz(m, d=.4): t = tl(d); f = hz(m); return fade(sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (8 + 5 * k)) / k for k in (1, 2, 3, 4)), .002, .03)
def reed(m, d): t = tl(d); f = hz(m) * (1 - .04 * np.exp(-t * 14)); return fade(sum(np.sin(2 * np.pi * k * np.cumsum(f * np.ones(len(t))) / SR) / k for k in (1, 3, 5, 7)), .015, .05)
def brass(m, d): t = tl(d); f = hz(m) * (1 + .003 * np.sin(2 * np.pi * 5.5 * t)); return fade(np.tanh(1.5 * sum(np.sin(2 * np.pi * k * np.cumsum(f) / SR) / k ** (1 + .8 * np.exp(-t * 9)) for k in range(1, 9))), .02, .06)
def kick(): t = tl(.25); return fade(np.tanh(3 * glide(48 + 170 * np.exp(-t * 32)) * np.exp(-t * 12)), .001, .04)
def snare(): return noise(.14, 900, 9000) * np.exp(-tl(.14) * 32)
def bell(m, d=1.): t = tl(d); return fade((np.sin(2 * np.pi * hz(m) * t) + .5 * np.sin(2 * np.pi * hz(m) * 2.76 * t) * np.exp(-t * 5)) * np.exp(-t * 4), .001, .1)
# улица: бодрая полька на велосипеде
q = .3; root = [48, 48, 53, 55]
for i in range(14):
    t = i * q; r = root[(i // 2) % 4]; put("m", pizz(r - 12 if i % 2 == 0 else r - 5, .35), t, .5); put("m", reed(r + 7, .09), t + q / 2, .1); put("m", reed(r + 12, .09), t + q / 2, .1); put("m", snare(), t + q / 2, .16)
for b, m, d in ((0, 72, 1), (1, 76, .5), (1.5, 74, .5), (2, 72, 1), (3, 67, 1), (4, 69, .5), (4.5, 71, .5), (8.6, 72, .5), (9.1, 74, .5), (9.6, 76, .5), (10.1, 79, .5), (10.6, 77, 1), (11.6, 74, 1), (12.6, 72, 1)): put("m", reed(m, d * q * .85), b * q, .24)
put("f", fade(glide(np.linspace(350, 1100, int(.55 * SR))), .02, .1), 1.45, .16); put("f", fade(glide(np.linspace(1100, 260, int(.3 * SR))), .02, .05), 2.25, .14); put("f", boom(.6), 2.55, .45); [put("f", bell(96, .5), a, .16) for a in (.35, .5, 3.35, 3.5)]
def clunk(f=420): t = tl(.16); return np.sin(2 * np.pi * f * t * (1 - .5 * t)) * np.exp(-t * 32) + .3 * noise(.16, 300, 2500) * np.exp(-t * 50)
for i in range(14): put("f", clunk(300 + 60 * (i % 4)), .2 + i * .3, .13)
[put("f", clunk(260 + 70 * i), 2.55 + i * .05, .3) for i in range(5)]; put("f", noise(4.2, 200, 1400) * .4, 0, .06)
# лифт: музычка из кабины, которая сдыхает
for i, m in enumerate((64, 67, 71, 74, 72, 69)): put("m", pizz(m + 12, .5), B + .1 + i * .2, .2); put("m", pizz((48, 55)[i % 2], .4), B + .1 + i * .2, .22)
t = tl(.7); put("m", fade(sum(glide(hz(m) * (1 - .55 * t / .7)) for m in (60, 64, 67)), .01, .2), B + 1.3, .12); put("f", noise(3.4, 90, 110) * .5, B, .05)
for a in (6.75, 6.95, 7.15): put("f", fade(np.sin(2 * np.pi * 1800 * tl(.05)) * np.exp(-tl(.05) * 60), .001, .01), a, .16)
# лестница: героический марш всё тяжелее и медленнее
for k, (t0, v) in enumerate(CUT[:4]):
    t1 = CUT[k + 1][0]; put("f", snare(), t0, .3); put("m", kick(), t0, .5); st = 1 / v; a = t0 + .05
    while a < t1 - .05: put("f", clunk(150 - 18 * k), a, .35 + .05 * k); put("m", kick(), a, .3); a += st
    ch = [(57, 64, 69), (55, 62, 67), (53, 60, 65), (45, 52, 57)][k]; [put("m", brass(m, t1 - t0 - .05) * np.exp(-tl(t1 - t0 - .05) * .5), t0, .16) for m in ch]
for a, m, d in ((7.6, 69, .3), (7.95, 72, .15), (8.12, 76, .75), (9.0, 74, .4), (9.45, 71, .85), (10.4, 72, .5), (11.0, 69, .8), (11.9, 64, .6), (12.6, 57, .7)): put("m", brass(m, d), a, .2)
for i in range(10): put("f", fade(np.sin(2 * np.pi * (1000 + 250 * (i % 2)) * tl(.05)), .002, .02), 10.6 + i * .1, .07)   # бабушка пробежала
# дверь
for m, a in ((88, D + .3), (84, D + .62)): put("f", bell(m, 1.2), a, .3)
put("f", clunk(500), OPEN - .08, .3); put("f", creak(.5, 110), OPEN, .12); [put("m", bell(m, 1.), OPEN + .25 + i * .07, .09) for i, m in enumerate((72, 76, 79, 84))]
s = tl(.22); put("f", band(rng.standard_normal(len(s)), 500, 4500) * np.sin(2 * np.pi * 14 * s) ** 2, TURN - .1, .3); w = tl(1.0); put("f", noise(1.0, 300, 900) * np.sin(np.pi * w) ** 2, TURN + .1, .08)
for a in (19.8, 19.98, 20.14): put("f", fade(np.sin(2 * np.pi * 1800 * tl(.05)) * np.exp(-tl(.05) * 60), .001, .01), a, .2)
put("m", cluster(2.0, 55, 6) * np.minimum(1, tl(2.0) / .8), 20.3, .14); put("f", riser(POP - SHAKE), SHAKE, .5)
a = SHAKE
while a < POP: put("f", noise(.06, 500, 3500) * np.exp(-tl(.06) * 40), a, .3); a += .068
for i in range(16): put("m", kick(), SHAKE + (POP - SHAKE) * (1 - (1 - i / 16) ** 1.0), .2 + .02 * i)
put("f", fade(glide(900 * np.exp(-tl(.12) * 16) + 150), .001, .03), POP, .8); put("f", boom(1.), POP, .5); h = tl(1.5); put("f", noise(1.5, 1500, 12000) * np.exp(-h * 2.4), POP + .02, .55)
for i in range(9): put("f", fade(glide(np.linspace(500 + 90 * (i % 4), 1100 + 90 * (i % 3), int(.05 * SR))), .003, .02), POP + .9 + i * .13, .08)
for m, a in ((91, 25.0), (96, 25.12)): put("f", bell(m, .8), a, .26)
for a, m, d in ((25.75, 55, .22), (26.0, 54, .22), (26.25, 53, .22), (26.5, 48, .42)): put("m", brass(m, d), a, .3)
rev = lambda x, d, g: x + g * norm(verb(x, d, 6000)[:N]) * np.abs(x).max(); e = np.convolve(np.abs(bus["v"]), np.ones(4800) / 4800, "same"); duck = 1 - .6 * np.clip(e / .06, 0, 1)
vo = rev(bus["v"], .8, .07) * 1.5; mu = rev(bus["m"], 1.2, .12) * duck * .6; fx = rev(bus["f"], 1.1, .1) * .75 * duck; m = vo + mu + fx; m = np.tanh(1.3 * m / np.percentile(np.abs(m), 99.9)) * .85; m[-2400:] *= np.linspace(1, 0, 2400)
with wave.open("out/mix.wav", "wb") as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((m * 32767).astype("<i2").tobytes())
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
for who, a, b, at in LINES: i, j = int(at * SR), int((at + b - a) * SR); i += int(1.7 * SR) * (at == 12.55); print(who, at, round(at + b - a, 2), "голос над фоном", round(db(vo[i:j]) - db((mu + fx)[i:j]), 1), "дБ")
print("громкость по секундам", *[round(db(m[k * SR:(k + 1) * SR])) for k in range(27)])
