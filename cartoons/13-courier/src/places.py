"""Места: улица (x = 30), лифт (40), лестница (50), площадка у двери (60)."""
import random
from kit import *
import kitchen
def dot(m, parent=None, loc=None): return obj(kitchen.FLAKE[0].copy(), m, parent, loc)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def text(parent, s, loc, size, color, rot=(PI / 2, 0, 0)):
    c = bpy.data.curves.new("t", "FONT"); c.body = s; c.font = bpy.data.fonts.load(FONT, check_existing=True); c.size = size; c.align_x = "CENTER"; c.align_y = "CENTER"; c.space_line = .95; return link(bpy.data.objects.new("t", c), parent, loc, rot, mat(color, .8))
def halfpaint(p, line=1.25): return hexc("#4f9a86") if p.z < line else (hexc("#2f6a5c") if p.z < line + .035 else hexc("#efe4cc"))
def tiles(r, w, y0, y1, d=.3):   # плитка в шахматку
    for a, c in ((0, "#d8c4a2"), (1, "#a8664a")):
        bm = bmesh.new(); n = int(w / d) + 1
        for i in range(n):
            for j in range(int((y1 - y0) / d) + 1):
                if (i + j) % 2 == a: x, y = -w / 2 + i * d, y1 - j * d; g = .003; bm.faces.new([bm.verts.new(p) for p in ((x + g, y - d + g, 0), (x + d - g, y - d + g, 0), (x + d - g, y - g, 0), (x + g, y - g, 0))])
        obj(from_bm(bm, False), mat(c, .3, coat=.4, bump=.1, scale=60), r)
    box((w, y1 - y0, .02), (0, (y0 + y1) / 2, -.013), mat("#5a4a3e", .9), r, 0)
def street():
    r = empty(None, (30, 0, 0)); R = random.Random(5); snow = mat("#e8f0fb", .8, bump=.5, scale=9); box((26, 9, .1), (0, 3.6, -.05), snow, r, 0); box((26, 1.9, .1), (0, -.25, -.043), mat("#4a5568", .7, bump=.4, scale=14), r, 0); box((26, 3, .1), (0, -2.7, -.04), snow, r, 0)
    for i in range(16): obj(blob([(0, 0, 0, R.uniform(.5, .9), .28, R.uniform(.12, .24))], .04, 4), snow, r, (-8 + i * 1.05, .95 + R.uniform(-.05, .1), 0))
    cols = ("#c98a6a", "#8fa3b8", "#d8bd8c", "#9fb39a"); wins = [mat("#ffd98a", .5, emit=2.6), mat("#ffb45a", .5, emit=2.2), mat("#2a3a58", .2, coat=.5), mat("#2a3a58", .2, coat=.5)]; fr = mat("#e8e4da", .7)
    for b in range(6):
        x = -8.6 + b * 3.4; box((3.1, 1, 7), (x, 5.2, 3.5), mat(cols[b % 4], .9, bump=.3, scale=30), r, .02)
        for i in range(5):
            for j in range(6): X, Z = x - 1.2 + i * .6, .75 + j * .95; box((.4, .04, .56), (X, 4.69, Z), fr, r, 0); box((.33, .05, .48), (X, 4.68, Z), R.choice(wins), r, 0)
    fir = mat("#1f6a42", .9, bump=.8, scale=25)
    for i, x in enumerate((-6.2, -2.7, .9, 4.4, 7.6)):
        g = empty(r, (x, 2.5 + .3 * (i % 2), 0)); [lathe([(0, .3 + k * .45), (.55 - k * .14, .3 + k * .45), (0, 1.0 + k * .45)], fir, g, n=20) for k in range(3)]; lathe([(.05, 0), (.05, .4)], mat("#5a3a22", .9), g)
        for k in range(16): a = k * 2.4; h = k / 16; dot(mat(("#ff4a3a", "#ffd24a", "#4ab0ff", "#6aff8a")[k % 4], .5, emit=8), g, ((.5 - .42 * h) * math.cos(a), (.5 - .42 * h) * math.sin(a), .42 + h * 1.2)).scale = [.024] * 3
    lamps = []
    for x in (-4.6, -.6, 3.4):
        t = tube(4, .035, mat("#2a2f3a", .5), r); bend(t, [(x, 1.35, 0), (x, 1.35, 2.6), (x, 1.2, 2.95), (x, .7, 2.95)]); box((.34, .16, .06), (x, .62, 2.93), mat("#ffe2a8", .5, emit=10), r, .02); lamps.append((kitchen.light("AREA", (30 + x, .55, 2.85), (30 + x, .1, 0), 0, "#ffd08a", .4), 75))
    lamps += [(kitchen.light("AREA", (31, -5, 4.5), (30, 0, .8), 0, "#8fb0ff", 4), 420), (kitchen.light("AREA", (24, 3, 4), (30, 0, 1), 0, "#6f8fff", 3), 160)]
    s = [(dot(mat("#ffffff", .6, emit=1.2), r), R.uniform(-2, 2), R.uniform(-1.6, 2), R.uniform(0, 3), R.uniform(.5, .9), R.uniform(.006, .014)) for _ in range(110)]; return r, lamps, s
def shell(x0, back, floor=True, w=3.4, h=2.9, line=1.25):
    r = empty(None, (x0, 0, 0)); m = mat(None, .6, coat=.15); f = lambda p: halfpaint(p, line); kitchen.grid(w, h, 26, f, m, (0, back, h / 2), None, r)
    for s in (-1, 1): kitchen.grid(5, h, 20, f, m, (s * w / 2, 0, h / 2), (0, 0, -s * PI / 2), r)
    if floor: tiles(r, w, back - 4.8, back); box((w, 6, .05), (0, 0, h + .02), mat("#efe8da", .9), r, 0)
    return r
def lift():
    r = shell(40, 1.5); st = mat("#a9b4bd", .28, metal=.85); dk = mat("#59646e", .35, metal=.8); [box((.44, .04, 2.0), (.42 + s * .225, 1.47, 1.0), st, r, .008) for s in (-1, 1)]
    for s in (-1, 1): box((.09, .1, 2.12), (.42 + s * .5, 1.46, 1.06), dk, r, .01)
    box((1.09, .1, .12), (.42, 1.46, 2.1), dk, r, .01); box((.12, .03, .22), (1.18, 1.48, 1.15), st, r, .01); dot(mat("#ff3a2a", .5, emit=6), r, (1.18, 1.46, 1.15)).scale = (.03, .015, .03)
    q = empty(r, (.44, 1.43, 1.42)); q.rotation_euler = (0, .06, 0); box((.8, .008, .5), (0, 0, 0), mat("#e9dfc4", .9), q, .002); text(q, "ЛИФТ\nНЕ РАБОТАЕТ", (0, -.008, .08), .1, "#c01018"); text(q, "и не будет", (0, -.008, -.165), .085, "#26304a")
    for x in (-.36, .36): box((.09, .004, .035), (x, -.007, .235), mat("#d8c878", .4), q, 0, (0, .5 * x, 0))
    for i in range(3):   # почтовые ящики
        for j in range(3): box((.26, .1, .2), (-1.35 + i * .28, 1.44, 1.42 + j * .22), mat("#4a6fa5", .5, coat=.3), r, .01); box((.13, .01, .015), (-1.35 + i * .28, 1.385, 1.47 + j * .22), dk, r, 0)
    return r, [(kitchen.light("AREA", (40, .3, 2.8), (40, .3, 0), 0, "#fff0d0", .7), 48), (kitchen.light("AREA", (38.9, -2, 2.3), (40, .4, 1.1), 0, "#ffe6c0", 1.1), 62)]
STEP = (.24, .135)
def slope(y): return (1.9 - y) / STEP[0] * STEP[1]
def stairs():
    r = shell(50, 2.3, False, 2.3, 6.4, 0); con = mat("#b9b2a4", .8, bump=.3, scale=30); edge = mat("#8a4a34", .7); rail = mat("#7a4a2a", .5, coat=.3); iron = mat("#2f3a44", .5)
    for o in list(r.children): o.data.materials[0] = mat("#e8dcc0", .8)
    for i in range(20): y, z = 1.9 - i * STEP[0], i * STEP[1]; box((2.3, STEP[0] + .02, .3), (0, y - .12, z - .15), con, r, 0); box((2.3, .03, .02), (0, y, z + .002), edge, r, .004)
    for s in (-1, 1):
        o = box((.012, 5.6, 1.15), (s * 1.14, -.35, 1.75), mat("#4f9a86", .6, coat=.15), r, 0); o.rotation_euler = (-math.atan2(STEP[1], STEP[0]), 0, 0)
    t = tube(2, .03, rail, r); bend(t, [(-.92, 2.0, .75), (-.92, -2.6, .75 + 4.6 * STEP[1] / STEP[0])])
    for i in range(18): y = 1.8 - i * .25; bend(tube(2, .01, iron, r), [(-.92, y, slope(y) - .1), (-.92, y, slope(y) + .8)])
    box((.8, .03, .9), (0, 2.27, 2.3), mat("#2c4f86", .2, emit=1.0), r, 0); [box((.05 if a else .9, .05, 1.0 if a else .06), (x, 2.25, z), mat("#f0ead8", .6), r) for x, z, a in ((-.42, 2.3, 1), (.42, 2.3, 1), (0, 2.3, 1), (0, 1.83, 0), (0, 2.77, 0))]
    return r, [(kitchen.light("AREA", (50.3, -.9, 4.6), (50, .8, 1), 0, "#ffe9c4", .9), 120), (kitchen.light("AREA", (49.4, 1.9, 3.4), (50, .5, 1.2), 0, "#a9c8ff", .9), 45), (kitchen.light("AREA", (50, -3, 4), (50, 0, 1), 0, "#ffe2c0", .7), 15)]
def landing():
    r = shell(60, 1.2); wd = mat("#5a3420", .5, coat=.3); fr = mat("#c98d4e", .5, coat=.2); brass = mat("#e8b84a", .25, metal=1); X = .42; box((.92, .03, 2.02), (X, 1.19, 1.01), mat("#2a1a14", .9), r, 0)
    for s in (-1, 1): box((.09, .12, 2.1), (X + s * .5, 1.16, 1.05), fr, r)
    box((1.09, .12, .1), (X, 1.16, 2.1), fr, r); inside = empty(r); kitchen.grid(.92, 2.02, 40, lambda p: mix(hexc("#ffd9a0"), hexc("#f0a86a"), .5 + .5 * math.sin(p.x * 60)), mat(None, .8, emit=0), (X, 1.17, 1.01), None, inside)
    dr = empty(r, (X + .45, 1.13, 0)); box((.9, .06, 2.0), (-.45, 0, 1.0), wd, dr, .02)
    for i in range(3):
        for j in range(6): dot(brass, dr, (-.72 + i * .27, -.032, .3 + j * .29)).scale = [.012] * 3
    dot(brass, dr, (-.82, -.06, .95)).scale = [.032] * 3; text(dr, "36", (-.45, -.036, 1.72), .12, "#e8b84a"); box((.8, .42, .03), (X, .78, .015), mat("#7a4a2a", .95, bump=.7, scale=90), r, .01)
    box((.07, .025, .11), (-.2, 1.18, 1.18), mat("#f0ece0", .4), r, .008); dot(mat("#d02020", .4), r, (-.2, 1.16, 1.18)).scale = [.018] * 3
    return r, dr, [(kitchen.light("AREA", (60, -.1, 2.8), (60, .4, 0), 0, "#fff0d0", .8), 48), (kitchen.light("AREA", (58.9, -2.1, 2.2), (60, .4, 1.1), 0, "#ffe6c0", 1.1), 72)], kitchen.light("AREA", (60 + X, 1.0, 1.9), (60.1, -.2, .9), 0, "#ffb45a", .6)
