"""Голоса ElevenLabs + шумы (../23-censor-2/fx.py) + музыка (score.py) -> out/mix.wav."""
import json, sys, wave
sys.path.append("../23-censor-2")          # набор шумов общий с серией 2
from fx import *
from score import build
D = json.load(open("out/timing.json")); TOT = D["total"]; N = int(TOT * SR); tt = np.arange(N) / SR; L = D["lines"]; S = {s["id"]: s["start"] for s in D["shots"]}; O = [s["id"] for s in D["shots"]]; E = lambda k: S[O[O.index(k) + 1]]; END = S["title"]
m = Mix(N); W = lambda i, j: L[i]["words"][j]["t"]; end = lambda i: L[i]["end"]
# --- голоса: Коля у микрофона, Вера и Тамара на кухне, начальник гулко, Граф шепчет сквозь стену
WET = {"kolya": (.035, .5), "vera": (.05, .5), "tamara": (.05, .5), "boss": (.1, .8), "graf": (.14, 1.)}
raw = {k: load(f"voice/{k}.mp3", "atempo=1.12" if k == "kolya" else "anull") for k in WET}; prev = dict.fromkeys(raw, 0)
for l in L:
    k, a, b = l["src"]; pre = min(.08, max(0, a - prev[k])); prev[k] = b; a -= pre; q0 = l["start"] - pre; x = lvl(fade(raw[k][int(a * SR):int(b * SR)], .008, .05))
    if k == "graf": x = lvl(x + .5 * band(x, 150, 1500))
    if k in ("kolya", "boss"): m.add(m.vox, q0, .22 * lvl(band(x, 70, 230), .04))
    m.add(m.vox, q0, x); m.wide(m.vox, q0, x, *WET[k])
# --- фон: метель у дома, часы на кухне, капли в камере
m.wind([(S["visit"], E("visit"))])
for k in ("home", "all", "tam", "cry", "wait", "gaps", "leg", "year", "rule", "tears"): m.tick(S[k] + .1, E(k), .13)
for k in ("write", "quiet", "help", "hide", "got", "tally", "week"):
    for q in np.arange(S[k] + .4, E(k), 1.3): m.ding(q, 1500 + 300 * rng.random(), .05, 26)
def knock(q, v=.8): m.wood(q, v, 48); m.hit(q, boom(.5), .5 * v)
# --- шумы по планам
m.paper(.05, .4); m.wood(S["reader"] + .6, .5, 90); m.boom(S["killer"], .8, 2.); m.heart(S["killer"] + .3, S["money"], .5, .85); m.hit(S["money"], creak(.4, 90), .4)
for i in range(6): m.paper(S["money"] + .15 + i * .12, .28)
m.clack(S["locked"] + .22, 1.2); m.ding(S["locked"] + .22, 420, .3, 4); m.ding(S["locked"] + .24, 655, .2, 5); m.boom(S["locked"] + .22, 1., 2.); m.paper(S["write"] + .3, .45, .5); m.steps(S["visit"] + .1, E("visit"), .5, .3)
m.scratch(S["help"] + .5, S["help"] + 1.9, .15); m.paper(S["back"] + .3, .55, .5); m.whoosh(S["mine"] + .05, .28, .35); m.stamp(S["mine"] + .3, 1.3)
for q in (.15, .5, .85): knock(S["wall"] + q)
m.wood(S["parcels"] + .3, .5, 55); m.wood(S["parcels"] + 1.1, .4, 55); m.steps(S["parcels"] + .1, E("parcels"), .6, .16); m.boom(S["week"] + .1, .4); m.scratch(S["tally"] + 1.1, S["tally"] + 1.5, .5); m.heart(S["tally"] + 1.6, S["hide"], .5, .7); m.wood(S["check"] + .3, .5, 90)
m.steps(S["slip"] + .05, S["slip"] + .5, .25, .2); m.paper(S["slip"] + .5, .5, .6); m.steps(S["slip"] + 1.5, S["slip"] + 2.5, .4, .1); m.paper(S["hello"] + .05, .3); m.ding(S["nov"] + .25, 660, .22, 7); m.boom(S["got"], .7, 2.); m.scratch(S["again"] + .1, E("again") - .1, .15)
for i in range(6): m.ding(W(24, 0) - .1 + i * .183, 262 * 2 ** ((0, 1, 3, 4, 6, 7)[i] / 12), .12, 12)
m.wood(S["read"] + .4, .5, 90); m.heart(S["errs"] + .2, S["stamp"], .62, .7); st = S["stamp"] + 1.35; m.whoosh(st - .25, .28, .3); m.stamp(st, 1.35); m.paper(S["home"] + .1, .35); m.wood(S["tam"] + 1.5, .3, 110); m.wood(S["miss"] + .4, .4, 90)
for i in range(6): m.ding(W(37, 0) - .1 + i * .13, 330 * 2 ** ((0, 2, 3, 5, 7, 8)[i] / 12), .1, 10)
m.hit(S["cry"] + .3, breath(.7, 2200), .25); m.hit(S["wait"] + .05, breath(.4, 2600), .3)
for i in range(5): m.paper(S["fix"] + i * .34, .4); m.scratch(S["fix"] + i * .34 + .2, S["fix"] + i * .34 + .34, .12)
for i in range(6): m.scratch(S["six"] + .25 + i * .25, S["six"] + .36 + i * .25, .3); m.ding(S["six"] + .3 + i * .25, 880, .06, 20)
for i, q in enumerate(D["reveal"]): m.ding(q, 392 * 2 ** ((0, 2, 4, 7, 9, 12)[i] / 12), .24); m.clack(q, .4); m.boom(q, .2 + .05 * i, .35)
m.boom(S["jour"], .9, 2.); m.hit(S["pull"] + .35, creak(.6, 75), .4); m.wood(S["pull"] + .95, .8, 60); m.paper(S["page"] + .15, .5, .5); m.wood(S["page"] + .05, .5, 60); m.scratch(S["row"] + .3, S["row"] + .75, .25); m.scratch(S["sign"] + .2, S["sign"] + .95, .2); m.boom(end(52) + .02, .8)
m.boom(S["seven"], .8, 2.); m.scratch(S["seven"] + .2, S["seven"] + .6, .5); m.heart(S["seven"] + .7, S["time"], .5, .85)
for i in range(4): knock(S["steps"] - .7 + i * .38, .45)
m.clack(S["time"] - .05, 1.); m.hit(S["time"], creak(.7, 58), .5); m.heart(S["time"] + .3, S["last"] + .4, .55, .8)
for q in np.arange(S["walk"] + .1, S["last"], .42): knock(q, .3)
for i in range(3): m.whoosh(S["doors"] + i * .36, .3, .3, 200, 1800)
m.clack(S["last"] + .1, .9); m.hit(S["last"] + .5, creak(.95, 60), .55); m.whoosh(S["light"] - .4, .9, .4, 1500, 9000); m.ding(S["light"], 523, .2, 3); m.ding(S["light"] + .05, 784, .14, 3); m.wood(S["proof"] + .1, .6, 60); m.boom(S["err"], .7); m.boom(end(65) + .02, .9, 2.)
m.whoosh(S["hands"] + .1, .6, .15, 400, 2500); m.ding(S["hands"] + .75, 523, .14, 3); m.ding(S["self"] + .1, 659, .12, 3); m.paper(S["year"] + .75, .4, .5); m.ding(S["year"] + .1, 1568, .07, 6)
for q in (.55, .75, 1.5): m.hit(S["family"] + q, band(noise(.11, 400, 1600) * np.exp(-tl(.11) * 26), 350, 1500) + .6 * glide(420 - 900 * tl(.11)) * np.exp(-tl(.11) * 24), .3)   # щенок тявкает
m.add(m.bg, S["family"], fade(noise(E("family") - S["family"], 300, 2600), .3, .3), .05)
m.wood(S["rule"] + 1., .3, 100); m.hit(S["tears"] + .4, breath(.8, 1800), .25); m.paper(S["letter"] + .05, .3); m.boom(END, .5, 2.4)
for i in range(3): m.ding(END + .75 + i * .45, 392 * 2 ** ((0, 4, 7)[i] / 12), .13, 5)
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
