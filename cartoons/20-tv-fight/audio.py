"""Голоса ElevenLabs + синтез (удары, помехи, гул 50 Гц, искры, чай, щелчок кинескопа) -> out/mix.wav. Чужих сэмплов нет."""
import json, sys, wave
sys.path.insert(0, "../06-last-call")
from synth import *
T = json.load(open("out/timing.json")); TOT = T["total"]; N = int(TOT * SR); tt = np.arange(N) / SR; L = T["lines"]; S = {s["id"]: s["start"] for s in T["shots"]}; END = S["black"]
vox, bg, hits = (np.zeros((2, N)) for _ in range(3))
def add(bus, at, x, v=1., pan=0.):
    i = int(max(0, at) * SR); x = x[:max(0, N - i)]; bus[0, i:i + len(x)] += x * v * min(1, 1 - pan); bus[1, i:i + len(x)] += x * v * min(1, 1 + pan)
def wide(bus, at, x, v, d=1.2, br=5000): add(bus, at, verb(x, d, br, 1), v, -1); add(bus, at, verb(x, d, br, 2), v, 1)
def lvl(y, r=.15): return y * np.clip(r / np.sqrt(np.mean(y[np.abs(y) > min(.012, .15 * np.abs(y).max())] ** 2) + 1e-9), .3, 12)
env = lambda *p: np.interp(tt, [a for a, _ in p], [b for _, b in p])
# --- голоса: мужик у микрофона; диктор и мужик в конце — из динамика телевизора
raw = {k: load(f"voice/{k}.mp3") for k in ("man", "anchor")}
for i, l in enumerate(L):
    k, a, b = l["src"]; x = lvl(fade(raw[k][int(a * SR):int(b * SR)], .01, .05)); box = l["who"] == "d" or i == len(L) - 1
    if box: x = lvl(np.tanh(2.2 * band(x, 330, 3600) / .3))
    else: add(vox, l["start"], .25 * lvl(band(x, 70, 230), .04))
    add(vox, l["start"], x); wide(vox, l["start"], x, .1 if box else .05, .5)
# --- гул сети: тихий, после шнура громче и выше
hum = sum(np.sin(2 * np.pi * 50 * h * tt) / h ** .9 for h in (1, 2, 3, 4, 6)) + .15 * np.sign(np.sin(2 * np.pi * 100 * tt))
bg += hum * .05 * env((0, .3), (S["plug"], .4), (S["glow"], .7), (S["palms"], 1.7), (S["wave"], 2.6), (S["swap"] - .01, 3), (S["swap"], .3), (S["stamp"], .5), (END, 2), (END + .01, 0), (TOT, 0))
for c in (0, 1): bg[c] += np.roll(noise(TOT, 2500, 9000)[:N], c * 7000) * .012 * (tt < END)
add(bg, 0, fade(cluster(S["swap"], 41, 6), .05, .05) * np.interp(tl(S["swap"]), [0, 5, S["swap"]], [.4, .6, 1.2]), .16)
for q in np.arange(.4, S["switch"], .5): add(bg, q, noise(.03, 900, 5000) * np.exp(-tl(.03) * 190), .1, .4)
# --- удары
def snow(d, v=1.): return fade(noise(d, 700, 11000) * (.75 + .25 * np.sign(np.sin(2 * np.pi * 47 * tl(d)))), .004, .05) * v
def wood(v, q): x = np.tanh(3 * glide(80 + 130 * np.exp(-tl(.4) * 40)) * np.exp(-tl(.4) * 14)) + .6 * noise(.4, 200, 3200) * np.exp(-tl(.4) * 45); add(hits, q, x, v); wide(hits, q, x, v * .3, .6)
def glass(v, q): t = tl(.7); x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * (7 + i * 2)) for i, f in enumerate((1730, 2590, 3410, 4870))) * .25 + noise(.7, 1500, 9000) * np.exp(-t * 40); add(hits, q, x, v); wide(hits, q, x, v * .4, .9)
def whoosh(d, v, q, lo=300, hi=3500): add(hits, q, noise(d, lo, hi) * np.sin(np.pi * tl(d) / d) ** 2, v)
whoosh(.12, .5, 0); wood(1.1, .1); add(hits, .1, boom(1.2), .7); add(hits, .11, snow(.35), .3)
whoosh(.2, .35, S["rage"] + .3); wood(.9, S["rage"] + .5); glass(.5, S["rage"] + .5); add(hits, S["rage"] + .5, snow(.4), .35); add(hits, S["rage"] + .5, boom(1.4), .6)
for i in range(5): add(hits, S["pliers"] + .02 + i * .09, crack(5, .05), .5, -.2)
add(hits, S["pliers"], snow(.62), .1); add(hits, S["pliers"] + .4, crack(26, .3), .8); wood(.8, S["pliers"] + .42)
whoosh(.4, .45, S["slipper"] + .28); add(hits, S["slipper"] + .72, fade(np.sin(2 * np.pi * np.cumsum(220 + 900 * tl(.12) / .12) / SR), .01, .03), .35)
for i in range(4): wood(.25, S["slipper"] + .17 + i * .35 / 2)
whoosh(.4, .25, S["switch"] + .1); add(hits, S["switch"] + .53, crack(3, .02), 1.2); wood(.35, S["switch"] + .54); add(hits, S["switch"] + .56, fade(glide(420 * np.exp(-tl(.5) * 6) + 45), .005, .2), .25)
z = S["plug"] + .62; zap = noise(.55, 900, 12000) * (rng.random(int(.55 * SR) // 480 + 1).repeat(480)[:int(.55 * SR)] > .45) * np.exp(-tl(.55) * 5); add(hits, z, zap, .7); wide(hits, z, zap, .2); wood(.5, z)
for i in range(3): add(hits, S["glow"] + .05 + i * .62, heart(), .55)
wood(.3, S["palms"] + .4); glass(.12, S["palms"] + .4); wood(.3, S["palms"] + .6); glass(.12, S["palms"] + .6)
d = S["swap"] - S["wave"]; wood(1., S["wave"]); glass(.5, S["wave"]); add(hits, S["wave"], boom(1.2), .7); add(hits, S["wave"], snow(d + .1) * np.linspace(.4, 1, len(tl(d + .1))), .55); add(hits, S["wave"] - .6, riser(.6), .3)
# --- тишина после обмена: чай, вальс из соседнего радио (своя мелодия), глухие удары по стеклу
def pluck(f, d=.5): t = tl(d); return fade(sum(np.sin(2 * np.pi * f * h * t) / h ** 1.6 for h in (1, 2, 3)) * np.exp(-t * 6), .004, .05)
for i, k in enumerate((-12, 7, 4, -5, 9, 5, -12, 12, 7, -7, 11)): add(bg, S["swap"] + .12 + i * .28, band(pluck(440 * 2 ** (k / 12)), 350, 2600), .22 if i % 3 else .3, .35)
add(hits, S["swap"] + .12, np.sin(2 * np.pi * 3100 * tl(.3)) * np.exp(-tl(.3) * 16), .15, -.3)
sip = noise(.45, 1200, 5200) * np.sin(np.pi * tl(.45) / .45) * (.5 + .5 * np.sin(2 * np.pi * 34 * tl(.45))); add(hits, S["swap"] + .85, sip, .3, -.1); add(hits, S["swap"] + 1.6, np.sin(2 * np.pi * 2700 * tl(.3)) * np.exp(-tl(.3) * 16), .15, -.3)
for q in np.arange(S["swap"] + .1, S["doze"], .21): x = band(noise(.12, 60, 900) * np.exp(-tl(.12) * 40), 60, 700); add(hits, q, x, .5 if q > S["inside"] else .22, -.3 if q < S["inside"] else 0)
yawn = band(breath(.6, 1400), 200, 1400); add(hits, S["doze"], yawn, .3)
c = S["doze"] + .46; add(hits, c, crack(3, .02), 1.4); wood(.4, c)
e = END - S["stamp"]; add(hits, S["stamp"], snow(e) * np.linspace(.35, 1, len(tl(e))) * (np.sin(2 * np.pi * 9 * tl(e)) > -.6), .4); add(hits, S["stamp"], fade(np.sign(glide(np.where(np.sin(2 * np.pi * 11 * tl(e)) > 0, 1000, 640.))), .004, .01), .06); add(hits, S["stamp"], boom(.7), .5)
add(hits, END, glide(6000 * np.exp(-tl(.35) * 14) + 60) * np.exp(-tl(.35) * 9), .5); add(hits, END, crack(4, .02), 1.5); wide(hits, END, boom(1.), .3, .6)
# --- сведение: под словами фон не ближе 9 дБ к голосу
fon = bg + hits
for l in L:
    i, j = int(l["start"] * SR), int(l["end"] * SR); p = lambda x: np.sqrt((x[:, i:j] ** 2).mean()) + 1e-9; r = p(vox) / p(fon)
    fon *= 1 - (1 - np.clip(r / 2.9, .1, 1)) * np.clip((tt - l["start"] + .02) / .05, 0, 1) * np.clip((l["end"] + .04 - tt) / .06, 0, 1)
mix = np.tanh((vox * 1.2 + fon * 1.2) * 1.1) * .95 * np.clip((TOT - tt) / .1, 0, 1)
with wave.open("out/mix.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32000).astype("<i2").tobytes())
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print("голос минус фон, дБ:", *(f'{l["who"]}{i}:{db(vox[:, int(l["start"] * SR):int(l["end"] * SR)]) - db(fon[:, int(l["start"] * SR):int(l["end"] * SR)]):.0f}' for i, l in enumerate(L)))
