"""Голоса ElevenLabs + рояль в кадре + шумы + музыка (score.py) -> out/mix.wav. `clean` — без музыки, рояль в кадре остаётся."""
import json, wave
from score import *
D = json.load(open("out/timing.json")); TOT = D["total"]; N = int(TOT * SR); tt = np.arange(N) / SR; L = D["lines"]; S = {s["id"]: s["start"] for s in D["shots"]}; O = [s["id"] for s in D["shots"]]; E = lambda k: S[O[O.index(k) + 1]]
m = Mix(N); end = lambda i: L[i]["end"]
# --- голоса: рассказ у самого микрофона, разговор в большой комнате
raw = {"n": load("voice/arkady.mp3", "atempo=1.05"), "t": load("voice/arkady.mp3"), "h": load("voice/host.mp3")}; WET = {"n": (.025, .6), "t": (.09, .9), "h": (.09, .9)}
for l in L:
    who = l["who"]; _, a, b = l["src"]; a = max(0, a - .05); q0 = l["start"] - .05; x = lvl(fade(raw[who][int(a * SR):int((b + .06) * SR)], .008, .07))
    if who in "nh": m.add(m.vox, q0, .16 * lvl(band(x, 70, 230), .04))
    m.add(m.vox, q0, x); m.wide(m.vox, q0, x, *WET[who])
# --- рояль в кадре: Лиза, Аркадий, хозяин
P = Piano(N); LV = {5: 1.0, 8: 1.35, 13: 1.05}
for q, n, v, who in D["notes"]: P.play(q, n, v, LV[v] * (1.15 if who == "h" else 1), 1.5 if v == 13 else .5, .6)
key = P.out(.3, 1.6)
# --- шумы: мягкие, без скрипов, скрежета и жужжания (../series-rules.md)
def step(a, b, d=.45, v=.26): [m.wood(q, v, 55) for q in np.arange(a, b, d)]
def soft(k, d=.3, v=.1): m.whoosh(S[k] - .08, d, v, 250, 2200)
for k in ("liza0", "wide0", "host0", "ark0", "word0", "phone", "road", "liza1", "turn", "sly", "loom", "noeyes", "down", "past", "now", "sit", "maestro"): soft(k)
m.heart(S["ark0"], S["blank"], .6, .7); m.heart(S["stave"], S["beda"], .55, .6); m.heart(S["hush"], S["g1"], .6, .6); m.heart(S["done"], S["lock"], .5, .7); m.heart(S["where"], S["shut"], .55, .75)
m.ding(S["intro"] + .25, 880, .12, 3); m.clack(S["tune"] + .5, .25); m.clack(S["tune"] + .9, .25)
hum = (np.sin(2 * np.pi * 98 * tl(2.)) + .5 * np.sin(2 * np.pi * 196 * tl(2.)) + .25 * np.sin(2 * np.pi * 294 * tl(2.))); m.hit(S["fridge"] + .05, fade(hum[:int((E("fridge") - S["fridge"]) * SR)], .1, .15), .045); m.hit(S["kettle"], fade(noise(E("kettle") - S["kettle"], 900, 5000), .2, .15), .05)
m.wood(end(11) - .1, .9, 48); m.boom(end(11) - .1, .5, 1.2)
for q in (0, .12, .24, .36, .9, 1.02, 1.14, 1.26): m.ding(S["phone"] + .15 + q, 1244, .06, 12)
m.wind([(S["road"], S["tree"]), (S["door"], S["back0"])], .1); m.clack(S["door"] + .02, .5); m.ding(S["tree"] + .1, 1760, .06, 6); m.ding(S["tree"] + .25, 2093, .05, 6)
[m.paper(S["week"] + .1 + i * .16, .16, .16) for i in range(7)]; m.wood(S["loom"] + .15, .4, 50); [m.ding(S[k] + .02, 330, .05, 4) for k in ("b1", "b2", "b3", "b4")]
m.stamp(end(40) + .04, .7)
for q in (.55, .95, 1.35): m.wood(S["floor"] + q, .85, 45); m.boom(S["floor"] + q, .3, .7)
m.wood(S["lid"] + .75, .5, 60); m.whoosh(S["lid"] + .2, .6, .14, 200, 1500); m.paper(S["sign"] + .1, .1, .4)
step(S["leave"] + .1, S["lock"], .42, .3); m.clack(S["lock"] + .32, .7); m.wood(S["lock"] + .32, .5, 60); m.wood(S["sit"] + .85, .45, 50); step(S["sit"] + .1, S["sit"] + .8, .36, .3)
m.wood(S["shut"] + .32, 1.3, 42); m.boom(S["shut"] + .32, .8, 1.6); m.wide(m.hits, S["shut"] + .32, band(hum[:SR // 2], 60, 400) * np.exp(-tl(.5) * 6), .05, 2.); [m.clack(S["lights"] + q, .7) for q in (.35, .8, 1.25)]; m.boom(S["lights"] + 1.25, .3)
# --- сведение: под словами фон и музыка тише голоса, ноты в кадре важнее музыки
import sys
vox, fon = m.vox, m.bg + m.hits; mus, pad = build(D, S, L, N)
if "clean" in sys.argv: mus, pad = mus * 0, pad * 0
rms = lambda x: np.sqrt((x ** 2).mean()) + 1e-9; loud = np.zeros(N)
for q, n, v, who in D["notes"]:
    if v == 13: loud = np.maximum(loud, np.interp(tt, [q - .06, q, q + .6, q + 1.4], [0, 1, 1, 0]))
mus = mus * 1.5 * (1 - .75 * loud)
for l in L:
    i, j = int(l["start"] * SR), int(l["end"] * SR); v = rms(vox[0, i:j]); g = np.clip((tt - l["start"] + .16) / .12, 0, 1) * np.clip((l["end"] + .1 - tt) / .12, 0, 1)
    for z, r in ((fon, 3.6), (mus, 4.2), (key, 3.2)): z *= 1 - (1 - np.clip(v / rms(z[:, i:j]) / r, .12, 1)) * g
mix = np.tanh((vox * 1.25 + fon * .8 + mus + pad + key) * 1.1) * .95 * np.clip((TOT - tt) / .8, 0, 1)
with wave.open("out/mix-clean.wav" if "clean" in sys.argv else "out/mix.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32000).astype("<i2").tobytes())
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); cut = lambda x, l: x[..., int(l["start"] * SR):int(l["end"] * SR)]
for name, z in (("шумы", fon), ("музыка", mus), ("рояль в кадре", key)): q = [db(cut(vox, l)) - db(cut(z, l)) for l in L]; print("голос минус %s, дБ: мин %.1f, реплика %d; среднее %.1f" % (name, min(q), int(np.argmin(q)), np.mean(q)))
print("уровни, дБ: голос %.1f, музыка %.1f, рояль %.1f, шумы %.1f, пик %.2f" % (np.mean([db(cut(vox, l)) for l in L]), db(mus), db(key), db(fon), np.abs(mix).max()))
