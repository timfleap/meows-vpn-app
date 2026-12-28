"""Подвижные фоны серии: камера по картинке или живой клип -> out/bg/%04d.jpg. python bg.py [планы…]"""
import sys; sys.path.insert(0, "../25-diamonds")
import bg as b
from bg import *
S = b.S
SEED = {"cloak": 3, "lock": 4, "last": 2, "medal": 2, "home": 3, "club": 2}   # какой дубль картинки берём
def flat(n, z0, z1, dx=1, fx=(), par=22, **k): return shot(n, SEED.get(n, 1), cut=2, cam=(dx, 0, z0, z1), par=par, fx=list(fx), **k)
haze = lambda a=.3: fog(a, 80, .5, cold)
CLIP = {"crowd": "crowd", "eve": "crowd", "shout": "shout", "open": "open", "pass": "open", "last": "last", "candles": "candles", "stage": "stage"}
OPT = {"eve": dict(start=20, zoom=1.35, top=.3), "pass": dict(start=24), "last": dict(push=.12)}
MAKE = {
    "crowd": lambda: flat("crowd", 1.05, 1.25, fx=[haze(.4)]), "boy": lambda: flat("boy", 1.04, 1.32, fx=[haze(.4)]), "hall": lambda: flat("hall", 1.04, 1.2, fx=[haze(.3)]), "stage": lambda: flat("stage", 1.05, 1.18, fx=[haze(.4)]),
    "cloak": lambda: flat("cloak", 1.04, 1.2), "card": lambda: flat("smoke", 1.5, 1.7), "lock": lambda: flat("lock", 1.04, 1.3, fx=[haze(.3)]), "brief": lambda: flat("lock", 1.3, 1.4), "ears": lambda: flat("cloak", 1.35, 1.6, -1),
    "eve": lambda: flat("crowd", 1.3, 1.5, -1), "wrong": lambda: flat("dead", 1.2, 1.3), "dead": lambda: flat("dead", 1.04, 1.45, fx=[haze(.3)]), "three": lambda: flat("smoke", 1.05, 1.25, fx=[haze(.4)]), "shout": lambda: flat("shout", 1.04, 1.3, fx=[haze(.3)]),
    "second": lambda: flat("lock", 1.15, 1.6), "open": lambda: flat("open", 1.04, 1.2), "could": lambda: flat("choice", 1.04, 1.25, fx=[haze(.3)]), "pass": lambda: flat("open", 1.1, 1.3), "last": lambda: flat("last", 1.3, 1.04, fx=[haze(.4)]),
    "smoke": lambda: flat("smoke", 1.1, 1.4, -1, fx=[haze(.5), embers(16, .3, gold)]), "street": lambda: flat("street", 1.04, 1.2, fx=[haze(.35)]), "home": lambda: flat("home", 1.05, 1.16), "candles": lambda: flat("candles", 1.04, 1.2, fx=[embers(30, .5, gold)]),
    "medal": lambda: flat("medal", 1.05, 1.2), "flats": lambda: flat("flats", 1.04, 1.25), "keys": lambda: flat("flats", 1.5, 1.7, -1), "club": lambda: flat("club", 1.04, 1.18), "quote": lambda: flat("last", 1.3, 1.5, -1, fx=[haze(.4)]), "choice": lambda: flat("choice", 1.05, 1.35, fx=[haze(.4)])}
NAMES = "crowd boy hall stage cloak card dead shout lock open last smoke street home candles medal flats club choice".split()
def run(i):
    cv2.setNumThreads(1); s = S[i]; k = s["id"]; a, e = s["start"], S[i + 1]["start"] if i + 1 < len(S) else T["total"]; c = f"{P}/vid/{CLIP.get(k)}-1.npy"
    try: m = Clip(c, [], **OPT.get(k, {})) if Q(c) and k in CLIP else MAKE[k]()
    except FileNotFoundError as x: return print("нет", x.filename)
    for f in range(round(a * FPS), round(e * FPS)): cv2.imwrite(f"out/bg/{f:04d}.jpg", (np.clip(m.frame(f / FPS - a, e - a, f / FPS, f), 0, 1) * 255).astype(np.uint8), [1, 94])
    print(k, "клип" if isinstance(m, Clip) else "", flush=True)
if __name__ == "__main__":
    os.makedirs("out/bg", exist_ok=True); os.makedirs("out/img", exist_ok=True)
    for n in NAMES:
        f = f"{P}/img/{n}-{SEED.get(n, 1)}.png"; Q(f) and cv2.imwrite(f"out/img/{n}.jpg", cv2.imread(f), [1, 93])
    J = [i for i, s in enumerate(S) if len(sys.argv) < 2 or s["id"] in sys.argv[1:]]
    with Pool(min(int(os.environ.get("N", 4)), len(J))) as p: p.map(run, sorted(J, key=lambda i: S[i]["start"] - (S[i + 1]["start"] if i + 1 < len(S) else T["total"])), 1)
