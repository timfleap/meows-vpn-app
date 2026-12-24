"""Серия 1 «Трое»: голоса, шумы квартиры, музыка -> out/mix.wav. Инструменты — ../extra/sound.py."""
import os, sys
sys.path.insert(0, "../extra")
from sound import *
M = Mix(); TEMPO = M.T["tempo"]; S, E, a, z, w = M.S, M.E, M.a, M.z, M.word; add, wide, bed, hit = M.add, M.wide, M.bed, M.hit
PITCH = {"anya": 1.08, "kostya": 1.05, "misha": 1.16}; RAW = {k: voice(f"voice/{k}.mp3", PITCH.get(k, 1), TEMPO.get(k, 1)) for k in ("sergey", "lena", "anya", "kostya", "misha")}
LOUD = {"sergey": .16, "lena": .15, "anya": .145, "kostya": .145, "misha": .135}

# --- голоса: рассказчик — вплотную, реплики — в своей комнате
low, high = voice("voice/sergey.mp3", .78), voice("voice/sergey.mp3", 1.3)
for l in M.L:
    k, p, q = l["src"]; cut = lambda x: fade(x[int(p * SR):int(q * SR)], .01, .05); x = cut(RAW[k]); at = l["start"] - l["pre"]; s = l["shot"]
    if l["who"] == "w":   # шёпот в коридоре: голос не узнать
        y = lvl(band(cut(low), 600, 7000), .07) + 0; h = lvl(band(cut(high), 900, 9000), .07); n = min(len(y), len(h)); y = y[:n] + h[:n]; y = lvl(y, .13); add(M.vox, at, y, 1, -.25); wide(M.vox, at, y, .3, 2.4, 7000); r = verb(y[::-1], 1.2)[::-1]; add(M.hits, at + len(y) / SR - len(r) / SR, r, .16, .5); continue
    y = lvl(x, LOUD[k])
    if k == "sergey": y = y + .45 * lvl(band(x, 70, 230), .05)
    if s in ("thumb", "bed2") and k == "lena": y = lvl(band(x, 60, 5000), .15)   # сквозь сон, в подушку
    if s in ("bed2", "bunk"): y = y * .85
    if s in ("door", "switch"): add(M.vox, at, lvl(band(x, 180, 9000), .14)); wide(M.vox, at, y, .3 if s == "door" else .2, 1.6 if s == "door" else 1); continue
    add(M.vox, at, y); wide(M.vox, at, y, {"n": .02}.get(l["who"], .075), .45)

# --- комнаты: гул холодильника только на кухне, за окнами ветер, в большой комнате — часы
for p, q, v in ((0, S["cot"], .034), (S["towel"], S["bunk"], .044), (S["end"], M.T["total"], .075)): bed(fridge(q - p), p, q, v, .05 if p == 0 else .2, .12)
bed(wind(S["car"] - S["cot"]), S["cot"], S["car"], .05); bed(wind(S["towel"] - S["car"], 420), S["car"], S["towel"], .035); bed(wind(S["hall"] - S["bunk"], 420), S["bunk"], S["hall"], .05); bed(wind(S["end"] - S["hall"], 300), S["hall"], S["end"], .05, .3, .01)
ticks = lambda p, q, v, pan=.3: [hit(u, tick(i), v, pan, .2, .4) for i, u in enumerate(np.arange(p, q, 1.))]
ticks(S["car"] + .1, S["towel"], .05); ticks(S["bed"] + .05, S["clock"], .06); ticks(S["clock"] + .03, S["hall"] - .1, .3, 0)

# --- музыка: низкий тон держится под тем, что не сходится; шкатулка — четыре ноты целиком
for p, q, f, v in ((S["faces"], S["kos1"], 55, .05), (S["stare"], S["cot"], 52, .07), (S["rec"] + .6, S["car"], 49, .05), (S["squat"], S["towel"], 52, .065), (S["serg4"], S["bunk"], 49, .07), (S["cotn"], S["clock"], 46, .065), (S["hall"], S["end"], 43, .065)): bed(cluster(q - p, f, 5), p, q, v, 1.1, .5); bed(pad(q - p, (f * 4, f * 6, f * 8.03)), p, q, v * .34, 1.6, .6)
M.motif(S["stare"] + .1, .5, .03); M.motif(z("misha2", 1) + .1, .4, .035); M.motif(z("switch") + .05, .5, .035); M.motif(S["end"] + .3, .42, .07)

# --- завтрак: ложки двоих стучат, третья молчит
for i in range(6):
    u = .165 + i * .668
    if u < S["stool"] and not S["laugh"] - .1 < u < S["laugh"] + 1.1: v = 1 if u < w("spoons", 0, 3) + .6 else .5; hit(u, knock(170), .22 * v, -.35); hit(u + .01, clink(2300), .05 * v, -.35); hit(u + .3, knock(140), .2 * v, .2); hit(u + .31, clink(2650), .045 * v, .2)
q = w("spoons", 0, 9) - .1; M.quiet(q - .25, q + .02, .5); hit(q, boom(1.6), .35, 0, .3, 1.2)
hit(S["stool"] + .62, dish(1700), .14, .3); hit(S["stool"] + .1, creak(.35, 60), .12, .3)
for i, u in enumerate((.25, .62, .99, 1.36)): hit(S["plates"] + u, dish(1150 + i * 35), .4, .1, .3)
bed(noise(.62, 200, 1200), S["plates"] + 1.75, S["plates"] + 2.35, .012, .1, .1); hit(S["plates"] + 2.72, dish(930), .55, .1, .5, .9); hit(S["plates"] + 2.74, boom(1.4), .22, 0, .3, 1)
hit(S["porridge"] + .12, dish(1400), .16, -.3); hit(S["porridge"] + .75, clink(1900), .1, -.3); [hit(S["anya1"] + u, clink(2500), .045, -.2) for u in (.2, 1.4)]; [hit(S["kos2"] + u, clink(2700), .05, .2) for u in (.35, 1.1)]
hit(S["fifth"] + .74, dish(1000), .42, .1, .4); bed(noise(1.2, 3000, 9000) * np.linspace(1, .2, int(1.2 * SR)), S["fifth"] + .8, S["fifth"] + 2, .006, .2, .4); M.quiet(S["stare"] + .1, a("stare") - .12, .75)
[hit(S["react"] + .25 + i * .07, clink(3300 + i * 60), .02, .4) for i in range(9)]   # стакан дрожит

# --- детская днём
hit(S["cot"] + .7, cloth(.6), .1, -.2); hit(S["lena2"] + .05, cloth(.3), .08); hit(w("things", 0, 4) - .06, dish(1500), .12, .1)
q = S["rec"]; tale = sum(np.pad(chime(f), (int(i * .18 * SR), int((2 - i * .18) * SR)))[:int(2.6 * SR)] for i, f in enumerate((784, 988, 880, 1175))); bed(band(tale, 400, 3200) + .3 * noise(2.6, 1500, 6000) * .1, q - .7, q + .3, .07, .15, .01); hit(q + .3, click(), .7, 0, .3, .3)
q = S["anya3"]; hit(q + .2, cloth(.3), .05)

# --- сумерки: машинка по дивану, палец, пауза
t = tl(E["car"] - S["car"] + .4); roll = noise(len(t) / SR, 300, 2600)[:len(t)] * np.abs(np.cos((t) * 2.6 - 1.2)) ** .7; bed(roll, S["car"], E["car"] + .3, .05, .1, .2); bed(roll[:int(1.4 * SR)], S["tree"], S["tree"] + 1.4, .02, .2, .3)
hit(S["squat"] + .15, cloth(.4), .1, -.2); hit(S["squat"] + .3, creak(.5, 48), .16, -.2); hit(S["finger"] + .7, boom(1.2), .16, 0, .3, 1); M.quiet(S["finger"] + .1, S["finger"] + .5, .6)

# --- вечер: полотенце трёт сухие руки и замирает
[hit(u, cloth(.34), .13, (-1) ** i * .2, .1) for i, u in enumerate(np.arange(S["towel"] + .02, E["towel"] - .2, .39))]; hit(S["towel2"], cloth(.3), .13); M.quiet(S["towel2"] + .34, a("lena4") - .1, .55); hit(S["towel2"] + .36, boom(1.4), .2, 0, .3, 1)

# --- ночь
hit(S["bunk"] + .15, cloth(.5), .1, .2); hit(w("bunk", 0, 1) - .1, cloth(.5), .1, .2); hit(S["bunk"] + .1, creak(.4, 75), .08, -.3); [hit(S["cotn"] - .75 + i * .36, step(), .3, .2) for i in range(2)]; hit(S["cotn"] + .12, creak(.45, 90), .12, .2)
q = S["switch"] + 1.05; hit(q, click(), .8, -.2, .3, .3); hit(q, boom(2), .3, 0, .3, 1.4); M.quiet(q - .2, q - .01, .8)
hit(S["bed"] + .3, cloth(.6), .08, .3); [hit(S["thumb"] + u, knock(210), .16 if i < 3 else .3, 0, .3) for i, u in enumerate((.25, .75, 1.25, 1.78))]; hit(S["thumb"] + 1.8, boom(1.5), .3, 0, .4, 1.4); [add(M.hits, u, heart(), .22) for u in np.arange(S["thumb"] + 1.9, S["bed2"], .85)]; hit(S["bed2"] + .1, cloth(.4), .08)

# --- коридор: доска, шёпот, дверь открывается сама
[add(M.hits, u, breath(1.2, 2600), .1, .1) for u in (S["hall"] + .1, z("hall") + .05)]; hit(S["hall"] + .35, creak(.9, 38), .42, -.2, .6, 1.4); hit(S["hall"] + 1.15, step(), .35, 0, .5, 1.2); hit(z("hall") + .05, creak(.4, 44), .2, .3, .6, 1.4)
q = S["door"]; M.quiet(q - .35, q + .02, .85); hit(q + .05, click(), .5, 0, .6, 1.4); hit(q + .35, creak(1.45, 52), .5, .1, .7, 1.6); [add(M.hits, u, heart(), .3) for u in np.arange(q + 1.5, S["feet"], .78)]
q = S["serg5"]; add(M.hits, q + .1, breath(1.1, 3000), .3); bed(strings(E["feet"] - q, (622, 659, 698), 1.18), q, E["feet"], .035, 2.2, .01); bed(riser(2.2), E["feet"] - 2.2, E["feet"], .1, .8, .01); hit(S["feet"], boom(2), .4, 0, .4, 1.4); hit(S["feet"] + .9, creak(.6, 40), .2, .3, .6, 1.4)
q = S["end"]; hit(q, boom(2.4), .5, 0, .3, 1.2)

mix = M.save()
print("по планам, дБ:", "  ".join(f"{s} {db(mix[:, int(S[s] * SR):int(E[s] * SR)])}" for s in S))
if os.environ.get("CHECK"): [print(f"{s:9}{k:8}голос {v}  над фоном на {r}") for s, k, v, r in M.report]
