"""Голоса ElevenLabs + синтез (пианино, ручка, ветер, шаги, стук, дверь) -> out/mix.wav. Чужих сэмплов нет."""
import json, sys, wave
sys.path.insert(0, "../06-last-call")
from synth import *
T = json.load(open("out/timing.json")); TOT = T["total"]; N = int(TOT * SR); tt = np.arange(N) / SR; L = T["lines"]; S = {s["id"]: s["start"] for s in T["shots"]}
vox, bg, mus, hits = (np.zeros((2, N)) for _ in range(4)); wd = lambda i, k: L[i]["words"][k]["t"]
def add(bus, at, x, v=1., pan=0.):
    i = int(max(0, at) * SR); x = x[:max(0, N - i)]; bus[0, i:i + len(x)] += x * v * min(1, 1 - pan); bus[1, i:i + len(x)] += x * v * min(1, 1 + pan)
def wide(bus, at, x, v, d=1.6, br=5000): add(bus, at, verb(x, d, br, 1), v, -1); add(bus, at, verb(x, d, br, 2), v, 1)
def lvl(y, r=.15): return y * np.clip(r / np.sqrt(np.mean(y[np.abs(y) > min(.012, .15 * np.abs(y).max())] ** 2) + 1e-9), .3, 12)
env = lambda *p: np.interp(tt, [a for a, _ in p], [b for _, b in p])
# --- голоса: рассказчик у микрофона, письмо — с эхом, бабушка — в комнате
raw = {k: load(f"voice/{k}.mp3") for k in ("narrator", "son", "baba")}
for l in L:
    k, a, b = l["src"]; x = lvl(fade(raw[k][int(a * SR):int(b * SR)], .012, .05)); at = l["start"]; add(vox, at, x)
    if l["who"] == "n": add(vox, at, .3 * lvl(band(x, 70, 230), .04))
    wide(vox, at, x, {"n": .04, "s": .22, "b": .1}[l["who"]], {"n": .8, "s": 1.9, "b": .5}[l["who"]])
# --- фон: печка и ходики в избе, ветер на улице
out = env((0, .15), (S["grisha"] - .05, .15), (S["grisha"], 1), (S["letter0"], 1), (S["letter0"] + .1, .2), (S["walk"] - .05, .2), (S["walk"], 1), (S["cal"], 1), (S["cal"] + .05, .15), (S["door"], .15), (S["door"] + .9, 1.5), (TOT, 1.2))
for c in (0, 1): bg[c] += np.roll(noise(TOT, 180, 900)[:N], c * 9000) * (.6 + .4 * np.sin(tt * 2.1 + c)) * .035 * out
for i, q in enumerate(np.arange(0, S["door"], .5)): add(bg, q, noise(.03, 900, 5000) * np.exp(-tl(.03) * 190), .1 if i % 2 else .07, .3)
# --- музыка: одинокое пианино, ре минор; на «ответил» всё обрывается вниз
def piano(fr, d=2.6): t = tl(d); return fade(sum(np.sin(2 * np.pi * fr * h * (1 + .0004 * h * h) * t) * np.exp(-t * (1.5 + .9 * h)) / h ** 1.5 for h in range(1, 7)), .004, .2)
n = lambda k: 293.66 * 2 ** (k / 12)
for i, k in enumerate((0, 7, 12, 15, 14, 12, 7, 3)): q = .05 + i * .52; wide(mus, q, piano(n(k)), .05, 1.8); add(mus, q, piano(n(k)), .08)
for q, k in ((.05, -24), (2.13, -28), (S["grisha"], -21), (S["letter"], -28), (S["walk"], -24)): add(mus, q, piano(n(k), 3.2), .16)
for i, k in enumerate((3, 7, 10, 14, 12, 7)): q = S["letter"] + .1 + i * .56; wide(mus, q, piano(n(k)), .06, 2.2); add(mus, q, piano(n(k)), .06)
add(mus, S["walk"], fade(riser(S["knock"] - S["walk"]), .5, .03), .07); add(mus, S["grisha"], fade(cluster(S["knock"] - S["grisha"], 55, 5), .8, .05), .08)
# --- события
def slam(q, v): wide(hits, q, boom(2.2), v * .6, 1.8); add(hits, q, boom(2.), v * .5)
slam(.0, .45); slam(wd(1, 4) - .04, .8); slam(wd(4, 1) - .04, .6); slam(S["son"], .35)
for i in range(9): add(hits, .02 + i * .115, fade(noise(.09, 2500, 9000), .02, .04), .05 + .02 * (i % 3), .15)
add(hits, S["letter0"], fade(noise(.25, 1500, 8000), .03, .15), .12); add(hits, S["letter"] + .02, fade(noise(.3, 1200, 7000), .05, .2), .1)
for i in range(4): add(hits, S["walk"] + .12 + i * .374, crack(14, .16), .3, -.1 + .2 * (i % 2))
add(hits, S["cal"] + .1, fade(noise(.4, 900, 9000) * np.linspace(.3, 1, int(.4 * SR)), .02, .1), .2)
for i in range(3):
    x = np.tanh(3 * glide(95 + 90 * np.exp(-tl(.22) * 60)) * np.exp(-tl(.22) * 26)) + .5 * noise(.22, 200, 2600) * np.exp(-tl(.22) * 60); add(hits, S["knock"] + .1 + i * .28, x, .75); wide(hits, S["knock"] + .1 + i * .28, x, .25, .7)
for q in (S["knock"] + .95, S["hope"] + .55, S["door"] + .1, S["door"] + .7): add(hits, q, heart(), .4)
wide(hits, S["door"] + .02, creak(1.3, 60), .3, .8); add(hits, S["door"] + .02, creak(1.3, 60), .3); slam(S["door"] + .55, .8)
add(mus, S["door"] + .5, fade(cluster(TOT - S["door"] - .5, 73, 6), .05, .4), .16); wide(mus, S["door"] + .55, piano(n(-12), 1.6), .2, 1.8)
# --- сведение: под словами фон не ближе 9 дБ к голосу
fon = bg + mus + hits
for l in L:
    i, j = int(l["start"] * SR), int(l["end"] * SR); p = lambda x: np.sqrt((x[:, i:j] ** 2).mean()) + 1e-9; r = p(vox) / p(fon)
    fon *= 1 - (1 - np.clip(r / 3, .1, 1)) * np.clip((tt - l["start"] + .1) / .1, 0, 1) * np.clip((l["end"] + .12 - tt) / .12, 0, 1)
mix = np.tanh((vox * 1.2 + fon * 1.2) * 1.1) * .95 * np.clip((TOT - tt) / .35, 0, 1)
with wave.open("out/mix.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32000).astype("<i2").tobytes())
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print("голос минус фон, дБ:", *(f'{l["who"]}{i}:{db(vox[:, int(l["start"] * SR):int(l["end"] * SR)]) - db(fon[:, int(l["start"] * SR):int(l["end"] * SR)]):.0f}' for i, l in enumerate(L)))
