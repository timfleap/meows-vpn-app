"""Волшебство: неоновые ленты и искры. Всё считается от времени, повтор даёт тот же кадр."""
import random
from kit import *
COL = ["#1f6bff", "#ff2f8f", "#ff7a14", "#18b4ff", "#c02bff", "#ffb52a", "#ff3b5c"]
class Magic:
    def __init__(s, n=7, sparks=150):
        R = random.Random(7); s.rib = []
        for i in range(n):
            o = tube(26, .0062, mat(COL[i % len(COL)], .5, emit=5.5)); core = tube(26, .0017, mat("#fff4ea", .5, emit=5)); s.rib.append((o, core, i * 2 * PI / n * 2.0, R.uniform(3.6, 5.2) * (1 if i % 3 else -1), R.uniform(0, 6), R.uniform(.8, 1.15)))
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1); me = from_bm(bm); s.sp = []
        for i in range(sparks): o = obj(me.copy(), mat(("#ffd27a", "#ff8ac0", "#8fd0ff", "#fff0d0")[i % 4], .5, emit=12)); s.sp.append((o, R.random(), R.uniform(.9, 1.7), R.uniform(0, 2 * PI), R.uniform(.15, .9), R.uniform(.5, 1.5), R.uniform(.003, .0085)))
    def pose(s, t, k, spread, c):
        """k — сила 0..1, spread 0 — кольцо у сковороды, 1 — вихрь вокруг бабушки, c — центр."""
        for o, core, ph, w, q, v in s.rib:
            on = k > .02; o.hide_render = core.hide_render = not on
            if not on: continue
            pts, rad = [], []; span = lerp(.85, 1.0, spread)
            for j in range(26):
                u = j / 25; a = t - (1 - u) * span; th = ph + w * a; r0 = lerp(.3 + .05 * math.sin(a * 3 + q), .5 + .16 * math.sin(a * 2.1 + q), spread) * v; z0 = lerp(.07 + .05 * math.sin(a * 4 + q), .38 + .34 * math.sin(a * 2.6 + q), spread)
                pts.append((c[0] + r0 * math.cos(th), c[1] + r0 * math.sin(th) * lerp(1, .85, spread) + .12 * spread, c[2] + z0)); rad.append((math.sin(PI * min(1, u * 1.02)) ** .7 * (.35 + .65 * u) + .02) * k)
            bend(o, pts, rad); bend(core, pts, rad)
        for o, off, life, a, r, v, size in s.sp:
            u = (t / life + off) % 1; n = math.floor(t / life + off); a2 = a + n * 2.4 + u * 1.2; e = k * math.sin(PI * u) ** .6 * (.7 + .3 * math.sin(t * 30 + a * 9)); o.hide_render = e < .05
            o.location = (c[0] + (.12 + r * u ** .7) * math.cos(a2), c[1] + (.12 + r * u ** .7) * math.sin(a2) * .8, c[2] + .05 + v * (1.6 * u - .9 * u * u)); o.scale = [size * e] * 3
