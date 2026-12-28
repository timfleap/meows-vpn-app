"""Голоса ElevenLabs + шумы (../23-censor-2/fx.py) + музыка (score.py) -> out/mix.wav."""
import json, sys, wave
sys.path.append("../23-censor-2")          # набор шумов общий с серией 2
from fx import *
from score import build
D = json.load(open("out/timing.json")); TOT = D["total"]; N = int(TOT * SR); tt = np.arange(N) / SR; L = D["lines"]; S = {s["id"]: s["start"] for s in D["shots"]}; O = [s["id"] for s in D["shots"]]; E = lambda k: S[O[O.index(k) + 1]]; END = S["title"]
m = Mix(N); W = lambda i, j: L[i]["words"][j]["t"]; end = lambda i: L[i]["end"]
# --- голоса: Коля у микрофона, Вера и Тамара в комнате, начальник в кабинете, в 1989-м — эхо памяти
WET = {"kolya": (.035, .5), "vera": (.05, .5), "tamara": (.05, .5), "boss": (.1, .8)}
raw = {k: load(f"voice/{k}.mp3", "atempo=1.08" if k == "kolya" else "anull") for k in WET}; prev = dict.fromkeys(raw, 0)
for i, l in enumerate(L):
    k, a, b = l["src"]; pre = min(.08, max(0, a - prev[k])); prev[k] = b; a -= pre; q0 = l["start"] - pre; x = lvl(fade(raw[k][int(a * SR):int(b * SR)], .008, .05))
    if k in ("kolya", "boss"): m.add(m.vox, q0, .22 * lvl(band(x, 70, 230), .04))
    m.add(m.vox, q0, x); m.wide(m.vox, q0, x, *((.3, 1.8) if i == 42 else WET[k]))
# --- фон: метель на улице, часы в комнатах
m.wind([(S[k], E(k)) for k in ("killed", "house", "door", "told", "road")])
for k in ("tea", "sit", "stale", "three", "simple", "mint", "hands", "lean", "tea2", "tea3", "calm", "ask2", "lie", "off"): m.tick(S[k] + .1, E(k) if k != "off" else S["off"] + .8)
def shatter(q, v=1.):
    m.hit(q, noise(.5, 2500, 14000) * np.exp(-tl(.5) * 14), .5 * v); m.wood(q, .8 * v, 70)
    for i in range(9): m.ding(q + rng.random() * .34 * (i > 1), 1900 + rng.random() * 3800, .13 * v, 12)
def pour(a, b): t = tl(b - a); m.hit(a, noise(b - a, 500, 3200)[:len(t)] * (.6 + .4 * np.sin(t * 60 + 3 * np.sin(t * 17))) * np.sin(np.pi * t / (b - a)) ** .5, .13)
# --- шумы по планам
m.ding(.3, 2800, .1, 14); m.ding(1.2, 2600, .08, 14); m.boom(W(0, 9), .7); m.boom(S["house"] + .02, .6); m.hit(S["door"] + .1, creak(.95, 62), .5); m.boom(S["waited"], .7); m.ding(S["waited"] + .1, 2700, .1, 14)
m.whoosh(S["turn"] + .4, .9, .25, 300, 2500); m.boom(S["monster"], .9, 2.); m.heart(S["monster"] + .15, S["mom"], .55, .8); m.whoosh(S["mom"], .5, .3, 1500, 7000); m.wood(S["sit"] + .4, .3, 70); m.ding(S["stale"] + .1, 2900, .08, 14)
for i in range(3): m.ding(S["three"] + .1 + i * .16, 2500 + i * 250, .13, 13); m.clack(S["three"] + .1 + i * .16, .4)
pour(S["poured"] + .15, S["poured"] + 1.); m.ding(S["knife"] + .05, 3400, .16, 5); m.ding(S["near"] + .1, 3900, .07, 5); m.heart(S["blind"] + .1, S["takes"], .6, .7); m.heart(S["takes"] + .1, S["knock"], .42, .85); m.ding(S["takes"] + .5, 2700, .09, 14)
knock = S["knock"] + .07; m.whoosh(knock - .22, .3, .6, 300, 5000); m.hit(knock, crack(3, .03), .9); m.boom(knock, .9); m.ding(knock, 2300, .2, 10); shatter(S["crash"] + .02, 1.1); m.hit(S["what"] - .02, breath(.4, 2400), .3)
m.ding(S["simple"] + .5, 2700, .09, 14); m.boom(S["loved"], .35, 2.); m.scratch(S["wrote"] + .1, E("wrote") - .1, .1); m.stamp(S["missed"] + .45, 1.1); m.boom(S["ask"] + .7, .5); m.boom(end(28) + .02, .8); m.heart(S["looks"] + .1, S["told"], .7, .7)
m.whoosh(S["hands"] + .3, .7, .2, 400, 3000); m.boom(S["first"], .5, 2.); m.hit(S["first"] + .8, breath(.6, 1600), .2); m.wood(S["cry"] + .1, .6, 60); m.hit(S["lean"] + .2, breath(.7, 2200), .25); m.heart(S["letters"] + .1, E("letters"), .75, .6)
m.paper(S["pocket"] + .1, .45, .45); m.wood(S["rule"] + .5, .4, 90); m.whoosh(S["rows"], .5, .18, 1500, 6000); m.clack(S["rows"] + .42, .6)
for i, q in enumerate(D["reveal"]): m.ding(q, 392 * 2 ** ((0, 1, 3, 4, 6, 8)[i] / 12), .22); m.boom(q, .22 + .05 * i, .35)
m.boom(S["master"], .45, 2.2); m.whoosh(S["recall"] - .1, .5, .35, 800, 7000); m.heart(S["recall"] + .1, S["put"], .5, .85); m.paper(S["put"] + .15, .5, .6); m.wood(S["put"] + .8, .6, 60); m.wood(S["order"] + .1, .4, 55); m.stamp(S["noask"] + .75, 1.2)
m.ding(S["tea2"] + .3, 2800, .1, 14); m.ding(S["tea2"] + 1.1, 2500, .1, 14); m.boom(S["waits"], .5); m.steps(S["road"] + .1, E("road"), .45, .2); m.wood(S["road"] + 1.4, .5, 60); m.steps(S["went"] + .05, E("went"), .4, .25); m.boom(S["eyes"], .5)
m.ding(S["tea3"] + .3, 2800, .12, 14); m.paper(S["letter"] + .1, .5, .5); m.wood(S["letter"] + .55, .5, 70); m.hit(S["stood"], creak(.6, 80), .4); m.steps(S["stood"] + .3, S["lock"] + .2, .35, .3)
for q, v in ((.32, .6), (.5, .5), (.7, 1.2)): m.clack(S["lock"] + q, v)
m.wood(S["lock"] + .7, .9, 55); m.boom(S["lock"] + .7, .9, 2.); m.heart(S["ask2"] + 2., S["paper"], .5, .8); m.paper(S["paper"] + .5, .5, 1.); m.boom(S["ruler2"], .8, 1.8); m.wood(S["same"] + .35, .5, 90); m.boom(S["note"], 1., 2.2); m.heart(S["note"] + .4, S["off"], .6, .85)
m.hit(end(63) + .1, breath(.7, 2400), .3); m.switch(S["off"] + .87); m.hit(S["off"] + 1.25, breath(.6, 2600), .35); m.boom(END, .7, 2.4)
for i in range(3): m.ding(END + .62 + i * .3, 392 * 2 ** (i * 3 / 12), .13, 7)
# --- сведение: под словами фон тише голоса минимум на 9 дБ, музыка — на 7
vox, fon = m.vox, m.bg + m.hits; theme, fx, PLAN = build(D, S, L, N); rms = lambda x: np.sqrt((x ** 2).mean()) + 1e-9
for l in L:
    i, j = int(l["start"] * SR), int(l["end"] * SR); v = rms(vox[0, i:j]); g = np.clip((tt - l["start"] + .16) / .12, 0, 1) * np.clip((l["end"] + .04 - tt) / .06, 0, 1)
    fon *= 1 - (1 - np.clip(v / rms(fon[:, i:j]) / 3.2, .1, 1)) * g; k = 1 - (1 - np.clip(v / rms((theme + fx)[i:j] / 1.2) / 2.5, .3, 1)) * g; theme *= k; fx *= k
mix = np.tanh((vox * 1.2 + fon * 1.2 + theme + fx) * 1.1) * .95 * np.clip((TOT - tt) / .3, 0, 1)
with wave.open("out/mix.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32000).astype("<i2").tobytes())
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); cut = lambda x, l: x[..., int(l["start"] * SR):int(l["end"] * SR)]
for name, z in (("фон", fon), ("музыка с эффектами", (theme + fx) / 1.2)): q = [db(cut(vox[0], l)) - db(cut(z, l)) for l in L]; print("голос минус %s, дБ: мин %.1f, реплика %d; среднее %.1f" % (name, min(q), int(np.argmin(q)), np.mean(q)))
print("тихо под:", *(f"{i}:{x:.0f}" for i, x in enumerate(q) if x < 8)); print("эффекты:", *(f"{n} {a:.1f}" for n, a, *_ in PLAN))
