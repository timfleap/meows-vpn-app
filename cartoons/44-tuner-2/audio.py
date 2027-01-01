"""Голоса ElevenLabs + ноты в кадре + шумы + музыка (score.py) -> out/mix.wav. `clean` — без музыки, `novox` — без голосов (проверять шумы). Скрипов, скрежета и жужжания нет и быть не должно."""
import json, wave
from score import *
D = json.load(open("out/timing.json")); TOT = D["total"]; N = int(TOT * SR); tt = np.arange(N) / SR; L = D["lines"]; S = {s["id"]: s["start"] for s in D["shots"]}; end = lambda i: L[i]["end"]; m = Mix(N)
# --- голоса: рассказ у самого микрофона, разговор — в подвале
raw = {"n": load("voice/arkady.mp3", "atempo=1.08"), "t": load("voice/arkady.mp3"), "h": load("voice/host.mp3"), "d": load("voice/ded.mp3")}; WET = {"n": (.025, .6), "t": (.1, 1.), "h": (.1, 1.), "d": (.12, 1.2)}
for l in L:
    who = l["who"]; _, a, b = l["src"]; a = max(0, a - .05); q0 = l["start"] - .05; x = lvl(fade(raw[who][int(a * SR):int((b + .06) * SR)], .008, .07))
    if who in "nh": m.add(m.vox, q0, .16 * lvl(band(x, 70, 230), .04))
    m.add(m.vox, q0, x); m.wide(m.vox, q0, x, *WET[who])
# --- ноты в кадре: струны, рука на клавишах, память о Лизе
P = Piano(N); LV = {"s": .85, "t": 2.1, "l": .9}
for q, n, v, who in D["notes"]:
    P.play(q, n, v, LV[who] * (1.5 if S["d1"] < q < S["da"] else 1), 1.5 if v == 13 else .7, .6)
    if S["d1"] < q < S["da"]: P.play(q, n - 12, v, .6, 1.2, .6)                                        # ответ из-за двери гуще
key = P.out(.4, 2.2)
# --- шумы
def soft(k, d=.3, v=.1): m.whoosh(S[k] - .08, d, v, 250, 2200)
def drop(q, v=.1): t = tl(.16); x = np.sin(2 * np.pi * np.cumsum(620 + 900 * (t / .16) ** 1.6) / SR) * np.exp(-t * 26) * np.minimum(1, t * 400); m.hit(q, x, v); m.wide(m.hits, q, x, v * .7, 1.6) # капля
def knock(q, v=.85, lo=46): m.wood(q, v, lo); m.boom(q, v * .36, .8); m.wide(m.hits, q, band(noise(.1, 90, 420), 90, 420) * np.exp(-tl(.1) * 40), v * .5, 1.4)   # кулак по толстой двери
def child(q, v=.5): x = glide(150 + 120 * np.exp(-tl(.2) * 60)) * np.exp(-tl(.2) * 30) + .35 * noise(.2, 250, 1600) * np.exp(-tl(.2) * 70); m.hit(q, x, v); m.wide(m.hits, q, x, v * .5, 1.2)  # детский кулачок
def step(a, b, d=.42, v=.28): [m.wood(q, v, 55) for q in np.arange(a, b, d)]
for k in ("face0", "opens", "who", "before", "cold", "old", "lie", "told", "strings", "more", "quiet", "money", "you", "if1", "ans", "hold", "three", "all", "save", "wait"): soft(k)
m.whoosh(.12, .6, .16, 200, 1600); m.paper(S["pay"] + 1.5, .1, .35); [m.clack(S["pay"] + q, .16) for q in (.35, .95)]; m.whoosh(S["door"] - .02, .6, .2, 160, 1800); m.stamp(S["door"] + .5, .5)
m.whoosh(S["hatch"] + .05, .6, .22, 200, 2400); m.wood(S["hatch"] + .98, .8, 50); m.boom(S["hatch"] + .98, .35, .9); step(S["stairs"] + .05, S["steel"], .36, .4)
[m.ding(S["four"] + .05 + i * .11, 330, .04, 6) for i in range(4)]; [m.clack(S["tries"] + q, .5) for q in (.75, 1.05)]; m.ding(S["fork"] + .12, 440, .1, 2.5)
for i, q in enumerate(np.arange(S["clock"] + .1, S["knock"] - .1, .5)): m.hit(q, noise(.03, 900, 4200) * np.exp(-tl(.03) * 170), .5); m.wood(q, .1, 200)
for q in (.2, .62, 1.04): knock(S["bang"] + q, .6)
m.whoosh(S["tie"] + .35, .5, .18, 250, 2400); m.whoosh(S["blind1"] + .1, .5, .16, 200, 1600); m.heart(S["blind1"] + .5, S["stop"] - .3, .6, .6); m.heart(S["told"], S["dark"], .6, .7)
for q in (S["dark"] + 1.2, S["drip"] + .32, S["drip"] + .95, S["strings"] + .8): drop(q, .12)
[m.ding(S[k] + .02, 330, .04, 4) for k in ("b1", "b2", "b3", "b4")]; m.stamp(S["bah"] + .08, .7); m.paper(S["sign"] + .3, .1, .4)
[child(S["tap"] + q, .6) for q in (1.72, 2.12, 2.52)]; [child(S["fist"] + q, .42) for q in (.15, .55, .95)]; m.paper(S["money"] + .2, .1, .35)
for i, q in enumerate(np.arange(S["if2"] + .05, S["ans"] - .1, .5)): m.hit(q, noise(.03, 900, 4200) * np.exp(-tl(.03) * 170), .5); m.wood(q, .1, 200)
m.heart(S["hold"], S["p4"], .42, .42); [m.ding(S[k] + .24, 660, .05, 5) for k in ("p1", "p2", "p3", "p4")]
for i, q in enumerate((.08, .3, .52)): m.wood(S["clunk"] + q, .42, 62 - i * 6); m.clack(S["clunk"] + q, .3); m.boom(S["clunk"] + q, .13 + .05 * i, 1.)          # засовы
m.stamp(S["ded"] + 1.2, .6); m.heart(S["all"] + .2, S["ask"], .5, .6); m.whoosh(S["ajar"] + .2, 2.2, .2, 90, 700); m.boom(S["ajar"] + .2, .5, 1.8); [m.ding(S["arkasha"] + .2 + i * .13, f, .025, 4) for i, f in enumerate((880, 1046, 1318, 1046))]
# --- сведение: под словами фон и музыка тише голоса, ноты в кадре важнее музыки
vox, fon = m.vox, m.bg + m.hits; mus, pad = build(D, S, L, N)
if "clean" in sys.argv: mus, pad = mus * 0, pad * 0
rms = lambda x: np.sqrt((x ** 2).mean()) + 1e-9; loud = np.zeros(N)
for q, n, v, who in D["notes"]:
    if v > 5: loud = np.maximum(loud, np.interp(tt, [q - .06, q, q + .6, q + 1.4], [0, 1, 1, 0]))
mus = mus * 1.5 * (1 - .7 * loud)
for l in L:
    i, j = int(l["start"] * SR), int(l["end"] * SR); v = rms(vox[0, i:j]); g = np.clip((tt - l["start"] + .16) / .12, 0, 1) * np.clip((l["end"] + .1 - tt) / .12, 0, 1)
    for z, r in ((fon, 3.6), (mus, 4.2), (key, 3.2)): z *= 1 - (1 - np.clip(v / rms(z[:, i:j]) / r, .12, 1)) * g
mix = np.tanh((vox * (0 if "novox" in sys.argv else 1.25) + fon * .8 + mus + pad + key) * 1.1) * .95 * np.clip((TOT - tt) / .8, 0, 1)
with wave.open("out/mix-clean.wav" if "clean" in sys.argv else "out/mix-novox.wav" if "novox" in sys.argv else "out/mix.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32000).astype("<i2").tobytes())
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); cut = lambda x, l: x[..., int(l["start"] * SR):int(l["end"] * SR)]
for name, z in (("шумы", fon), ("музыка", mus), ("рояль в кадре", key)): q = [db(cut(vox, l)) - db(cut(z, l)) for l in L]; print("голос минус %s, дБ: мин %.1f, реплика %d; среднее %.1f" % (name, min(q), int(np.argmin(q)), np.mean(q)))
print("уровни, дБ: голос %.1f, музыка %.1f, рояль %.1f, шумы %.1f, пик %.2f" % (np.mean([db(cut(vox, l)) for l in L]), db(mus), db(key), db(fon), np.abs(mix).max()))
