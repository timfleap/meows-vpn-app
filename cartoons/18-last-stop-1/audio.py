"""Голоса ElevenLabs + синтез (мотор, пианино, щелчки, вибрация) -> out/mix.wav. Чужих сэмплов нет."""
import json, sys, wave
sys.path.insert(0, "../06-last-call")
from synth import *
T = json.load(open("out/timing.json")); TOT = T["total"]; N = int(TOT * SR); tt = np.arange(N) / SR
vox, bg, mus, hits = (np.zeros((2, N)) for _ in range(4)); L = T["lines"]; S = {s["id"]: s["start"] for s in T["shots"]}
ids = list(S); E = {a: S[b] if b else TOT for a, b in zip(ids, ids[1:] + [None])}; wd = lambda i, k: L[i]["words"][k]["t"]
def add(bus, at, x, v=1., pan=0.):
    i = int(max(0, at) * SR)
    if i < N: x = x[:N - i]; bus[0, i:i + len(x)] += x * v * min(1, 1 - pan); bus[1, i:i + len(x)] += x * v * min(1, 1 + pan)
def wide(bus, at, x, v, d=1.6, br=5000): add(bus, at, verb(x, d, br, 1), v, -1); add(bus, at, verb(x, d, br, 2), v, 1)
def lvl(y, r=.15): return y * np.clip(r / np.sqrt(np.mean(y[np.abs(y) > min(.012, .15 * np.abs(y).max())] ** 2) + 1e-9), .3, 12)
env = lambda *p: np.interp(tt, [a for a, _ in p], [b for _, b in p])

# --- голоса: рассказчик у самого микрофона, Виктор и пассажир — в салоне
raw = {k: load(f"voice/{k}.mp3") for k in ("narrator", "passenger", "viktor")}
for l in L:
    k, a, b = l["src"]; x = lvl(fade(raw[k][int(a * SR):int(b * SR)], .012, .05), {"n": .15, "p": .155, "v": .14}[l["who"]]); at = l["start"]
    if l["who"] == "n": add(vox, at, x + .35 * lvl(band(x, 70, 230), .04)); wide(vox, at, x, .05, .9)
    else: add(vox, at, x, 1, -.18 if l["who"] == "p" else .18); wide(vox, at, x, .13, .45, 3200)

# --- салон: мотор и шорох шин, на трассе громче, в конце машина встаёт
stop = S["stop"]; engine = env((0, .55), (S["speed"], .6), (S["speed"] + 1, 1), (S["mine"], .8), (stop, .8), (stop + 1.3, .25), (TOT, .12))
f = env((0, 62), (S["speed"], 64), (S["speed"] + .9, 88), (S["mine"], 84), (stop, 80), (stop + 1.3, 36), (TOT, 36)); ph = 2 * np.pi * np.cumsum(f) / SR
hum = np.sin(ph) + .5 * np.sin(1.5 * ph + .4) + .3 * np.sin(2 * ph) + .8 * noise(TOT, 40, 160)[:N]
for c, s in ((0, 1), (1, 2)): bg[c] += (hum * .02 + np.roll(noise(TOT, 250, 1400)[:N], s * 9000) * .022) * engine
gone = [S[k] for k in ("chat", "meet")]; wind = noise(TOT, 150, 700)[:N] * (.6 + .4 * np.sin(tt * 1.1)); bg += wind * .035 * env((0, 0), (S["ice"], 0), (S["dark"], .7), (stop, .5), (stop + 1.4, 1), (TOT, .7))

# --- музыка: своё пианино и колокольчик, ля минор, 80 ударов
def piano(fr, d=2.6, br=1.): t = tl(d); return fade(sum(np.sin(2 * np.pi * fr * h * (1 + .0004 * h * h) * t) * np.exp(-t * (1.5 + .9 * h)) / h ** (1.5 / br) for h in range(1, 7)), .004, .2)
def bell(fr, d=2.2): t = tl(d); return fade((np.sin(2 * np.pi * fr * t) + .4 * np.sin(2 * np.pi * fr * 2.76 * t) * np.exp(-t * 5)) * np.exp(-t * 2.4), .002, .2)
def pad(fr, d): t = tl(d); return norm(sum(np.sin(2 * np.pi * q * (1 + .002 * np.sin(t * .8 + i)) * t + i) + .3 * np.sin(4 * np.pi * q * t) for i, q in enumerate(fr)))
A = 220.; n = lambda k: A * 2 ** (k / 12); BEAT = .75; CH = [(0, 3, 7), (-4, 0, 3), (5, 8, 12), (-5, -1, 2)]
def play(a, b, v, step=1, bells=False):   # арпеджио поверх тянущегося аккорда
    q, i = a, 0
    while q < b - .3:
        c = CH[(i // 8) % 4]
        if i % 8 == 0: d = min(8 * BEAT * step, b - q); x = pad([n(k - 12) for k in c], d + .6); x *= np.clip(tl(d + .6)[:len(x)] / 1.2, 0, 1); add(mus, q, fade(x, .3, .6), v * .5); add(mus, q, piano(n(c[0] - 24), 3.4), v * 1.1)
        if i % 8 in (0, 3, 5, 6): wide(mus, q, piano(n(c[(i * 2) % 3] + (12 if i % 8 == 5 else 0))), v * .55, 1.8); add(mus, q, piano(n(c[(i * 2) % 3] + (12 if i % 8 == 5 else 0))), v * .5)
        if bells and i % 8 in (2, 7): wide(mus, q, bell(n(c[i % 3] + 24)), v * .3, 2.4)
        q += BEAT * step; i += 1
play(S["name"] + .1, S["drive"], .085, 1, True); play(S["drive"], S["speed"] - .2, .085, 1, True)
play(S["speed"], S["recall"], .08, .5); play(S["recall"], S["buzz"] - .1, .07, 1)
def pulse(a, b, v, step=.375):
    for i, q in enumerate(np.arange(a, b, step)): add(mus, q, fade(np.sin(2 * np.pi * (55 if i % 4 else 65.4) * tl(.22)) * np.exp(-tl(.22) * 14), .003, .04), v * (1 if i % 2 == 0 else .55))
pulse(.1, S["name"] - .2, .3); pulse(S["speed"], S["recall"], .3); pulse(S["load"], S["hold"], .22, .5)
add(mus, 0, fade(cluster(S["name"], 55, 5), .8, .6), .1); add(mus, S["buzz"], fade(cluster(stop - S["buzz"], 49, 6), 1.2, .5), .14)

# --- события
click = lambda f=1800, d=.03: noise(d, f * .5, f * 3) * np.exp(-tl(d) * 170)
def slam(q, v=.6): wide(hits, q, boom(2.4), v * .6, 1.8); add(hits, q, boom(2.), v * .5)
slam(wd(0, 11) - .05, .75); slam(wd(1, 6) - .05, .55); slam(S["name"] + .1, .5)
for i, q in enumerate((0, .45, .75, 1.45)): add(hits, S["chat"] + q + .02, fade(glide(np.linspace(620, 940, int(.08 * SR))), .004, .03), .09, -.2)
add(hits, S["online"] + .62, bell(1046, .7), .1); add(hits, S["online"] + .74, bell(1568, .9), .1)
for i, h in enumerate((784, 988, 1318)): add(hits, S["order"] + .03 + i * .1, bell(h, .8), .11)
add(hits, S["meet"], fade(noise(E["meet"] - S["meet"], 150, 900), .2, .3), .05)
for i in range(3): add(hits, S["meet"] + .3 + i * .6, crack(12, .14), .13, .2)
wide(hits, S["seat"] + .45, noise(.14, 50, 700) * np.exp(-tl(.14) * 28), .5, .5); add(hits, S["belt"] + .02, fade(noise(.3, 1500, 6000) * np.linspace(.2, 1, int(.3 * SR)), .05, .02), .1); add(hits, S["belt"] + .33, click(2200, .05), .6); add(hits, S["belt"] + .36, click(900, .06), .5)
x = noise(E["drive"] - S["drive"], 120, 1800); add(hits, S["drive"], fade(x * np.sin(np.pi * np.linspace(0, 1, len(x))), .1, .1), .1)
wide(hits, S["charm"] + .1, bell(1760, 2.4), .13, 2.6); wide(hits, S["charm2"] + .1, bell(1318, 2.6), .15, 2.8)
add(hits, S["speed"], fade(glide(np.linspace(70, 190, int(1.3 * SR))) + .5 * noise(1.3, 80, 500), .2, .5), .16); slam(wd(11, 4) - .04, .5)
add(hits, S["lock"] + .52, click(700, .08), .9); wide(hits, S["lock"] + .52, noise(.08, 80, 900) * np.exp(-tl(.08) * 40), .6, .5); slam(S["pin"], .3)
slam(S["dash"] + .05, .35); add(hits, S["cover"] + .1, noise(.12, 200, 2500) * np.exp(-tl(.12) * 30), .4)
for q in np.arange(S["recall"], S["no"], .62): add(hits, q, heart(), .28)
for q in (0, .42): add(hits, S["buzz"] + q, fade(np.tanh(3 * np.sin(2 * np.pi * 155 * tl(.3))) * .5 + .3 * noise(.3, 100, 900), .01, .04), .2, -.2)
add(hits, S["buzz"] + .12, bell(1174, .8), .1)
for q in np.arange(S["mine"], S["brake"], .58): add(hits, q, heart(), .42)
slam(S["mine"], .7); add(hits, S["load"], fade(riser(S["stare"] - S["load"]), .3, .02), .15); slam(S["stare"] + .1, .85)
add(hits, S["brake"] + .05, fade(band(glide(np.linspace(980, 640, int(1.7 * SR)) + 30 * np.sin(tl(1.7) * 50)[:int(1.7 * SR)]), 400, 3000) * .5 + noise(1.7, 500, 3500)[:int(1.7 * SR)] * .5, .3, .5), .06); slam(wd(20, 3) - .04, .6)
for i, q in enumerate(np.arange(stop + 1.2, TOT - .2, .507)): add(hits, q, click(1500 if i % 2 else 1100, .03), .22)
q = S["title"]; slam(q, .34); [wide(mus, q + .1 + i * .28, bell(n(k + 12), 2.6), .13, 2.8) for i, k in enumerate((0, 7, 3, 12))]; add(mus, q, fade(pad([n(-12), n(-9), n(-5)], TOT - q), .3, 1.2), .07)

# --- сведение: под словами фон прижат
k = int(.1 * SR) // 48; e = np.interp(np.arange(N), np.arange(len(vox[0][::48])) * 48, np.convolve(np.abs(vox).max(0)[::48], np.ones(k) / k, "same")); duck = 1 - .5 * np.minimum(1, e * 12)
hush = 1 - .9 * np.clip((tt - S["mine"] + .3) * 8, 0, 1) * (tt < S["mine"] - .02)
fon = bg * 1.1 + (mus * 1.15 * duck + hits * (.55 + .45 * duck)) * hush
for l in L:   # под репликой фон не ближе 9 дБ к голосу
    i, j = int(l["start"] * SR), int(l["end"] * SR); p = lambda x: np.sqrt((x[:, i:j] ** 2).mean()) + 1e-9; r = p(vox * 1.2) / p(fon)
    fon *= 1 - (1 - np.clip(r / 2.9, .25, 1)) * np.clip((tt - l["start"] + .15) / .15, 0, 1) * np.clip((l["end"] + .2 - tt) / .2, 0, 1)
mix = np.tanh((vox * 1.2 + fon) * 1.1) * .95
end = np.clip((TOT - tt) / .5, 0, 1); mix *= end
with wave.open("out/mix.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32000).astype("<i2").tobytes())
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print("голос минус фон, дБ:", *(f'{l["who"]}{i}:{db(vox[:, int(l["start"] * SR):int(l["end"] * SR)] * 1.2) - db(fon[:, int(l["start"] * SR):int(l["end"] * SR)]):.0f}' for i, l in enumerate(L)))
