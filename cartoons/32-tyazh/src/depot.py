"""Склад (x = 0): чёрные ячейки с пакетами, зелёный стол, лампы, карта района. И сам тяж."""
import random
from kit import *
import places
from kitchen import light
from crew import label
TINT = ("#e8862e", "#d9452f", "#58a83e", "#e9c64a", "#8a5a34", "#5a9fd0", "#e58fa8")
WHITE = "#dfe3dc"
def bag_mesh(R, big=False):
    """Пакет: узел в нуле, груз висит вниз по -z, высота 1."""
    P = [(0, 0, -.62, .37, .32, .33), (-.16, .02, -.76, .29, .27, .22), (.17, 0, -.74, .29, .27, .23), (0, 0, -.33, .3, .24, .17), (0, 0, -.17, .15, .12, .1)] + [(R.uniform(-.3, .3), R.uniform(-.2, .1), R.uniform(-.82, -.38), R.uniform(.12, .19), R.uniform(.12, .19), R.uniform(.1, .19)) for _ in range(7)]
    P += [(0, 0, -.05, .07, .06, .05), (-.08, 0, .0, .1, .045, .05, 0, 28, 0), (.08, 0, .0, .1, .045, .05, 0, -28, 0), (-.16, 0, .03, .05, .03, .06, 0, -20, 0), (.16, 0, .03, .05, .03, .06, 0, 20, 0)]
    me = blob(P, .02, 3); C = [(Vector((R.uniform(-.34, .34), R.uniform(-.38, -.05), R.uniform(-.88, -.32))), hexc(R.choice(TINT)), R.uniform(.02, .05)) for _ in range(13)]; big = big or 0; green = hexc("#14883f"); w = hexc(WHITE)
    def fn(p):   # продукты просвечивают через белый пакет
        c = w
        for q, k, r in C: c = mix(c, k, .8 * math.exp(-((p - q).length_squared / r) ** 2))
        if not big and p.y < 0 and abs(p.x) < .2 and abs(p.z + .6 - 2.2 * p.x * p.x) < .035: return green   # зелёная «улыбка» на пакете
        return c
    paint(me, fn); return me
def tyazh():
    """Тяж: огромный пакет, начало координат в узле, высота около 1,05."""
    g = empty(); g.rotation_mode = "XYZ"; R = random.Random(11); me = bag_mesh(R, True); me.transform(Matrix.Scale(1.08, 4)); obj(me, mat(None, .3, coat=.35, bump=.8, scale=9), g); ink = mat("#0f8a3c", .5)
    label("ТЯЖ", .23, me, ink, g, (0, -.62), .05); label("50 КГ", .12, me, mat("#1a1c22", .5), g, (0, -.83), .05); return g
def shelf(r, x0, y, w, meshes, R):
    blk = mat("#17181d", .35, coat=.4); led = mat("#d6e6ff", .4, emit=5); bags = []
    box((w + .12, .06, 2.3), (x0, y + .5, 1.15), blk, r); box((w + .12, .62, .16), (x0, y + .2, 2.24), blk, r); box((w + .12, .62, .22), (x0, y + .2, .11), blk, r)
    for s in (-1, 1): box((.06, .62, 2.3), (x0 + s * (w / 2 + .03), y + .2, 1.15), blk, r)
    for i in range(4):
        z = .24 + i * .5; box((w, .56, .03), (x0, y + .2, z), blk, r, .006); box((w, .012, .012), (x0, y - .06, z + .455), led, r, 0); box((w, .012, .035), (x0, y - .086, z), mat("#e8eaec", .5), r, 0); n = int(w / .31)
        for j in range(n):
            x = x0 - w / 2 + (j + .5) * w / n; k = R.uniform(.34, .42); o = obj(R.choice(meshes), mat(None, .35, coat=.3, bump=.6, scale=14), r, (x + R.uniform(-.02, .02), y + .12 + R.uniform(-.03, .05), z + .015 + k * .93), (0, R.uniform(-.1, .1), R.uniform(-.7, .7))); o.scale = (k * .92, k * .92, k); bags.append(o)
        for j in range(max(1, int(w / .9))): x = x0 - w / 2 + .3 + j * .9; box((.2, .012, .06), (x, y - .092, z - .01), mat("#ffffff", .5), r, 0); places.text(r, f"{4 - i}-{j + 1}", (x, y - .1, z - .01), .05, "#15161a")
    return bags
def floor(r):
    for i in range(12):
        for j in range(9): box((.6, .6, .03), (-3.35 + i * .61, -3.1 + j * .61, -.016), mat(("#c9b393", "#c2ab8a", "#cfba9c")[(i * 5 + j * 3) % 3], .38, coat=.25, bump=.12, scale=12), r, .004)
    box((7.4, 6, .02), (0, -.6, -.03), mat("#6d5c49", .9), r, 0)
def depot():
    r = empty(None, (0, 0, 0)); R = random.Random(4); wall = mat("#e9e7df", .9, bump=.1, scale=8); floor(r)
    box((7, .06, 3.3), (0, 1.95, 1.65), wall, r, 0); [box((.06, 6, 3.3), (s * 3.1, -.6, 1.65), wall, r, 0) for s in (-1, 1)]; box((7, 6, .06), (0, -.6, 3.2), mat("#c9c8c0", .9), r, 0)
    for i in range(5): box((.14, 6, .16), (-2.8 + i * 1.4, -.6, 3.08), mat("#d8cfae", .7), r)
    for x, y in ((-1.3, .7), (1.3, .7), (0, -.9)): box((1.5, .09, .06), (x, y, 2.86), mat("#ffffff", .4, emit=7), r); box((1.6, .12, .03), (x, y, 2.91), mat("#8f9296", .5, metal=.6), r)
    M = [bag_mesh(random.Random(i)) for i in range(6)]; s = shelf(r, 0, 1.35, 3.1, M, R)
    box((.62, .02, .26), (-2.45, 1.9, 2.35), mat("#0f7a3a", .5, emit=.5), r); places.text(r, "ВЫХОД", (-2.45, 1.885, 2.35), .13, "#ffffff")
    fr = box((1.0, .62, .8), (2.45, 1.5, .4), mat("#eceef0", .35, coat=.3), r, .03); box((1.02, .64, .04), (2.45, 1.5, .82), mat("#7f868c", .3, coat=.5), r)
    for x, y, c in ((-.0, 0, "#6fb7d8"), (.2, .06, "#8cc46a"), (-.2, .05, "#e7c25a"), (.08, -.12, "#e58a9a"), (-.12, -.13, "#4f8fbf"), (.24, -.12, "#d8a05a")): box((.21, .012, .2), (-2.45 + x, 1.91, 1.7 + y), mat(c, .8), r, .02, (0, R.uniform(-.3, .3), 0))
    tb = empty(r, (0, 0, 0)); gr = mat("#2f6b35", .5, coat=.2, bump=.15, scale=30)   # стол на переднем плане
    for x in (-1.15, 1.15): box((1.3, .6, .035), (x * 1.35, .55, .62), gr, tb, .008); [box((.045, .045, .6), (x * 1.35 + a * .6, .55 + b * .26, .3), gr, tb) for a in (-1, 1) for b in (-1, 1)]
    for i in range(6): k = R.uniform(.36, .46); x = (-1.9, -1.55, -1.2, 1.25, 1.6, 1.95)[i]; o = obj(M[i], mat(None, .35, coat=.3, bump=.6, scale=14), tb, (x, .55 + R.uniform(-.08, .08), .635 + k * .93), (0, 0, R.uniform(-.6, .6))); o.scale = [k] * 3
    L = [light("AREA", (-.6, -2.3, 2.7), (0, .4, .9), 95, "#fff1dc", 1.6), light("AREA", (0, .3, 2.75), (0, 1.3, .9), 60, "#dfeaff", 1.8), light("AREA", (2.3, -.6, 2.4), (0, .2, 1), 40, "#dff0ff", .9), light("AREA", (-2.3, .9, 2.3), (0, .1, 1.1), 35, "#ffe0b8", .7)]
    return r, tb, [(o, o.data.energy) for o in L], M
