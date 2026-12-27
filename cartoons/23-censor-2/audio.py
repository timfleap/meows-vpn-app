"""Голоса ElevenLabs + шумы (fx.py) + музыка (score.py) -> out/mix.wav."""
import json, wave
from fx import *
from score import build
D = json.load(open("out/timing.json")); TOT = D["total"]; N = int(TOT * SR); tt = np.arange(N) / SR; L = D["lines"]; S = {s["id"]: s["start"] for s in D["shots"]}; O = [s["id"] for s in D["shots"]]; E = lambda k: S[O[O.index(k) + 1]]; END = S["title"]
m = Mix(N); W = lambda i, j: L[i]["words"][j]["t"]; end = lambda i: L[i]["end"]
# --- голоса: Коля у микрофона, Вера в трубке и на кухне, Граф в камере, Серёжа и Тамара как из письма
WET = {"kolya": (.035, .5), "vera": (.05, .5), "vera1": (.02, .4), "graf": (.12, .7), "boy": (.2, 1.6), "tamara": (.3, 1.8)}
raw = {k: load(f"voice/{k}.mp3", "atempo=1.08" if k == "kolya" else "anull") for k in WET}; prev = dict.fromkeys(raw, 0)
for l in L:
    k, a, b = l["src"]; pre = min(.08, max(0, a - prev[k])); prev[k] = b; a -= pre; q0 = l["start"] - pre; x = lvl(fade(raw[k][int(a * SR):int(b * SR)], .008, .05))
    if k == "vera1": x = lvl(np.tanh(1.8 * band(x, 380, 3500) / .3))
    if k == "kolya": m.add(m.vox, q0, .22 * lvl(band(x, 70, 230), .04))
    m.add(m.vox, q0, x); m.wide(m.vox, q0, x, *WET[k])
# --- фон: метель на улице, часы в тишине
m.wind([(S[k], E(k)) for k in ("empty", "ran", "ajar", "gloom", "things", "rush", "cross", "lit", "shut")])
for k in ("cups", "steam", "table", "hand", "relief", "take"): m.tick(S[k] + .1, E(k))
# --- шумы по планам
m.boom(.02, .7); m.heart(S["kill"] + .1, S["seal"], .7, .7); hit = W(2, 2) + .12; m.whoosh(hit - .3, .3, .3); m.stamp(hit, 1.15)
m.ding(S["talk"] + .15, 2700, .07, 16); m.hit(S["talk"] + 1.3, breath(.5, 1500), .15); m.boom(S["hear"], .6); m.boom(S["empty"] + .02, .7)
m.run(S["ran"], S["ajar"], .37); m.hit(S["ajar"] + .1, creak(.95, 62), .5); m.steps(S["gloom"], E("gloom"), .5, .15); m.boom(S["shout"], .6)
m.whoosh(S["candle"], .35, .35, 700, 6000); m.boom(S["candle"] + .02, .7); m.hit(end(12) + .05, breath(.7, 2200), .3); m.ding(S["cups"] + .1, 2900, .1, 14); m.ding(S["cups"] + .7, 2700, .1, 14); m.clack(S["steam"] + .45, .3)
m.whoosh(S["asked"] - .15, .4, .2); m.ding(S["asked"] + 1.1, 2700, .06, 16); m.paper(S["left"] + .1); m.boom(S["knew"], .6); m.paper(S["env"] + .05, .4); m.stamp(S["seal2"] + .05, .6); m.stamp(W(24, 1), .8)
m.scratch(S["sign"] + .1, S["sign"] + .7, .2)
for q in np.arange(S["blank"] + .1, E("blank") - .1, .24): m.wood(q, .4); m.paper(q + .06, .14)
m.scratch(S["boy"] + .1, S["sheet"] + 3.9, .1); m.boom(S["scared"], .5); m.heart(S["scared"] + .1, E("scared"), .6, .75)
for q in (.35, .85, 1.35): m.wood(S["scared"] + q, .28, 50)          # шаги того, чья тень на стене
m.clack(S["photo"] + .05, .4); m.clack(S["arch"] + .05, .8); m.paper(S["mar"] + .05, .4); m.wood(S["bunk"], .7, 55); m.boom(S["bunk"], .7); m.steps(S["things"] + .1, E("things"), .5); m.paper(S["box"] + .05)
m.paper(S["file"] + .6, .45, .5); m.stamp(W(38, 0), .8); m.boom(S["known"], .5); m.whoosh(S["badge"] + .72, .4, .2); m.paper(S["pair"] + .02); m.paper(S["pair"] + .2)
for q in (.0, .09, .2): m.ding(W(43, 6) + q, 2100 + 900 * q, .12, 14); m.clack(W(43, 6) + q, .5)
m.clack(S["seek"] + .02, .7); m.boom(S["found"] - .05, .45); m.wood(S["bars"] + .1, .5, 55); m.ding(S["bars"] + .12, 620, .08, 5); m.paper(S["wife"] + .05)
for i in range(5): m.wood(S["window"] + (E("window") - S["window"]) * i / 5.2 + .02, .34, 70)
m.boom(S["realize"], .7); m.heart(S["realize"] + .1, E("realize"), .5, .9); m.run(S["rush"], S["dark"], .32, .36); m.hit(S["dark"] + .02, creak(.7, 70), .35); m.hit(S["dark"] + .2, breath(.6, 2600), .3)
m.paper(S["hand"] + .05, .4); m.scratch(S["note1"] + .2, E("note1") - .1, .09); m.steps(S["cross"] + .1, E("cross"), .32, .2); m.scratch(S["note2"] + .1, E("note2") - .2, .09)
m.hit(W(65, 1), breath(.9, 2400), .4); m.whoosh(S["take"] + .5, .4, .25, 1500, 6000); m.whoosh(S["rows"], .5, .18, 1500, 6000); m.clack(S["rows"] + .5, .6)
for i, q in enumerate(D["reveal"]): m.ding(q, 392 * 2 ** ((0, 1, 3, 4, 6, 7, 9)[i] / 12), .2); m.boom(q, .22 + .04 * i, .35)
m.boom(S["wait"], .8, 2.); m.scratch(S["write"] + .1, S["dict"] + .6, .12); m.wood(S["dict"] + .72, .8, 55); m.boom(S["dict"] + .72, .9, 2.); m.heart(S["lit"] + .1, S["shut"], .6, .85); m.hit(S["last"] + .1, breath(.6, 2600), .35)
m.whoosh(S["shut"] + .1, .65, .4, 600, 5000); m.switch(S["shut"] + 1.05); m.boom(END, .7, 2.4); m.ding(END + .6, 392, .2, 4); m.ding(END + 1., 370, .18, 3)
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
