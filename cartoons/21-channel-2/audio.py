"""Голоса ElevenLabs + синтез (удары, помехи, гул 50 Гц, искры, чай, щелчок кинескопа) -> out/mix.wav. Чужих сэмплов нет."""
import json, sys, wave
sys.path.insert(0, "../06-last-call")
from synth import *
T = json.load(open("out/timing.json")); TOT = T["total"]; N = int(TOT * SR); tt = np.arange(N) / SR; L = T["lines"]; S = {s["id"]: s["start"] for s in T["shots"]}; END = S["title"]
vox, bg, hits = (np.zeros((2, N)) for _ in range(3))
def add(bus, at, x, v=1., pan=0.):
    i = int(max(0, at) * SR); x = x[:max(0, N - i)]; bus[0, i:i + len(x)] += x * v * min(1, 1 - pan); bus[1, i:i + len(x)] += x * v * min(1, 1 + pan)
def wide(bus, at, x, v, d=1.2, br=5000): add(bus, at, verb(x, d, br, 1), v, -1); add(bus, at, verb(x, d, br, 2), v, 1)
def lvl(y, r=.15): return y * np.clip(r / np.sqrt(np.mean(y[np.abs(y) > min(.012, .15 * np.abs(y).max())] ** 2) + 1e-9), .3, 12)
env = lambda *p: np.interp(tt, [a for a, _ in p], [b for _, b in p])
# --- голоса: мужик у микрофона; диктор и мужик после обмена — из динамика телевизора
raw = {k: load(f"voice/{k}.mp3") for k in ("man", "anchor")}
prev = {"man": 0, "anchor": 0}
for i, l in enumerate(L):
    k, a, b = l["src"]; pre = min(.16, max(0, a - prev[k])); prev[k] = b; a -= pre; q0 = l["start"] - pre  # запас: метка слова бывает позже самого звука
    x = lvl(fade(raw[k][int(a * SR):int(b * SR)], .01, .05)); box = l["who"] == "d" or i >= 18
    if box: x = lvl(np.tanh(2.2 * band(x, 330, 3600) / .3))
    else: add(vox, q0, .25 * lvl(band(x, 70, 230), .04))
    add(vox, q0, x); wide(vox, q0, x, .1 if box else .05, .5)
# --- гул сети: после шнура громче, к обмену на максимум; выкрученный «ЗВУК» оставляет полную тишину
MUTE = S["mute"] + .95; hum = sum(np.sin(2 * np.pi * 50 * h * tt) / h ** .9 for h in (1, 2, 3, 4, 6)) + .15 * np.sign(np.sin(2 * np.pi * 100 * tt))
bg += hum * .05 * env((0, .3), (S["dive"], .4), (S["glow"], .7), (S["eyes"], 1.6), (S["palms"], 1), (S["onair"], 1.4), (S["wave"], 2.6), (S["pull"], 3), (S["pull"] + .9, .3), (S["mute"], .3), (MUTE, 0), (S["beg"], .15), (S["stamp"], .5), (END, 2), (END + .01, 0), (TOT, 0))
for c in (0, 1): bg[c] += np.roll(noise(TOT, 2500, 9000)[:N], c * 7000) * .012 * (tt < END)
P = S["pull"]; add(bg, 0, fade(cluster(P, 41, 6), .05, .05) * np.interp(tl(P), [0, S["dark"], S["eyes"], P], [.4, .7, .6, 1.2]), .16)
for q in np.arange(.4, S["switch"], .5): add(bg, q, noise(.03, 900, 5000) * np.exp(-tl(.03) * 190), .1, .4)
def snow(d, v=1.): return fade(noise(d, 700, 11000) * (.75 + .25 * np.sign(np.sin(2 * np.pi * 47 * tl(d)))), .004, .05) * v
def wood(v, q): x = np.tanh(3 * glide(80 + 130 * np.exp(-tl(.4) * 40)) * np.exp(-tl(.4) * 14)) + .6 * noise(.4, 200, 3200) * np.exp(-tl(.4) * 45); add(hits, q, x, v); wide(hits, q, x, v * .3, .6)
def glass(v, q): t = tl(.7); x = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * (7 + i * 2)) for i, f in enumerate((1730, 2590, 3410, 4870))) * .25 + noise(.7, 1500, 9000) * np.exp(-t * 40); add(hits, q, x, v); wide(hits, q, x, v * .4, .9)
def whoosh(d, v, q, lo=300, hi=3500): add(hits, q, noise(d, lo, hi) * np.sin(np.pi * tl(d) / d) ** 2, v)
def ratchet(q, d, v=.4, n=.09):
    for x in np.arange(q, q + d, n): add(hits, x, crack(4, .04), v * (.8 + .4 * rng.random()), -.2)
def ding(q, f=3100, v=.15): add(hits, q, np.sin(2 * np.pi * f * tl(.3)) * np.exp(-tl(.3) * 16), v, -.3)
def pop(q, a, b, v=.3, d=.12): add(hits, q, fade(np.sin(2 * np.pi * np.cumsum(a + (b - a) * tl(d) / d) / SR), .01, .03), v)
# --- первая половина: драка с телевизором
h = S["hit"]; whoosh(.12, .5, h); wood(1.1, h + .1); add(hits, h + .1, boom(1.2), .7); add(hits, h + .11, snow(.35), .3)
r = S["rage"] + .5; whoosh(.2, .35, r - .2); wood(.9, r); glass(.5, r); add(hits, r, snow(.4), .35); add(hits, r, boom(1.4), .6); add(hits, S["shock"], breath(.4, 1800), .3)
ratchet(S["knob"], .9); d = S["burst"] - S["fuzz"]; add(hits, S["fuzz"], snow(d) * (.5 + .5 * np.abs(np.sin(tl(d) * 15))), .22); ratchet(S["fuzz"], d - .1, .25, .21); ratchet(S["burst"], .7, .35)
b = S["burst"] + .86; add(hits, b, crack(26, .3), .9); wood(.9, b + .02); add(hits, b, boom(.8), .5)
whoosh(.35, .45, S["slipper"] + .2); pop(S["slipper"] + .6, 220, 1100, .35)
for i in range(5): pop(S["toes"] + .15 + i * .16, 700 + i * 90, 900 + i * 90, .09, .06)
for i in range(5): wood(.28, S["back"] + .14 + i * .286)
d = S["switch"] - S["sleeve"]; stretch = band(glide(np.interp(tl(d), [0, d * .5, d], [90, 170, 260]) + 14 * np.sin(2 * np.pi * 10 * tl(d))), 80, 1800); add(hits, S["sleeve"], fade(stretch, .05, .2), .22); whoosh(.7, .4, S["back"] + .4); whoosh(.8, .45, S["sleeve"], 200, 1800)
c = S["switch"] + .53; add(hits, c, crack(3, .02), 1.3); wood(.4, c + .01); add(hits, c + .03, fade(glide(420 * np.exp(-tl(.5) * 6) + 45), .005, .2), .25)
for q in (.5, .74): pop(S["dark"] + q, 1500, 900, .12, .05)
add(hits, S["dark"] + .1, heart(), .5); add(hits, S["dark"] + .8, heart(), .5); ratchet(S["sound"] + 1.1, .5, .35, .08); add(hits, S["sound"] + 1.1, boom(1.4), .5)
whoosh(.7, .7, S["dive"], 250, 3000); z = S["plug"] + .62; zap = noise(.55, 900, 12000) * (rng.random(int(.55 * SR) // 480 + 1).repeat(480)[:int(.55 * SR)] > .45) * np.exp(-tl(.55) * 5); add(hits, z, zap, .7); wide(hits, z, zap, .2); wood(.6, z)
for q in np.arange(S["prong"] + .1, S["palms"], .72): add(hits, q, heart(), .5 if q < S["eyes"] else .8)
# --- эфир и обмен
for q in (.4, .6): wood(.4, S["palms"] + q); glass(.15, S["palms"] + q)
v = L[14]["words"][2]["t"]; add(hits, v, boom(1.8), .8); wide(hits, v, boom(1.4), .4, 1.5)
w = S["wave"]; d = P + .5 - w; wood(1., w); glass(.5, w); add(hits, w, snow(d) * np.interp(tl(d), [0, P - w, d], [.35, 1, 0]), .55); add(hits, P - .9, riser(.9), .35); wood(1., P); add(hits, P, boom(1.6), .8); whoosh(1.1, .4, P + .1, 120, 1400)
# --- после обмена: вальс из соседнего радио (своя мелодия), чай, удары по стеклу изнутри
def pluck(f, d=.5): t = tl(d); return fade(sum(np.sin(2 * np.pi * f * h * t) / h ** 1.6 for h in (1, 2, 3)) * np.exp(-t * 6), .004, .05)
W = (-12, 7, 4, -5, 9, 5, -12, 12, 7, -7, 11, 7, -5, 9, 4, -12, 7, 4, -12, 0, 4)
for i, q in enumerate(np.arange(P + 1, MUTE - .1, .28)): (abs(q - L[15]["start"] - .1) > .2) and add(bg, q, band(pluck(440 * 2 ** (W[i % 21] / 12)), 350, 2600), .22 if i % 3 else .3, .35)
def sip(q): x = noise(.45, 1200, 5200) * np.sin(np.pi * tl(.45) / .45) * (.5 + .5 * np.sin(2 * np.pi * 34 * tl(.45))); add(hits, q, x, .3, -.1)
ding(S["swap"] + 1.75); sip(S["swap"] + .85); sip(S["sip"] + .45); ding(S["sip"] + 1.2, 2700)
for q in np.arange(P + .8, MUTE, .21):
    if abs(q - L[15]["start"] - .05) < .2: continue
    x = band(noise(.12, 60, 900) * np.exp(-tl(.12) * 40), 60, 700); add(hits, q, x, .5 if q > S["inside"] else .22)
ratchet(S["mute"] + .25, .7, .4, .07); add(hits, MUTE, crack(3, .02), 1.2)
add(hits, S["beg"] + .02, heart(), .5); add(hits, S["beg"] + .8, heart(), .5); add(hits, S["doze"], band(breath(.8, 1400), 200, 1400), .3)
c = S["stamp"] - .3; add(hits, c, crack(3, .02), 1.4); wood(.4, c); add(hits, c, snow(.3), .2); k = S["stamp"] + .95
e = END - k; add(hits, k, snow(e) * np.linspace(.5, 1, len(tl(e))) * (np.sin(2 * np.pi * 9 * tl(e)) > -.6), .42); add(hits, k, fade(np.sign(glide(np.where(np.sin(2 * np.pi * 11 * tl(e)) > 0, 1000, 640.))), .004, .01), .06); wood(.9, k); add(hits, k, boom(1.), .7)
add(hits, END, glide(6000 * np.exp(-tl(.35) * 14) + 60) * np.exp(-tl(.35) * 9), .5); add(hits, END, crack(4, .02), 1.5); wide(hits, END, boom(1.6), .4, .9); ding(END + .6, 1300, .2)
for i in range(3): add(hits, END + 1 + i * .21, band(noise(.12, 60, 900) * np.exp(-tl(.12) * 40), 60, 700), .5)
# --- сведение: под словами фон не ближе 9 дБ к голосу
fon = bg + hits
for l in L:
    i, j = int(l["start"] * SR), int(l["end"] * SR); p = lambda x: np.sqrt((x[:, i:j] ** 2).mean()) + 1e-9; r = p(vox) / p(fon)
    fon *= 1 - (1 - np.clip(r / 2.9, .1, 1)) * np.clip((tt - l["start"] + .02) / .05, 0, 1) * np.clip((l["end"] + .04 - tt) / .06, 0, 1)
mix = np.tanh((vox * 1.2 + fon * 1.2) * 1.1) * .95 * np.clip((TOT - tt) / .1, 0, 1)
with wave.open("out/mix.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32000).astype("<i2").tobytes())
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print("голос минус фон, дБ:", *(f'{l["who"]}{i}:{db(vox[:, int(l["start"] * SR):int(l["end"] * SR)]) - db(fon[:, int(l["start"] * SR):int(l["end"] * SR)]):.0f}' for i, l in enumerate(L)))
