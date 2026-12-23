"""Третья часть: голоса с обработкой + шумы -> out/mix.wav. Инструменты — ../06-last-call/synth.py."""
import json, os, sys, wave
sys.path.insert(0, "../06-last-call")
from synth import *
OLD = "../06-last-call/voice/"
T = json.load(open("out/timing.json")); N = int(T["total"] * SR); tt = np.arange(N) / SR; vox, bg, hits = (np.zeros((2, N)) for _ in range(3)); L = T["lines"]; hush = np.ones(N)
S = {s["id"]: s["start"] for s in T["shots"]}; ids = list(S); E = {a: S[b] if b else T["total"] for a, b in zip(ids, ids[1:] + [None])}
own = lambda s: [l for l in L if l["shot"] == s]; W = lambda s, n, k: own(s)[n]["words"][k]["t"]; A = lambda s, n=0: own(s)[n]["start"]; Z = lambda s, n=0: own(s)[n]["end"]
def add(bus, at, x, v=1., pan=0.):
    i = int(max(0, at) * SR)
    if i < N: x = x[:N - i]; bus[0, i:i + len(x)] += x * v * min(1, 1 - pan); bus[1, i:i + len(x)] += x * v * min(1, 1 + pan)
def wide(bus, at, x, v, d=2.6, br=5000): add(bus, at, verb(x, d, br, 1), v, -1); add(bus, at, verb(x, d, br, 2), v, 1)
def bed(x, a, b, v, up=1., dn=.6): x = x * np.clip(np.arange(len(x)) / SR / up, 0, 1); n = int(dn * SR); x = x[:int((b - a) * SR)]; x[-n:] *= np.linspace(1, 0, n); add(bg, a, x, v)
def quiet(a, b, k=.97): global hush; hush = hush * (1 - k * np.clip((tt - a) * 12, 0, 1) * (tt < b))
def lvl(y, r=.15): return y * np.clip(r / np.sqrt(np.mean(y[np.abs(y) > min(.015, .15 * np.abs(y).max())] ** 2) + 1e-9), .3, 14)   # порог ниже для шёпота

# --- голоса. Чужие голоса (mom, child, twin, it, fake) собраны из обычных дублей: сдвиг высоты, эхо задом наперёд
F = {"narrator": "voice/narrator.mp3", "linda": "voice/linda.mp3", "sleuth": "voice/sleuth.mp3", "henry": "voice/henry.mp3", "old": OLD + "linda.mp3"}
raw = {k: load(f) for k, f in F.items()}; kid, dbl, low = pitch(F["linda"], 1.3), pitch(F["linda"], .72), {k: (pitch(F[k], .8), pitch(F[k], .55)) for k in ("henry", "narrator", "old")}
def back(at, y, v, pan): q = verb(y[::-1], 1.7)[::-1]; add(vox, at + len(y) / SR - len(q) / SR, q, v, pan)   # эхо, которое приходит раньше слова
for l in L:
    k, a, b = l["src"]; cut = lambda x: fade(x[int(a * SR):int(b * SR)], .01, .04); x = cut(raw[k]); at = l["start"]; fx = l["fx"]; s = l["shot"]
    if fx == "n":
        x = lvl(x, .24 if s == "eleven" else .15) + .5 * lvl(band(x, 60, 220), .05)
        if s == "list":   # на «её голос» рассказчик говорит чужим голосом
            p, q = (cut(z) for z in low["narrator"]); m = min(len(x), len(p), len(q)); u = np.clip((np.arange(m) / SR + at - W("list", 0, 3)) / .8, 0, 1); y = np.tanh(2 * lvl(p[:m], .17)) * .6 + lvl(q[:m], .13) * .8; x = x[:m] * (1 - .7 * u) + y * u; wide(vox, at, y * u, .3, 3.2, 3000)
        add(vox, at, x); wide(vox, at, x, .10)
    elif fx == "l": x = lvl(x); add(vox, at, x); wide(vox, at, x, .14 if s == "over" else .05, 2.2 if s == "over" else 1)
    elif fx == "r":
        x = lvl(x, {"hush": .4, "light": .15}.get(s, .21)) + .5 * lvl(band(x, 60, 200), .05); add(vox, at, x, 1, .1)
        if s == "light": wide(vox, at, x, .2, 3); back(at, x, .12, -.4)   # зал гудит, и под радостью уже слышно неправильное
        else: wide(vox, at, x, .06, 1)
    elif fx == "mom": y = lvl(np.tanh(2 * lvl(band(x, 250, 4200), .16)) * .5); add(vox, at, y); add(vox, at + .012, lvl(cut(dbl), .04)); wide(vox, at, y, .12, 1.8)
    elif fx == "h": y = lvl(np.tanh(3 * lvl(band(x, 350, 3600), .16)) * .5); add(vox, at, y); wide(vox, at, y, .22, 3); back(at, y, .14, -.4)
    elif fx == "child": y = lvl(cut(kid)); add(vox, at, y); add(vox, at + .02, lvl(cut(dbl), .035), 1, .5); wide(vox, at, y, .28, 3.4); back(at, y, .16, .4)
    elif fx == "twin": y = lvl(x, .16); add(vox, at, y, 1, .35); add(vox, at + .015, lvl(cut(dbl), .1), 1, -.35); wide(vox, at, y, .2, 2.6); back(at, y, .16, -.4)
    elif fx == "fake": y = lvl(x); add(vox, at, y); u = np.clip((np.arange(len(y)) / SR - len(y) / SR * .45) / .9, 0, 1); z = lvl(cut(low["old"][0]), .13); m = min(len(y), len(z)); add(vox, at, z[:m] * u[:m]); wide(vox, at, y, .06, 1)
    else: p, q = (cut(z) for z in low["henry"]); y = lvl(p, .17); m = min(len(p), len(q)); add(vox, at, np.tanh(2 * y[:m]) * .6 + lvl(q, .13)[:m] * .8); wide(vox, at, y, .3, 3.4, 3000); back(at, y, .22, -.3)

# --- фон: чем меньше остаётся молчать, тем тише и ниже
for a, b, f, v in ((0, S["run"], 36, .24), (S["run"], S["mom"], 41, .26), (S["mom"], S["doubt"], 34, .2), (S["doubt"], S["plan"], 43, .13), (S["plan"], S["church"], 37, .2), (S["church"], S["dial"], 33, .28), (S["dial"], S["henry"], 35, .2), (S["henry"], S["girl"], 33, .22), (S["girl"], S["twin"], 38, .2), (S["twin"], S["eleven"], 31, .24), (S["eleven"], W("eleven", 0, 3) + 1, 30, .2), (S["now"], E["now"] - 1.35, 31, .3), (S["work"], S["greet"], 40, .2), (E["greet"] - 1.6, S["list"], 31, .34), (S["list"], S["end"], 33, .28), (S["end"], T["total"], 33, .3)): bed(cluster(b - a, f), a, b, v, 1., .5)
for a, b, v in ((S["run"], S["mom"], .16), (S["doubt"], S["real"], .09), (S["real"], S["church"], .05), (S["church"], S["chair"], .15), (S["chair"], S["dial"], .05)): bed(noise(b - a, 200, 5000), a, b, v, .15, .15)
wind = lambda a, b, v: bed(noise(b - a, 90, 500) * (.6 + .4 * np.sin(tl(b - a) * 1.3)), a, b, v, .5, .4)
wind(S["chair"], S["light"], .06); wind(S["over"], S["clock"], .03)
phone = lambda q: [add(hits, q + p, fade(np.sin(2 * np.pi * f * tl(.14)), .004, .05), .1) for p, f in ((0, 1318), (.16, 1046), (.32, 1318))]
tick = lambda a, b, v=.09: [add(hits, q, beep(2100 if i % 2 else 1700, .025), v, .25) for i, q in enumerate(np.arange(a, b, 1.))]
def slam(q, v=1.): wide(hits, q, boom(3), v)

# --- события
add(hits, 0, crack(3, .1), .5); slam(.12, .8); tick(.2, W("rule", 0, 5) - .2, .16); slam(W("rule", 0, 2), .5); q = W("rule", 0, 5) - .15; slam(q, .6); bed(strings(E["rule"] - q, (880, 932, 988), 1.3), q, E["rule"], .05, 1.5, .05); [add(hits, u, heart(), .4) for u in np.arange(q, E["rule"], .7)]
wide(hits, S["run"] + .5, thunder(3), .55); [add(hits, u, noise(.08, 200, 2500) * np.exp(-tl(.08) * 45), .4, .3 * (-1) ** i) for i, u in enumerate(np.arange(S["run"] + .1, E["run"], .24))]; [add(hits, u, breath(.7, 4000), .13) for u in np.arange(S["run"], E["run"] - .4, .75)]
c = A("mom", 1) - .75; [phone(u) for u in np.arange(S["mom"] + .1, c - .5, .9)]; quiet(c - .04, c + .06); [wide(hits, c + .25 + i * .32, noise(.09, 60, 500) * np.exp(-tl(.09) * 40), .5, 1.4) for i in range(3)]; q = W("mom", 1, 3); slam(q, .7); bed(strings(E["mom"] - q, (1396, 1480, 1568), 1.1), q, E["mom"], .045, .1, .05)
q = W("real", 0, 5) + .1; add(hits, q, beep(880, .12), .1); add(hits, q + .13, beep(1318, .2), .1)
q = W("plan", 0, 0); slam(q, .4); [add(hits, u, beep(1900, .03), .05) for u in np.arange(S["plan"], W("plan", 0, 11), 1.)]; slam(W("plan", 0, 13) - .15, .6); slam(W("plan", 0, 15), .5); q = S["hush"]; [add(hits, u, heart(), .35) for u in np.arange(q, E["hush"], .8)]
wide(hits, S["church"] + .2, thunder(), .8); wide(hits, W("church", 0, 5) - .1, thunder(3), .5); [wide(hits, S["church"] + .3 + i * 1.5, (np.sin(2 * np.pi * 196 * tl(2.4)) + .6 * np.sin(2 * np.pi * 466 * tl(2.4))) * np.exp(-tl(2.4) * 2), .16, 3) for i in range(3)]; add(hits, S["chair"] + .2, creak(1.6, 38), .5, .3); slam(W("chair", 0, 2), .6)
q = S["dial"]; c = q + 2.75; [bed(np.sin(2 * np.pi * 425 * tl(.8)), q + .1 + i * 1.35, q + .9 + i * 1.35, .09, .02, .04) for i in range(2)]; quiet(c - .25, c, .99); add(hits, c, crack(3, .06), .8); slam(c, .9); add(hits, c + .3, breath(1.2, 2600), .3, .3); tick(c, E["dial"])
for s in ("henry", "girl", "twin"): tick(S[s] + .1, E[s], .05)
c = W("henry", 0, 5) - .25 - S["henry"]; [(wide(hits, S["henry"] + c * i / 4, boom(1.2), .4), add(hits, S["henry"] + c * i / 4, noise(.12, 1500, 9000) * np.exp(-tl(.12) * 30), .25)) for i in (1, 2, 3)]; slam(W("henry", 0, 5) - .25, .6); [add(hits, u, heart(), .4) for u in np.arange(W("henry", 0, 5), E["henry"], .75)]; [add(hits, u, breath(.9, 3800), .07, .2) for u in np.arange(W("henry", 0, 7), E["henry"], 1.)]
q = E["girl"] - 1.7
for i in range(6): add(hits, q + i * .19, crack(9, .13), .5, .3 * (-1) ** i)
bed(strings(1.6, (1864, 1975, 2093), 1.12), q + .1, E["girl"], .05, 1, .03); slam(E["girl"] - .55, .8)
[add(hits, u, heart(), .4) for u in np.arange(S["twin"], E["twin"], .66)]; add(hits, S["twin"] + .3, creak(1.1, 44), .35, .5); q = E["twin"] - 1.6; bed(riser(1.6), q, E["twin"], .14, .3, .03)
# долгая пауза: музыки почти нет, только сердце, дыхание и щёлканье отсчёта — чаще и чаще
q = W("eleven", 0, 3); u = q
while u < E["eleven"] - .2: r = (u - q) / (E["eleven"] - q); add(hits, u, heart(), .4 + .35 * r); add(hits, u + .1, beep(1700, .025), .06 + .06 * r, .25); u += .85 - .45 * r
add(hits, q + .4, creak(2.2, 33), .4, -.3); add(hits, q + 1.9, breath(1.8, 2400), .3, .4); [add(hits, q + 1. + i * .11, noise(.06, 2500, 9000) * np.exp(-tl(.06) * 50), .1, -.4) for i in range(24)]; bed(strings(2.6, (1244, 1318, 1396), 1.35), E["eleven"] - 2.6, E["eleven"], .06, 2.2, .02); bed(riser(2.2), E["eleven"] - 2.2, E["eleven"], .26, 1, .02)
q = S["light"]; slam(q, 1.); wide(hits, q, noise(.3, 60, 900) * np.exp(-tl(.3) * 12), .9, 2.5); chord = lambda d, f: norm(sum(np.sin(2 * np.pi * x * tl(d) + i) + .4 * np.sin(4 * np.pi * x * tl(d)) for i, x in enumerate(f)))
bed(chord(E["over"] - q, (196, 246.9, 293.7, 392)), q + .2, E["over"], .07, .8, .06)   # тёплый аккорд обрывается на «кончилось?»
q = S["clock"]; quiet(q - .02, q + .85, .97); add(hits, q + .9, beep(1700, .05), .2); slam(q + .9, 1.); add(hits, q + .9, crack(5, .2), .6); [add(hits, u, heart(), .5) for u in np.arange(q + 1.2, E["clock"], .55)]
q = S["now"]; bed(strings(E["now"] - 1.35 - q, (440, 466, 494), 1.2), q, E["now"] - 1.35, .05, 1.5, .02); slam(W("now", 0, 0) - .3, .6); q = E["now"] - 1.35; bed(riser(1.), q - 1., q, .2, .3, .02); quiet(q - .04, q + .1, .99); p = q + .1; wide(hits, p, boom(3.5), 1.1); add(hits, p, strings(.95, (1396, 1480, 1661, 2217)), .4)
q = int(41.4 * SR); [add(hits, p, fade(np.tanh(4 * pitch(OLD + "henry.mp3", k)[q:q + int(.95 * SR)]), .003, .05), v, o) for k, v, o in ((1.6, .4, -.4), (.7, .5, .4))]; quiet(E["now"] - .3, S["mute"] + .1, .985)
q = S["mute"]; bed(np.sin(2 * np.pi * 3150 * tl(3.4)), q, E["mute"], .022, .2, .1); bed(noise(3.4, 40, 200), q, E["mute"], .06, .3, .2); y = lvl(band(raw["linda"][int(14.7 * SR):int(16.9 * SR)], 120, 480), .1); y = y * np.linspace(1, 0, len(y)) ** 1.5; add(hits, q + .15, y, .7); add(hits, q + 2.45, crack(2, .04), .7); slam(q + 2.45, .5)
q = S["work"]; bed(np.sin(2 * np.pi * 60 * tl(9)) + .4 * noise(9, 100, 700), q, E["greet"] - 1.6, .025, .2, .05); [phone(u) for u in (q + .15, q + 1.05)]; u = W("work", 0, 6) - .1; [wide(hits, u + i * .12, noise(.08, 100, 1500) * np.exp(-tl(.08) * 40), .6, 1.6) for i in range(4)]; slam(u + .4, .5); add(hits, S["greet"] + .25, crack(2, .04), .5)
q = E["greet"] - 1.6; slam(q, .9); add(hits, q, crack(14, .5), .6); bed(strings(1.6, (1396, 1480, 1661), 1.1), q, E["greet"], .08, .05, .05)
for i, s in enumerate(("henry", "sleuth")): add(hits, S["list"] + .2 + i * .3, beep(900 + 200 * i, .05), .12)
q = W("list", 0, 4) - .1; add(hits, q, beep(1300, .05), .12); slam(q, .5); q = E["list"] - 2.3; quiet(q - .3, q, .95); slam(q, 1.); [add(hits, q + i * .8, beep(1000, .1), .13) for i in range(3)]; [add(hits, q + .2 + i * .7, breath(.8, 3500), .28, -.6 + i * .6) for i in range(3)]; bed(riser(2.2), q, E["list"], .16, .8, .02)
slam(S["end"], 1.1); wide(hits, S["end"] + .1, thunder(4), .4); q = T["total"] - .9; quiet(q - .5, q, .9); phone(q)

# --- сведение: фон прижимается под голосом, под репликой не ближе 9 дБ
n = int(.12 * SR) // 48; env = np.interp(np.arange(N), np.arange(len(vox[0][::48])) * 48, np.convolve(np.abs(vox).max(0)[::48], np.ones(n) / n, "same")); duck = 1 - .5 * np.minimum(1, env * 12); fon = bg * .95 + hits * .85
for l in L: i, j = int(l["start"] * SR), int(l["end"] * SR); p = lambda x: np.sqrt((x[:, i:j] ** 2).mean()) + 1e-9; r = p(vox * 1.15) / p(fon * duck); duck *= 1 - (1 - np.clip(r / 2.8, .25, 1)) * np.clip((tt - l["start"] + .15) / .15, 0, 1) * np.clip((l["end"] + .2 - tt) / .2, 0, 1)
mix = np.tanh((vox * 1.15 + fon * duck * hush) * 1.1) * .95
with wave.open("out/mix.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32000).astype("<i2").tobytes())
db = lambda x: round(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9), 1)
for s in ids: i, j = int(S[s] * SR), int(E[s] * SR); print(s, db(mix[:, i:j]), end="  ")
print()
if os.environ.get("CHECK"): [print(f'{l["start"]:6.1f} {l["fx"]:6} голос {db(vox[:, i:j] * 1.15)} разница {round(db(vox[:, i:j] * 1.15) - db((fon * duck * hush)[:, i:j]), 1)}') for l in L for i, j in [(int(l["start"] * SR), int(l["end"] * SR))]]
