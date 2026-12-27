"""Голоса ElevenLabs + синтез (музыка, штампы, бумага, метель, дверь, телефон) -> out/mix.wav. Чужих сэмплов нет."""
import json, sys, wave
sys.path.insert(0, "../06-last-call")
from synth import *
from score import build
D = json.load(open("out/timing.json")); TOT = D["total"]; N = int(TOT * SR); tt = np.arange(N) / SR; L = D["lines"]; S = {s["id"]: s["start"] for s in D["shots"]}; O = [s["id"] for s in D["shots"]]; E = lambda k: S[O[O.index(k) + 1]]; END = S["title"]
# mus — старая музыка синтезом: в звук не идёт, нужна только для расчёта приглушения шумов
vox, bg, hits, mus = (np.zeros((2, N)) for _ in range(4))
def add(bus, at, x, v=1., pan=0.):
    i = int(max(0, at) * SR); x = x[:max(0, N - i)]; bus[0, i:i + len(x)] += x * v * min(1, 1 - pan); bus[1, i:i + len(x)] += x * v * min(1, 1 + pan)
def wide(bus, at, x, v, d=1.2, br=5000): add(bus, at, verb(x, d, br, 1), v, -1); add(bus, at, verb(x, d, br, 2), v, 1)
def lvl(y, r=.15): return y * np.clip(r / np.sqrt(np.mean(y[np.abs(y) > min(.012, .15 * np.abs(y).max())] ** 2) + 1e-9), .3, 12)
env = lambda *p: np.interp(tt, [a for a, _ in p], [b for _, b in p])
# --- голоса: Коля у микрофона, Граф в комнате, «сестра» в письме, Вера в трубке
raw = {k: load(f"voice/{k}.mp3", "atempo=1.08" if k == "kolya" else "anull") for k in ("kolya", "graf", "sister", "vera")}; prev = dict.fromkeys(raw, 0)
for i, l in enumerate(L):
    k, a, b = l["src"]; pre = min(.08, max(0, a - prev[k])); prev[k] = b; a -= pre; q0 = l["start"] - pre; x = lvl(fade(raw[k][int(a * SR):int(b * SR)], .008, .05))
    if k == "vera": x = lvl(np.tanh(1.8 * band(x, 380, 3500) / .3))
    if k == "kolya": add(vox, q0, .22 * lvl(band(x, 70, 230), .04))
    add(vox, q0, x); wide(vox, q0, x, {"kolya": .035, "graf": .12, "sister": .22, "vera": .02}[k], .5 if k != "sister" else 1.4)
# --- музыка: тихие басовые ноты и пианино в ля миноре, перед обрывами замирает
def note(f, d=2.2, b=5): t = tl(d); return fade(sum(np.sin(2 * np.pi * f * h * t * (1 + .0004 * h * h)) / h ** 1.5 * np.exp(-t * (1.1 + h * .7)) for h in range(1, b + 1)), .004, .3)
nt = lambda k: 220 * 2 ** (k / 12); BAR = 2.4; CH = ((-12, 0, 3, 7), (-16, -4, 0, 3), (-9, 3, 7, 10), (-13, -1, 2, 5)); quiet = [(S["chill"], S["three"]), (S["lights"] + 1.2, S["morn"]), (S["door"] - .2, S["list"]), (S["slide"], S["ring"]), (S["horror"] + .9, TOT)]
for i in range(int(TOT / BAR)):
    c = CH[i % 4]
    for j, k in enumerate((c[1], c[2], c[3], c[2], c[1] + 12, c[2])):
        q = i * BAR + j * .4
        if not any(a <= q < b for a, b in quiet): add(mus, q, note(nt(k)), .1 if j else .14, (-.3, .3)[j % 2])
    q = i * BAR
    if not any(a <= q < b for a, b in quiet): add(mus, q, fade(glide(np.full(int(2.3 * SR), nt(c[0]) / 2.)) * np.exp(-tl(2.3) * .9), .03, .4), .16)
pad = fade(cluster(TOT, 55, 6), .5, .5) * env((0, .5), (S["yard"], .2), (S["mask"], .3), (S["chill"], 1), (S["sack"], .5), (S["forge"], .3), (S["lights"], .5), (S["peek"], 1.2), (S["morn"], .3), (S["typo"], .8), (S["door"], 1.1), (S["slide"], .8), (S["name"], 1.4), (S["ring"], .7), (S["horror"], 1.5), (END, 1.6), (END + .1, .5), (TOT, 0)); add(mus, 0, pad, .17)
wind = noise(TOT, 180, 900)[:N] * (.7 + .3 * np.sin(tt * 1.7)); W = np.zeros(N)
for k in ("yard", "three", "dark", "lights", "stand", "out"): W += np.interp(tt, [S[k] - .05, S[k] + .1, E(k) - .1, E(k) + .05], [0, 1, 1, 0])
add(bg, 0, wind * W, .16)
for k in ("read", "sack", "forge", "dinner", "drape", "days", "horror"):
    for q in np.arange(S[k] + .1, E(k), .5): add(bg, q, noise(.03, 900, 5000) * np.exp(-tl(.03) * 190), .16, .4)
# --- шумы по планам
def wood(v, q, lo=80): x = np.tanh(3 * glide(lo + 130 * np.exp(-tl(.4) * 40)) * np.exp(-tl(.4) * 14)) + .6 * noise(.4, 200, 3200) * np.exp(-tl(.4) * 45); add(hits, q, x, v); wide(hits, q, x, v * .3, .6)
def whoosh(d, v, q, lo=300, hi=3500): add(hits, q, noise(d, lo, hi) * np.sin(np.pi * tl(d) / d) ** 2, v)
def paper(q, v=.3, d=.28): x = noise(d, 1800, 11000) * (rng.random(int(d * SR) // 300 + 1).repeat(300)[:int(d * SR)] ** 2) * np.sin(np.pi * tl(d) / d); add(hits, q, x, v)
def ding(q, f, v=.15, k=9): t = tl(.6); x = (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * k); add(hits, q, x, v); wide(hits, q, x, v * .4, 1.)
def clack(q, v=.5): add(hits, q, crack(3, .02), v)
def scratch(a, b, v=.13):
    for q in np.arange(a, b, .16): add(hits, q, noise(.11, 2500, 9000) * np.sin(np.pi * tl(.11) / .11), v * (.6 + .4 * rng.random()), .2)
for k in ("read", "kiss", "palm", "wed", "milk", "plain", "morn", "note", "lay", "list"): paper(S[k] + .04)
add(hits, S["addr"] + .6, boom(1.5), .7); whoosh(.35, .3, S["yard"] - .1); wood(.4, S["yard"] + .15)
for q in np.arange(S["stamp"] + .26, S["nope"] - .1, .52): wood(.75, q); paper(q + .1, .12)
wood(1.1, S["nope"] + .16, 60); add(hits, S["nope"] + .16, boom(1.2), .6)
for i in range(16): ding(S["pins"] + .1 + i * .05, 2400 + (i % 5) * 260, .03, 30)
scratch(S["graf"] + .1, E("graf") - .1)
for i in range(6): wood(.42, S["hall"] + .2 + i * .6 * .92, 55)
for i in range(3): ding(L[13]["words"][(3, 4, 6)[i]]["t"], 880 * (1, 1.12, 1.26)[i], .07)
for q in np.arange(S["pile"], E("pile") - .2, .06): add(hits, q, noise(.05, 500, 6000) * np.exp(-tl(.05) * 70), .22)
wood(.8, S["drop"] + 1.25, 160); clack(S["drop"] + 1.25, .8); clack(S["drop"] + 1.36, .4); whoosh(.7, .14, S["mask"], 1500, 6000)
def letters(k, tail, v=.13):
    d = E(k) - S[k] - tail
    for i in range(10): ding(S[k] + d * i / 10, 523 * 2 ** ((0, 2, 3, 5, 7, 8, 10, 12, 14, 15)[i] / 12), v)
letters("rows", .35); add(hits, S["chill"], boom(1.8), .8); add(hits, S["chill"] + .1, breath(.7, 2200), .3); add(hits, S["three"], boom(1.2), .6); ding(S["vera"] + .1, 1318, .08)
for q in range(2): add(hits, S["sack"] + .2 + q * .7, heart(), .5)
add(hits, S["eyes"], boom(1.4), .5); ding(S["tea"] + .15, 2900, .1, 16); ding(S["tea"] + 1.3, 2700, .1, 16); scratch(S["forge"], S["two"] - .1); letters("two", .5, .1); whoosh(.4, .25, S["dark"] - .1); whoosh(.6, .4, S["drape"] + .15, 600, 5000); clack(S["drape"] + .75, .3)
for q in (.5, 1.4): paper(S["days"] + q, .4)
o = L[35]["words"][6]["t"]; clack(o, 1.1); add(hits, o, boom(1.8), .8); add(hits, o, fade(np.sin(2 * np.pi * 100 * tl(1.6)) * np.sign(np.sin(2 * np.pi * 50 * tl(1.6))), .02, .5), .05)
for q in np.arange(S["stand"], E("peek"), .8): add(hits, q, heart(), .6)
add(hits, L[40]["end"] + .02, boom(1.4), .55); scratch(S["typo"] + 1., S["typo"] + 1.4, .2); ding(L[42]["start"], 1046, .12); scratch(S["fixed"] + .1, S["fixed"] + .7, .25); add(hits, S["gulp"], boom(1.), .6)
add(hits, S["door"] + .1, creak(.95, 62), .5); add(hits, S["door"] + .2, boom(1.6), .5)
for q in (.0, .55): wood(.35, S["lay"] + q, 55)
whoosh(.65, .2, S["slide"] + .15, 1500, 6000); clack(S["slide"] + .8, .5)
for i, q in enumerate(D["reveal"]): ding(q, 392 * 2 ** ((0, 1, 3, 4, 6, 7, 9, 10, 12, 13)[i] / 12), .2); add(hits, q, boom(.35), .22 + .03 * i)
add(hits, D["reveal"][0] - .1, riser(D["reveal"][-1] - D["reveal"][0] + .3), .22); add(hits, S["name"], boom(2.2), .7); wide(hits, S["name"], cluster(1.6, 110, 5) * np.exp(-tl(1.6) * 2), .4, 1.8); add(hits, S["also"] + .1, breath(.5, 1500), .2)
def bell(d): t = tl(d); return fade((np.sin(2 * np.pi * 1180 * t) + .8 * np.sin(2 * np.pi * 1490 * t) + .4 * np.sin(2 * np.pi * 3120 * t)) * (.55 + .45 * np.sign(np.sin(2 * np.pi * 21 * t))), .003, .12)
add(hits, S["ring"], bell(.62), .34); add(hits, S["ring"] + 1., bell(min(.62, E("ring") - S["ring"] - 1.05)), .34); wide(hits, S["ring"], bell(.62), .1); clack(S["call"], .9); add(bg, S["call"], noise(S["turn"] - S["call"], 600, 3000), .025); ding(S["guest"] + .3, 2900, .08, 16); ding(S["guest"] + 1.1, 2700, .08, 16)
for q in np.arange(S["horror"] + .1, S["out"], .62): add(hits, q, heart(), .85)
add(hits, L[57]["end"], boom(2.), .9); add(hits, S["turn"] + .5, riser(.75), .3); wood(.9, S["turn"] + .72, 60); add(hits, S["turn"] + .72, boom(1.8), .8)
c = S["out"] + .62; clack(c, 1.3); add(hits, c + .02, boom(1.6), .8); add(hits, END, boom(2.4), .7); ding(END + .6, 392, .2, 4); ding(END + 1., 370, .18, 3)
for i in range(3): add(hits, S["out"] + .12 + i * .3 if i < 2 else c + .2, beep(425, .16), .05)
# --- сведение: под словами фон тише голоса минимум на 9 дБ
fon, duck = bg + hits + mus, np.ones(N)  # приглушение считаем с музыкой, чтобы шумы остались на прежней громкости
for l in L:
    i, j = int(l["start"] * SR), int(l["end"] * SR); p = lambda x: np.sqrt((x[:, i:j] ** 2).mean()) + 1e-9; r = p(vox) / p(fon)
    k = 1 - (1 - np.clip(r / 3.2, .1, 1)) * np.clip((tt - l["start"] + .16) / .12, 0, 1) * np.clip((l["end"] + .04 - tt) / .06, 0, 1); fon *= k; duck *= k
fon = (bg + hits) * duck; theme, fx, PLAN = build(D, S, L, N)
mix = np.tanh((vox * 1.2 + fon * 1.2 + theme + fx) * 1.1) * .95 * np.clip((TOT - tt) / .3, 0, 1)
with wave.open("out/mix.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32000).astype("<i2").tobytes())
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); q = [db(vox[:, int(l["start"] * SR):int(l["end"] * SR)]) - db(fon[:, int(l["start"] * SR):int(l["end"] * SR)]) for l in L]
print("голос минус фон, дБ: мин %.1f, реплика %d; среднее %.1f" % (min(q), int(np.argmin(q)), np.mean(q)))
q = [db(vox[0, int(l["start"] * SR):int(l["end"] * SR)]) - db((theme + fx)[int(l["start"] * SR):int(l["end"] * SR)] / 1.2) for l in L]; print("голос минус музыка с эффектами: мин %.1f, реплика %d; среднее %.1f" % (min(q), int(np.argmin(q)), np.mean(q)))
print("эффекты:", *(f"{n} {a:.1f}" for n, a, *_ in PLAN))
