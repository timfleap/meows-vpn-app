"""Музыка и шумы: всё синтезом, чужих сэмплов нет. -> out/mix.wav"""
import sys, wave; sys.path.insert(0, "../06-last-call")
from synth import *
B0, C0, T0, T1, END = 4.2, 12.8, 9.3, 11.0, 16.2; Q = .425; N = int(END * SR); out = {k: np.zeros(N) for k in ("bass", "mus", "fx")}
def put(bus, x, at, g=1.):
    i = int(at * SR)
    if i < 0: x = x[-i:]; i = 0
    x = x[:max(0, N - i)]; out[bus][i:i + len(x)] += x * g
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, d=.5, bright=.5):   # струна балалайки (Карплус — Стронг)
    n = int(SR / hz(m)); b = band(np.r_[rng.uniform(-1, 1, n), np.zeros(n)], 80, 3000 + 9000 * bright)[:n]; y = np.zeros(int(d * SR)); y[:n] = b
    for i in range(n, len(y), n): p = y[i - n:i]; q = .994 * (.5 * p + .5 * np.r_[y[i - n - 1] if i > n else 0, p[:-1]]); y[i:i + n] = q[:len(y) - i]
    return fade(norm(y), .001, .06)
def trem(m, d): return sum(pad(pluck(m, .22, .8), k * Q / 4, d) for k in range(round(d / (Q / 4))))
def pad(x, at, d): y = np.zeros(int((d + .3) * SR)); i = int(at * SR); y[i:i + len(x)] += x[:len(y) - i]; return y
def bell(m, d=.3): t = tl(d); f = hz(m); return fade(np.tanh(2.5 * band(np.sign(np.sin(2 * np.pi * f * t)) + np.sign(np.sin(2 * np.pi * f * 1.504 * t)), 400, 6000)) * np.exp(-t * 11), .001, .03)
def sub(m, d): t = tl(d); return fade(np.tanh(2.6 * glide(hz(m) * (1 + 1.6 * np.exp(-t * 38)))) * np.exp(-t * 1.6), .002, .06)
def kick(): t = tl(.28); return fade(np.tanh(3 * glide(46 + 190 * np.exp(-t * 32)) * np.exp(-t * 11)), .001, .04)
def clap(): t = tl(.25); return noise(.25, 700, 8000) * (np.exp(-t * 22) + .7 * np.exp(-np.maximum(0, t - .012) * 60) * (t > .012))
def hat(d=.05): return noise(d, 7000, 17000) * np.exp(-tl(d) * 70)
MEL = [(0, 69, 1), (1, 71, .5), (1.5, 72, .5), (2, 76, 1), (3, 74, .5), (3.5, 72, .5), (4, 71, 1), (5, 74, .5), (5.5, 71, .5), (6, 68, 1), (7, 71, 1), (8, 72, .5), (8.5, 74, .5), (9, 76, .5), (9.5, 77, .5), (10, 76, .5), (10.5, 74, .5), (11, 71, 1)]
ROOT = [45, 45, 45, 45, 40, 40, 40, 40, 41, 41, 40, 40]
# просьба внука: тихая балалайка и щипки баса
for b, m in zip(range(-9, 0), (57, 64, 60, 64, 57, 64, 56, 62, 56)): put("mus", pluck(m, .4, .2), B0 + b * Q, .3)
for b, m in ((-9, 72), (-8, 71), (-7.5, 69), (-7, 72), (-6, 76), (-5, 74), (-4.5, 72), (-4, 71), (-3, 68), (-2, 71)): put("mus", pluck(m, .5, .5), B0 + b * Q, .4)
put("fx", riser(1.1), B0 - 1.1, .28)
# волшебство: тремоло балалайки, колокольцы, бас, хлопки
for b, m, d in MEL: put("mus", trem(m, d * Q), B0 + b * Q, .42); put("mus", bell(m, .34), B0 + b * Q, .2); put("mus", bell(m - 12, .25), B0 + (b + d / 2) * Q, .08)
for b in range(12):
    t = B0 + b * Q; put("bass", kick(), t, .8); put("bass", sub(ROOT[b] - 12, Q * .95), t, .5); put("bass", sub(ROOT[b] - 12, Q * .4), t + Q * .75, .35)
    if b % 2: put("mus", clap(), t, .42)
    for h in range(4): put("mus", hat(), t + h * Q / 4, .2 if h % 2 else .12)
# еда в воздухе: всё замирает; падение: удар и концовка
put("fx", cluster(1.6, 220, 6) * np.hanning(int(1.6 * SR)), T0 + .1, .25)
for i in range(9): put("fx", bell(81 + (0, 3, 7, 10, 12, 15, 19, 22, 24)[i], .5), T0 + .12 + i * .13, .16)
put("bass", kick(), T1, 1.); put("bass", sub(33, .9), T1, .65); put("mus", clap(), T1, .5)
for m in (57, 64, 69, 72): put("mus", pluck(m, 1.2, .7), T1, .3)
for b, m in ((1, 76), (1.5, 74), (2, 72), (2.5, 71), (3, 69)): put("mus", pluck(m, .6, .7), T1 + b * Q, .45); put("bass", kick(), T1 + b * Q, .3 * (b % 1 == 0))
put("fx", fade(np.sin(2 * np.pi * 2093 * tl(.9)) * np.exp(-tl(.9) * 5) + .5 * np.sin(2 * np.pi * 3136 * tl(.9)) * np.exp(-tl(.9) * 7), .001, .1), 12.05, .2)   # подмигнула
# гора еды: робкие щипки, шлепок пирожка, грустный хвостик
for b, m in ((0, 57), (1, 64), (2, 60)): put("mus", pluck(m, .4, .25), C0 + .12 + b * Q, .35)
put("bass", kick(), C0 + 1.35, .7); put("fx", noise(.12, 200, 1800) * np.exp(-tl(.12) * 40), C0 + 1.35, .35)
for b, m in enumerate((64, 63, 62, 57)): put("mus", pluck(m, .9 if b == 3 else .4, .5), C0 + 1.85 + b * .3, .5)
put("bass", sub(33, .6), C0 + 2.75, .4)
# шумы
for k in range(4): put("fx", noise(.06, 120, 900) * np.exp(-tl(.06) * 60), .1 + k * .33, .25)
for a, b, g in ((B0, T0, .1), (T1, C0, .13)): x = noise(b - a, 2500, 14000) * (.6 + .4 * np.repeat(rng.random(int((b - a) * 60) + 1), SR // 60)[:int((b - a) * SR)]); put("fx", fade(x, .05, .2), a, g)
def whoosh(d, lo=300, hi=5000): return noise(d, lo, hi) * np.sin(np.pi * tl(d) / d) ** 2
for a, d, g in ((3.35, .35, .25), (B0 - .15, .7, .4), (6.3, 1.4, .3), (T0 - .1, .6, .55), (T1 - .5, .6, .4), (11.2, .6, .25), (C0 - .15, .3, .35)): put("fx", whoosh(d), a, g)
wet = lambda x, d: x + .16 * norm(verb(x, d, 6000)[:N]) * np.abs(x).max(); duck = np.ones(N)
for b in range(12): i = int((B0 + b * Q) * SR); w = tl(.25); duck[i:i + len(w)] = np.minimum(duck[i:i + len(w)], .55 + .45 * w / .25)
m = out["bass"] * .8 + wet(out["mus"], 1.2) * duck * .9 + wet(out["fx"], 1.8) * .8; g = np.interp(np.arange(N) / SR, [0, B0 - .05, B0, T1 + .6, T1 + 1, END], [1.9, 1.9, 1, 1, 1.8, 1.8]); m *= g; m = np.tanh(1.1 * m / np.percentile(np.abs(m), 99.9)) * .85; m[-int(.12 * SR):] *= np.linspace(1, 0, int(.12 * SR))
with wave.open("out/mix.wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m * 32767).astype("<i2").tobytes())
for a in np.arange(0, END, 1.): print(f"{a:4.0f} с  {20 * np.log10(np.sqrt((m[int(a * SR):int((a + 1) * SR)] ** 2).mean()) + 1e-9):6.1f} дБ")
