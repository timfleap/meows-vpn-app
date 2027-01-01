"""Голоса ElevenLabs + ноты в кадре + шумы + музыка (score.py) -> out/mix.wav. `clean` — без музыки, `novox` — без голосов (проверять шумы). Скрипов, скрежета и жужжания нет и быть не должно."""
import json, wave
from score import *
D = json.load(open("out/timing.json")); TOT = D["total"]; N = int(TOT * SR); tt = np.arange(N) / SR; L = D["lines"]; S = {s["id"]: s["start"] for s in D["shots"]}; end = lambda i: L[i]["end"]; m = Mix(N)
# --- голоса: рассказ у самого микрофона, разговор — в мастерской; «Маэстро!» уже из-за двери
raw = {"n": load("voice/arkady.mp3", "atempo=1.08"), "t": load("voice/arkady.mp3"), "h": load("voice/host.mp3"), "d": load("voice/ded.mp3")}; WET = {"n": (.025, .6), "t": (.08, .8), "h": (.09, .9), "d": (.08, .8)}
for i, l in enumerate(L):
    who = l["who"]; _, a, b = l["src"]; a = max(0, a - .05); q0 = l["start"] - .05; x = lvl(fade(raw[who][int(a * SR):int((b + .06) * SR)], .008, .07))
    if who in "nh": m.add(m.vox, q0, .16 * lvl(band(x, 70, 230), .04))
    m.add(m.vox, q0, x); m.wide(m.vox, q0, x, *((.22, 1.8) if i == 66 else (.14, 1.6) if i == 68 else WET[who]))
# --- ноты в кадре: Лиза наверху, буквы, рука Аркадия на пианино деда
P = Piano(N); LV = {"s": .95, "t": 1.9, "l": 1.3}
for q, n, v, who in D["notes"]:
    P.play(q, n, v, LV[who], 1.1 if who == "t" and n != 69 else 1.5, .6)
    if who == "t": P.play(q, n - 12, v, LV[who] * .6, 1.1 if n != 69 else 1.5, .6)
    if n == 63: P.play(q, 62, v, LV[who] * .7, 1.6, .6)                                                   # фальшь: ре и ми-бемоль вместе
    if who != "t" and v == 8: P.play(q, n - 12, 5, LV[who] * .6, 1.5, .6)
key = P.out(.45, 2.5)
# --- шумы
def soft(k, d=.3, v=.1): m.whoosh(S[k] - .08, d, v, 250, 2200)
def fork(q, v=.14, d=3.2, rise=0.): # камертон: чистое ля; rise — отзывается сам, без удара
    t = tl(d); e = np.exp(-t * 1.25) * (np.minimum(1, t / rise) ** 2 if rise else 1); x = np.sin(2 * np.pi * 440 * t) * e + (0 if rise else .3 * np.sin(2 * np.pi * 2756 * t) * np.exp(-t * 9)); x *= np.clip((d - t) / .3, 0, 1); m.hit(q, x, v); m.wide(m.hits, q, x, v * .5, 1.8)
def clap(q, v=.3): x = noise(.09, 700, 3600) * np.exp(-tl(.09) * 60); m.hit(q, x, v); m.wide(m.hits, q, x, v * .4, .7)
for k in ("ears", "open", "hug", "sill", "dsad", "hsad", "falsh", "both", "where", "wait", "never", "turnw", "hold", "behind", "notin", "who", "sit", "askp", "always", "smile", "ears10", "boy", "lizam", "why", "sluh2"): soft(k)
m.whoosh(S["hug"] + .1, .5, .16, 200, 1500); m.wood(S["sill"] + .3, .3, 55); fork(S["tuner"] + .35, .07, 1.3); [m.ding(S[k] + b, 880, .07, 5) for k, b in (("ded1", S["host1"] - S["ded1"] - .53), ("host1", S["wait"] - S["host1"] - .4), ("clean", .37), ("clean", .77))]
[m.ding(S["wall7"] + .2 + i * .11, 440, .035, 6) for i in range(7)]; [fork(S["gift"] + q, .025, 1.6) for q in (.3, .9)]; u = S["strike"] + .95; m.wood(u, .3, 190); fork(u, .16, 3.4)
[fork(S["sing"] + .25 + i * .13, .034, 3.3 - i * .13, .5) for i in range(7)]; m.paper(S["name"] + .42, .14, .4); m.stamp(S["name"] + .64, .5); [m.ding(S["da"] + .05 + i * .08, 330, .03, 5) for i in range(4)]; m.whoosh(S["shift"] + 1.3, .45, .2, 250, 2600); m.clack(S["shift"] + 1.74, .25); m.stamp(S["ad"] + .05, .35)
m.whoosh(S["notin"] + 1., .3, .16, 250, 2400); m.stamp(S["notin"] + 1.1, .35); m.heart(S["run"] + .2, S["sit"] - .3, .5, .55); m.whoosh(S["flinch"] - .03, .25, .2, 250, 2600); [clap(S["praise"] + q, .32) for q in (.02, .35, .7, 1.05, 1.4)]; m.heart(S["beat"] + .1, S["smile"] - .2, .6, .6)
m.heart(S["reads"], S["ears10"] - .1, .55, .7); m.stamp(S["deaf"] + .2, .7); m.whoosh(S["lizam"] + .45, .4, .1, 300, 2200); m.heart(S["why"], S["shout"] - .2, .6, .55); m.whoosh(S["sluh"] + .2, .7, .16, 150, 1200)
m.whoosh(S["shout"] + .3, .4, .2, 250, 2600); m.whoosh(S["shutd"] + .1, S["lock"] - S["shutd"], .3, 90, 800); m.wood(S["lock"] + .03, .9, 42); m.boom(S["lock"] + .03, .6, 1.6)
for i, q in enumerate((.12, .36, .6)): m.wood(S["lock"] + q + .06, .4, 62 - i * 6); m.clack(S["lock"] + q + .06, .3); m.boom(S["lock"] + q + .06, .15 + .05 * i, 1.)          # засовы
m.heart(S["yours"] - .6, S["hook9"], .75, .6); fork(S["hook9"] + .06, .11, 3.4); m.clack(S["hook9"] + .03, .2)
# --- сведение: под словами фон и музыка тише голоса, ноты в кадре важнее музыки
vox, fon = m.vox, m.bg + m.hits; mus, pad = build(D, S, L, N)
if "clean" in sys.argv: mus, pad = mus * 0, pad * 0
rms = lambda x: np.sqrt((x ** 2).mean()) + 1e-9; loud = np.zeros(N)
for q, n, v, who in D["notes"]:
    if v > 5: loud = np.maximum(loud, np.interp(tt, [q - .06, q, q + .5, q + 1.2], [0, 1, 1, 0]))
mus = mus * 1.5 * (1 - .7 * loud); deaf = np.interp(tt, [S["deaf"] + .9, S["reads"], S["ears10"] - .25, S["ears10"]], [0, 1, 1, 0]); mus = mus * (1 - deaf) + np.stack([band(c, 60, 700) for c in mus]) * deaf * .55 ; pad = pad * (1 - deaf)  # слышим его ушами: рояль как из-под воды, без гула
mute = 1 - np.interp(tt, [S["lips"] + .78, S["lips"] + .95, S["drop"] + .02, S["drop"] + .06], [0, 1, 1, 0]); mus, pad, fon, key = (z * mute for z in (mus, pad, fon, key))                                        # «Без звука»: полная тишина
for l in L:
    i, j = int(l["start"] * SR), int(l["end"] * SR); v = rms(vox[0, i:j]); g = np.clip((tt - l["start"] + .16) / .12, 0, 1) * np.clip((l["end"] + .1 - tt) / .12, 0, 1)
    for z, r in ((fon, 3.6), (mus, 4.2), (key, 3.2)): z *= 1 - (1 - np.clip(v / rms(z[:, i:j]) / r, .12, 1)) * g
mix = np.tanh((vox * (0 if "novox" in sys.argv else 1.25) + fon * .8 + mus + pad + key) * 1.1) * .95 * np.clip((TOT - tt) / .8, 0, 1)
with wave.open("out/mix-clean.wav" if "clean" in sys.argv else "out/mix-novox.wav" if "novox" in sys.argv else "out/mix.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32000).astype("<i2").tobytes())
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); cut = lambda x, l: x[..., int(l["start"] * SR):int(l["end"] * SR)]
for name, z in (("шумы", fon), ("музыка", mus), ("рояль в кадре", key)): q = [db(cut(vox, l)) - db(cut(z, l)) for l in L]; print("голос минус %s, дБ: мин %.1f, реплика %d; среднее %.1f" % (name, min(q), int(np.argmin(q)), np.mean(q)))
print("уровни, дБ: голос %.1f, музыка %.1f, рояль %.1f, шумы %.1f, пик %.2f" % (np.mean([db(cut(vox, l)) for l in L]), db(mus), db(key), db(fon), np.abs(mix).max()))
