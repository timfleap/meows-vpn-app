"""Набор шумов серии: дерево, бумага, шаги, сердце, снег, дверь, кандалы. Всё синтез. Звуки ложатся на дорожки Mix."""
import sys
sys.path.insert(0, "../06-last-call")
from synth import *
class Mix:
    def __init__(m, N): m.N = N; m.vox, m.bg, m.hits = (np.zeros((2, N)) for _ in range(3))
    def add(m, bus, at, x, v=1., pan=0.): i = int(max(0, at) * SR); x = x[:max(0, m.N - i)]; bus[0, i:i + len(x)] += x * v * min(1, 1 - pan); bus[1, i:i + len(x)] += x * v * min(1, 1 + pan)
    def wide(m, bus, at, x, v, d=1.2, br=5000): m.add(bus, at, verb(x, d, br, 1), v, -1); m.add(bus, at, verb(x, d, br, 2), v, 1)
    def hit(m, q, x, v=1., pan=0.): m.add(m.hits, q, x, v, pan)
    def wood(m, q, v=.5, lo=80): x = np.tanh(3 * glide(lo + 130 * np.exp(-tl(.4) * 40)) * np.exp(-tl(.4) * 14)) + .6 * noise(.4, 200, 3200) * np.exp(-tl(.4) * 45); m.hit(q, x, v); m.wide(m.hits, q, x, v * .3, .6)
    def stamp(m, q, v=1.): m.wood(q, v, 60); m.hit(q, boom(1.4), .65 * v)
    def whoosh(m, q, d=.4, v=.25, lo=300, hi=3500): m.hit(q, noise(d, lo, hi) * np.sin(np.pi * tl(d) / d) ** 2, v)
    def paper(m, q, v=.3, d=.28): m.hit(q, noise(d, 1800, 11000) * (rng.random(int(d * SR) // 300 + 1).repeat(300)[:int(d * SR)] ** 2) * np.sin(np.pi * tl(d) / d), v)
    def ding(m, q, f, v=.15, k=9): t = tl(.6); x = (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * k); m.hit(q, x, v); m.wide(m.hits, q, x, v * .4, 1.)
    def clack(m, q, v=.5): m.hit(q, crack(3, .02), v)
    def boom(m, q, v=.6, d=1.6): m.hit(q, boom(d), v)
    def scratch(m, a, b, v=.13):
        for q in np.arange(a, b, .16): m.hit(q, noise(.11, 2500, 9000) * np.sin(np.pi * tl(.11) / .11), v * (.6 + .4 * rng.random()), .2)
    def run(m, a, b, step=.35, v=.3):      # бег по снегу: скрип и дыхание
        for i, q in enumerate(np.arange(a, b, step)):
            m.hit(q, noise(.16, 700, 5200) * np.exp(-tl(.16) * 22), v, (-.25, .25)[i % 2]); m.hit(q, boom(.25), v * .7)
            if i % 2 == 0: m.hit(q + .05, breath(.55, 2600), v * .55)
    def steps(m, a, b, step=.6, v=.2):
        for i, q in enumerate(np.arange(a, b, step)): m.hit(q, noise(.2, 500, 4200) * np.exp(-tl(.2) * 18), v, (-.2, .2)[i % 2])
    def heart(m, a, b, step=.7, v=.6):
        for q in np.arange(a, b, step): m.hit(q, heart(), v)
    def tick(m, a, b, v=.16):
        for q in np.arange(a, b, .5): m.add(m.bg, q, noise(.03, 900, 5000) * np.exp(-tl(.03) * 190), v, .4)
    def wind(m, spans, v=.16):
        tt = np.arange(m.N) / SR; w = noise(m.N / SR + .1, 180, 900)[:m.N] * (.7 + .3 * np.sin(tt * 1.7)); m.add(m.bg, 0, w * sum(np.interp(tt, [a - .05, a + .1, b - .1, b + .05], [0, 1, 1, 0]) for a, b in spans), v)
    def switch(m, q, v=1.2): m.clack(q, v); m.boom(q + .02, .8)
def lvl(y, r=.15): return y * np.clip(r / np.sqrt(np.mean(y[np.abs(y) > min(.012, .15 * np.abs(y).max())] ** 2) + 1e-9), .3, 12)
