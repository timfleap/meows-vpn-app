"""python3 audio.py N: голоса + шумы и фон (ep/epN.py) + музыка -> out/N/mix.wav. Под каждым словом фон и музыка ниже голоса; проверка в конце."""
import importlib, json, sys, wave
sys.path[1:1] = ["../23-censor-2", "ep"]
from fx import *
from tune import build
from voice import loud, rms, speak
n = int(sys.argv[1]); C = importlib.import_module(f"ep{n}")
class K:   # время по именам: "план", "план+.3", "3" — конец реплики 3, "3:2" — слово 2 реплики 3, число — секунды
    D = json.load(open(f"out/{n}/timing.json")); TOT = D["total"]; N = int(TOT * SR); L = D["lines"]; S = {s["id"]: s["start"] for s in D["shots"]}; O = [s["id"] for s in D["shots"]]
    def at(q):
        if not isinstance(q, str): return float(q)
        i = max(q.find("+"), q.find("-")); a, d = (q, 0.) if i < 1 else (q[:i], float(q[i:]))
        if a == "end": return K.TOT + d
        if a in K.S: return K.S[a] + d
        i, _, j = a.partition(":"); l = K.L[int(i)]; return (l["words"][int(j)]["t"] if j else l["end"]) + d
    def end(s): i = K.O.index(s); return K.S[K.O[i + 1]] if i + 1 < len(K.O) else K.TOT
N, TOT, L = K.N, K.TOT, K.L; tt = np.arange(N) / SR; m = Mix(N); speak(m, K.D, C.PLACE)
def bed(name, a, b, v):   # фон места: огонь, дождь, ветер, часы, утро
    a, b = K.at(a), K.at(b); d = b - a
    if name == "tick": return m.tick(a + .1, b, v)
    if name == "heart": return m.heart(a, b, .66, v)
    x = {"fire": lambda: noise(d, 120, 900), "rain": lambda: noise(d, 900, 9000) + band(rng.standard_normal(int(d * SR)), 200, 1600) * .6, "wind": lambda: noise(d, 160, 800) * (.7 + .3 * np.sin(tl(d) * 1.7)), "sea": lambda: noise(d, 200, 2400) * (.5 + .5 * np.sin(tl(d) * 1.1) ** 2), "room": lambda: noise(d, 60, 300), "roar": lambda: noise(d, 70, 1400)}[name](); m.add(m.bg, a, fade(x, .3, .4), v)
    if name in ("fire", "roar"):
        for q in a + np.sort(rng.random(int(d * (4 if name == "fire" else 9)))) * (d - .1): m.hit(q, crack(1, .01), (.25 if name == "fire" else .5) * rng.random())
    if name == "sea":
        for q in np.arange(a + .4, b - .4, 1.9): t = tl(.5); m.hit(q, np.sin(2 * np.pi * (1500 + 500 * np.exp(-t * 6)) * t) * np.sin(np.pi * t / .5) ** 2 * (.6 + .4 * np.sin(2 * np.pi * 9 * t)), .025)   # чайка
for b in C.BEDS: bed(*b)
def storm(q, v): m.hit(q, crack(4, .05), v * .4); m.hit(q + .02, noise(2.4, 35, 320) * np.exp(-tl(2.4) * 2.2) * (1 + .5 * np.sin(tl(2.4) * 19)) * 2.2, v); m.boom(q, v * .8, 2.)
def bell(q, v): t = tl(3.); b = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, a, k in ((196, 1, 1.1), (392, .6, 1.8), (470, .5, 2.2), (588, .35, 3.), (1050, .2, 5.))); m.hit(q, b, v); m.wide(m.hits, q, b, v * .25, 2.4)
def glass(q, v=1.): m.clack(q, 1.2 * v); [m.ding(q + abs(rng.normal(0, .12)), 1800 + 3600 * rng.random(), .15 * v, 11) for _ in range(14)]
def clink(q, f=3000, v=.12): m.ding(q, f, v, 12); m.ding(q + .01, f * 1.5, v * .6, 16)
def lock(q, v=1.): m.clack(q, v); m.ding(q + .02, 900, .12 * v, 18); m.wood(q + .03, .5 * v, 90)
def gasp(q, v=.35, hi=2500): m.hit(q, breath(.45, hi), v)
def drip(q, v=.2): t = tl(.16); m.hit(q, np.sin(2 * np.pi * (700 + 900 * t / .16) * t) * np.exp(-t * 24), v); m.wide(m.hits, q, np.sin(2 * np.pi * 900 * t) * np.exp(-t * 26), v * .4, 1.)
def moan(q, d, f, v): m.hit(q, creak(d, f), v)
def swish(q, d=.4, v=.2, lo=400, hi=4200): m.whoosh(q, d, v, lo, hi)
def cloth(q, v=.3, d=.35): m.hit(q, noise(d, 500, 4500) * np.sin(np.pi * tl(d) / d) ** 2, v)
def knock(q, v=.8, lo=70): m.wood(q, v, lo); m.wide(m.hits, q, crack(2, .01), .2 * v, .8)
def feet(a, b, step=.45, v=.16, lo=140): [m.wood(q, v, lo) for q in np.arange(a, b, step)]
U = dict(storm=storm, bell=bell, glass=glass, clink=clink, lock=lock, gasp=gasp, drip=drip, moan=moan, swish=swish, cloth=cloth, knock=knock, feet=feet, ding=m.ding, boom=m.boom, wood=m.wood, paper=m.paper, scratch=m.scratch, stamp=m.stamp, clack=m.clack)
for row in C.FX:   # («шум», время, параметры…); у feet и scratch второе — тоже время
    f, q, a = row[0], K.at(row[1]), list(row[2:])
    if f in ("feet", "scratch"): a[0] = K.at(a[0])
    U[f](q, *a)
# --- сведение: под словами фон ниже голоса на 17 дБ
vox, fon = m.vox * 1.3, (m.bg + m.hits) * 1.05; mus, fx = build(K, C); st = lambda x: np.sqrt(np.convolve(x ** 2, np.ones(4800) / 4800, "same"))
for i, l in enumerate(L):
    a, b = int(l["start"] * SR), int(l["end"] * SR); v = min(loud(vox[0, int(w["t"] * SR):int(w["e"] * SR)]) for w in l["words"] if w["e"] - w["t"] > .05); g = np.clip((tt - l["start"] + .16) / .13, 0, 1) * np.clip((l["end"] + .06 - tt) / .1, 0, 1); ex = 2 if i < 3 else 0
    for bus, d in ((fon, 17 + ex), (mus, 17 + ex), (fx, 19 + ex)): bus *= 1 - (1 - np.minimum(1, v / 10 ** (d / 20) / (np.percentile(st(np.atleast_2d(bus)[0, a:b]), 92) + 1e-9))) * g
fon = np.tanh(fon / .42) * .42; fx = np.tanh(fx / .34) * .34; mix = np.tanh((vox + fon + mus + fx) * 1.05) * .95 * np.clip((TOT - tt) / .5, 0, 1)
with wave.open(f"out/{n}/mix.wav", "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32000).astype("<i2").tobytes())
db = lambda x: 20 * np.log10(x + 1e-9); low = fon[0] + mus + fx; W = [(i, w["w"], db(loud(vox[0, int(w["t"] * SR):int(w["e"] * SR)])), db(rms(low[int(w["t"] * SR):int(w["e"] * SR)]))) for i, l in enumerate(L) for w in l["words"] if w["e"] - w["t"] > .05]
d = [q[2] - q[3] for q in W]; print(f"серия {n}: слов", len(W), "| голос по словам: мин %.1f, медиана %.1f, макс %.1f дБ" % tuple(np.percentile([q[2] for q in W], (0, 50, 100))), "| выше фона: мин %.1f, медиана %.1f дБ" % (min(d), np.median(d)))
print("начало:", *(f"{w} {v:.0f}/{v - b:+.0f}" for i, w, v, b in W if i < 2)); print("ближе всего к фону:", *(f"{i}:{w} {v - b:.0f}" for i, w, v, b in sorted(W, key=lambda q: q[2] - q[3])[:8])); print("тише всех:", *(f"{i}:{w} {v:.0f}" for i, w, v, b in sorted(W, key=lambda q: q[2])[:8]))
