"""Голоса и шумы, без музыки. -> out/mix.wav, out/words.json (слова по времени для движения губ)"""
import sys, json, os, wave; sys.path.insert(0, "../06-last-call")
from synth import *
END = 15.; N = int(END * SR); CUT = [0, 3, 5, 6.5, 8, 11, 13.5, 14.8]; FLASH = 11.95
W = json.load(open("voice/words.json"))   # слова в записях (после client-tempo): файл -> [[слово, начало, конец], …]
LINES = [("owner", 0., 2.62, .28), ("owner", 2.86, 4.85, 3.02), ("owner", 5.26, 6.62, 6.6)] + [tuple(x) for x in W.get("client-lines", [])]   # кто, отрезок записи, время в ролике
vo, fx = np.zeros(N), np.zeros(N); words = {"owner": [], "client": []}
def put(b, x, at, g=1.): i = int(at * SR); x = x[:max(0, N - i)]; b[i:i + len(x)] += x * g
f = {"owner": "voice/owner.mp3", "client": W.get("client-file", "")}
for who, a, b, at in LINES:
    x = load(f[who], f"atempo={W.get(who + '-tempo', 1)}")[int(a * SR):int(b * SR)]; x = band(x, 70, 12000); x = fade(x / (np.sqrt((x ** 2)[np.abs(x) > .02].mean()) + 1e-6) * .16, .01, .05); room = .05 if at < 5 else .12
    put(vo, x + room * norm(verb(x, .45, 4500)[:len(x)]) * np.abs(x).max(), at)
    if at > 5: words[who] += [[w, round(s - a + at, 3), round(min(e, b) - a + at, 3)] for w, s, e in W[who] if a - .05 <= s < b]
json.dump(words, open("out/words.json", "w"), ensure_ascii=False)
def seg(x, a, b): y = np.zeros(N); i, j = int(a * SR), int(b * SR); y[i:j] = fade(x[i:j], .012, .012); return y
wet = noise(END, 500, 9000) * .5 + noise(END, 1800, 14000) * .35; dull = noise(END, 90, 900) * .5; roof = noise(END, 200, 2600) * .5
drip = np.zeros(N)
for q in rng.random(520) * (END - .1): c = np.sin(2 * np.pi * (900 + 2200 * rng.random()) * tl(.03)) * np.exp(-tl(.03) * 190); put(drip, c, q, .12 + .3 * rng.random())
out = wet * .5 + drip * .35; ins = dull * .8 + wet * .05 + drip * .12; car = roof * .8 + drip * .7
fx += seg(out, 0, 3) + seg(ins, 3, 5) * 1. + seg(ins, 5, 6.5) + seg(ins, 6.5, 8) * .8 + seg(ins, 8, 11) + seg(car + wet * .2, 11, 13.5) + seg(ins * .6 + car * .35, 13.5, 14.8)
t = tl(3.); on = np.ones(len(t))   # вывеска: гудит и пропадает вместе со светом
for a, b in ((.5, .56), (.62, .7), (1.32, 1.36), (2.2, 2.26), (2.32, 2.4)): on[int(a * SR):int(b * SR)] = .06; put(fx, noise(.03, 1500, 9000) * np.exp(-tl(.03) * 130), b, .35)
buzz = np.tanh(3 * np.sin(2 * np.pi * 100 * t)) * .5 + band(np.sign(np.sin(2 * np.pi * 100 * t)), 900, 5000) * .5; put(fx, fade(buzz * np.convolve(on, np.ones(200) / 200, "same"), .02, .02), 0, .075)
for i in range(8):   # шаги по лужам
    q = .16 + i * .331; put(fx, noise(.16, 250, 3800) * np.exp(-tl(.16) * 26) * (1 + .3 * (i % 2)), q, .3); put(fx, np.sin(2 * np.pi * 85 * tl(.09)) * np.exp(-tl(.09) * 45), q, .3)
d = 1.02; s = tl(d); v = np.sin(np.pi * np.clip(s / d, 0, 1)) ** .7   # кольцо скребёт по дереву
put(fx, fade((noise(d, 900, 5200) * .5 + band(np.sign(np.sin(2 * np.pi * (150 + 60 * s) * s)), 1200, 5200) * .3) * v * (.75 + .25 * np.sin(2 * np.pi * 31 * s)), .03, .05), 3.13, .3); put(fx, noise(d, 120, 420) * v, 3.13, .16)
b = tl(.9); put(fx, fade(sum(a * np.sin(2 * np.pi * h * b) * np.exp(-b * k) for h, a, k in ((3150, 1, 6), (5230, .6, 9), (7900, .3, 14))), .002, .1), 4.2, .1)
for q in (8.12, 9.2): put(fx, noise(.32, 500, 4200) * np.sin(np.pi * tl(.32) / .32) ** 2 * (1 + .4 * np.sin(2 * np.pi * 24 * tl(.32))), q, .13)   # скрип кожанки
for i in range(3):   # дворники
    q = 11.05 + i * .873; w = tl(.62); put(fx, noise(.62, 250, 1900) * np.sin(np.pi * w / .62) ** 2, q, .22); put(fx, np.sin(2 * np.pi * 70 * tl(.1)) * np.exp(-tl(.1) * 40), q + .66, .4); put(fx, fade(glide(620 + 160 * np.sin(np.pi * w / .62)) * np.sin(np.pi * w / .62) ** 4, .02, .05), q, .025)
put(fx, noise(.5, 900, 14000) * np.exp(-tl(.5) * 9), FLASH, .8); put(fx, boom(1.6), FLASH + .03, .6); put(fx, thunder(3.), FLASH + .06, .75)
e = np.convolve(np.abs(vo), np.ones(4800) / 4800, "same"); m = vo * 1.45 + fx * .62 * (1 - .5 * np.clip(e / .06, 0, 1)); i = int(CUT[7] * SR); m[i:] = 0; m[i - 700:i] *= np.linspace(1, 0, 700)
m = np.tanh(1.2 * m / np.percentile(np.abs(m), 99.95)) * .88
with wave.open("out/mix.wav", "wb") as h: h.setnchannels(1); h.setsampwidth(2); h.setframerate(SR); h.writeframes((m * 32767).astype("<i2").tobytes())
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); duck = fx * .62 * (1 - .5 * np.clip(e / .06, 0, 1))
for who, a, b, at in LINES: i, j = int(at * SR), int((at + b - a) * SR); print(who, at, "–", round(at + b - a, 2), "голос над шумом", round(db(vo[i:j] * 1.45) - db(duck[i:j]), 1), "дБ")
print("громкость по секундам", *[round(db(m[k * SR:(k + 1) * SR])) for k in range(15)])
