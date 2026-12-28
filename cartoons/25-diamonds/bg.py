"""Подвижные фоны: объёмная камера (../24-peter/anim.py) или живой клип LTX -> out/bg/%04d.jpg. python bg.py [планы…]"""
import json, os, sys; sys.path.insert(0, "../24-peter")
from multiprocessing import Pool
import numpy as np, cv2
from anim import *; cv2.setNumThreads(1)   # иначе копии процесса виснут
P = os.environ.get("PAINT", "/home/user/paint"); T = json.load(open("out/timing.json")); FPS = 25; S = T["shots"]; Q = os.path.exists
def shot(n, seed=1, **k):
    s = Shot(f"{P}/img/{n}-{seed}.png", f"{P}/img/{n}-{seed}.npy", red=0, **k)
    if k.get("cut", 0) > 1: s.db = .5 + (cv2.GaussianBlur(s.db, (0, 0), 25) - .5) * .2   # один слой: мягкая глубина, прямые линии не гнутся
    return s
class Clip:
    def __init__(s, f, fx=(), start=2, push=.04, zoom=1.02, top=.45): s.v = np.load(f, mmap_mode="r"); s.fx, s.start, s.push, s.zoom, s.top, s.near = fx, start, push, zoom, top, np.zeros((H, W), np.float32)
    def frame(s, t, dur, T, i):
        k = min(len(s.v) - 1.001, s.start + t * FPS * min(1, (len(s.v) - 2 - s.start) / (dur * FPS))); a, f = int(k), k % 1; im = (s.v[a] * (1 - f) + s.v[a + 1] * f)[..., ::-1].astype(np.float32) / 255; im = cv2.resize(im, (W, H), interpolation=cv2.INTER_LANCZOS4); z = s.zoom + s.push * t / dur
        o = cv2.warpAffine(im, np.float32([[z, 0, W * (1 - z) / 2], [0, z, H * (1 - z) * s.top]]), (W, H), flags=cv2.INTER_CUBIC); o = np.clip(o + .7 * (o - cv2.GaussianBlur(o, (0, 0), 1.8)), 0, 1)
        for g in s.fx: o = g(o, t, T, s)
        return grade(o, 0, T, i, 1.05)
gold, cold = (.35, .75, 1.), (1., .75, .5)
MAKE = {
    "vault": lambda: shot("vault", cut=2, cam=(0, -1, 1.05, 1.32), par=16, fx=[embers(40, .5, gold), glow(.5, .55, 420, .18, gold)]), "bread": lambda: shot("bread", cam=(1, 0, 1.08, 1.26), par=50, fx=[fog(.25, 60, .5, cold)]),
    "city": lambda: shot("city", cam=(1, 0, 1.05, 1.2), par=60, clouds=30, fx=[fog(.3, 90, .5, cold)]), "door": lambda: shot("door", cut=2, cam=(0, 0, 1.04, 1.4), par=20, fx=[fog(.3, 70, .55, cold)]),
    "trader": lambda: shot("trader", cam=(-1, 0, 1.06, 1.26), par=60), "gang": lambda: shot("gang", cam=(0, 0, 1.05, 1.34), par=60, fx=[fog(.4, 90, .45, cold)]), "alarm": lambda: shot("door", cut=2, cam=(1, 0, 1.4, 1.5), par=40),
    "boxes": lambda: shot("boxes", cut=2, cam=(1, 0, 1.08, 1.3), par=20, fx=[embers(20, .3, gold)]), "road": lambda: shot("road", cam=(-1, 0, 1.05, 1.24), par=60, fx=[fog(.45, 110, .4, cold)]), "bag": lambda: shot("bag", cam=(1, 0, 1.06, 1.24), par=30, fx=[fog(.35, 60, .45, cold)]),
    "dna": lambda: shot("lab", cut=2, cam=(-1, 0, 1.06, 1.24), par=25), "cell": lambda: shot("cell", cut=2, cam=(0, 0, 1.05, 1.28), par=14, fx=[fog(.3, 40, .4, cold)]), "gems": lambda: shot("gems", int(os.environ.get("GEMS", 2)), cam=(1, 0, 1.06, 1.3), par=25, fx=[embers(30, .5, gold)])}
def run(i):
    cv2.setNumThreads(1); s = S[i]; a, b = s["start"], S[i + 1]["start"] if i + 1 < len(S) else T["total"]; c = f"{P}/vid/{s['id']}-1.npy"
    try: m = Clip(c, [fog(.2, 80, .5, cold)] if s["id"] == "gang" else []) if s["id"] in ("gang", "road", "trader") and Q(c) else MAKE[s["id"]]()
    except FileNotFoundError as e: return print("нет", e.filename)
    for f in range(round(a * FPS), round(b * FPS)): cv2.imwrite(f"out/bg/{f:04d}.jpg", (np.clip(m.frame(f / FPS - a, b - a, f / FPS, f), 0, 1) * 255).astype(np.uint8), [1, 95])
    print(s["id"], flush=True)
if __name__ == "__main__":
    os.makedirs("out/bg", exist_ok=True); os.makedirs("out/img", exist_ok=True)
    for n in "vault bread city door trader gang boxes road bag lab cell gems".split():
        if Q(f"{P}/img/{n}-1.png"): cv2.imwrite(f"out/img/{n}.jpg", cv2.imread(f"{P}/img/{n}-1.png"), [1, 93])
    J = [i for i, s in enumerate(S) if len(sys.argv) < 2 or s["id"] in sys.argv[1:]]
    with Pool(min(4, len(J))) as p: p.map(run, sorted(J, key=lambda i: S[i]["start"] - (S[i + 1]["start"] if i + 1 < len(S) else T["total"])), 1)
