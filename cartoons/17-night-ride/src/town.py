"""Новогодняя улица вдоль оси Y: едем в сторону -Y, к большой ёлке на площади."""
import random
from kit import *
import surf
from surf import glow
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"; R = random.Random(11); END_Y = -58.
def inst(o, parent, loc, rot=None, k=None):   # копия с общей сеткой
    q = link(bpy.data.objects.new("i", o.data), parent, loc, rot)
    if k: q.scale = k
    return q
def bulbs(pts, r, m, parent=None):
    bm = bmesh.new(); [bmesh.ops.create_icosphere(bm, subdivisions=1, radius=r, matrix=Matrix.Translation(p)) for p in pts]; return obj(from_bm(bm), m, parent)
def light(kind, loc, col, e, size=.1, rot=None, parent=None):
    l = bpy.data.lights.new("l", kind); l.color = hexc(col); l.energy = e
    if kind == "AREA": l.shape = "RECTANGLE"; l.size, l.size_y = size
    else: l.shadow_soft_size = size
    return link(bpy.data.objects.new("l", l), parent, loc, rot)
def text(parent, s, loc, size, m): c = bpy.data.curves.new("t", "FONT"); c.body = s; c.font = bpy.data.fonts.load(FONT, check_existing=True); c.size = size; c.align_x = "CENTER"; c.align_y = "CENTER"; c.extrude = .012; return link(bpy.data.objects.new("t", c), parent, loc, (PI / 2, 0, 0), m)
class Town:
    def __init__(s):
        s.snow = surf.snow(); s.dark = mat("#2a2623", .6); s.iron = mat("#14171c", .35, metal=.6); s.trim = mat("#d9cfbd", .8, bump=.3, scale=30); s.gold = glow("#ffb347", 9); s.mixb = [glow(c, 6.5) for c in ("#ffb040", "#ff2a18", "#2cff90", "#ffb040", "#3a8cff")]; s.show_m = [glow("#ffc266", 3.6, .45, 1.6), glow("#ffb04c", 3.2, .5, 2.), glow("#ffd084", 3.4, .4, 1.4)]; s.win = [glow("#ffbe62", 2.4, .5), glow("#ffa646", 1.9, .5), glow("#ffd596", 2.2, .4), mat("#0d1628", .08, coat=.6), mat("#0d1628", .08, coat=.6)]
        s.walls = [surf.brick("#8a3f2c", "#6d2f24"), surf.plaster("#b98a4e"), surf.plaster("#5f7f92"), surf.brick("#7d5a44", "#93694c"), surf.plaster("#a85f4c"), surf.plaster("#7f9478")]; s.proto(); s.ground(); names = "ПЕКАРНЯ КНИГИ ЧАЙ ПОДАРКИ ЦВЕТЫ ЛОМБАРД АПТЕКА ИГРУШКИ КОФЕ СЫРЫ НОТЫ СЛАДОСТИ ЧАСЫ ВАРЕЖКИ ЁЛКИ ШАРЫ ПИРОГИ СУВЕНИРЫ".split()
        for side in (-1, 1):
            y = 34.; i = 0
            while y > END_Y + 8: w = (5.2, 6.4, 4.8)[(i + (side > 0)) % 3]; s.house(side, y - w / 2, w, 3 + (i * 7 + side) % 3, s.walls[(i * 2 + (side > 0) * 3) % 6], names[(i + (side > 0) * 9) % len(names)]); y -= w + .02; i += 1
        [s.lamp(side, 4.5 - i * 6) for i in range(-4, 10) for side in (-1, 1)]; [s.string(1.5 - i * 6, i) for i in range(-5, 9)]; s.cars(); s.square(); light("SUN", (0, 0, 20), "#5f86ff", .55, .3, (.5, .35, 0))
    def proto(s):
        P = s.P = {}; away = (0, 40, -40); fr = lambda z, w, h, t=.07: [((w + t, .1, t), (0, 0, z + h / 2)), ((w + t, .1, t), (0, 0, z - h / 2)), ((t, .1, h), (-w / 2, 0, z)), ((t, .1, h), (w / 2, 0, z)), ((.035, .07, h), (0, 0, z)), ((w, .07, .035), (0, 0, z + h * .18))]
        def joined(parts, m, r=.0):
            bm = bmesh.new(); [bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation(l) @ Matrix.Diagonal((*z, 1))) for z, l in parts]; return obj(from_bm(bm, False), m, None, away)
        P["frame"] = joined(fr(0, .86, 1.4), s.trim); P["head"] = joined([((1.16, .16, .1), (0, -.03, .82)), ((1.02, .12, .08), (0, 0, .74)), ((1.16, .2, .07), (0, -.05, -.78))], s.trim); P["cap"] = obj(blob([(x * .2, 0, 0, .19, .1, .055) for x in range(-2, 3)], .018, 4), s.snow, None, away)
        P["pane"] = [joined([((.86, .02, 1.4), (0, 0, 0))], m) for m in s.win]; cur = mat("#a8552a", .9, emit=.5); P["cur"] = joined([((.2, .02, 1.36), (-.32, 0, 0)), ((.2, .02, 1.36), (.32, 0, 0)), ((.84, .02, .16), (0, 0, .6))], cur); P["shelf"] = joined([((2.2, .1, .03), (0, 0, z)) for z in (-.25, .3)] + [((.03, .06, 1.6), (x, 0, 0)) for x in (-.55, .55)], mat("#4a240f", .7))
        g = [mat(c, .5, emit=.35) for c in ("#c0392b", "#2f7f5a", "#e6d2a8", "#2d5f9a", "#8a3f7a", "#d9822b")]; P["good"] = [lathe([(0, 0), (.09, 0), (.11, .1), (.05, .2), (.06, .26), (0, .27)], g[0], None, away, 16), joined([((.2, .1, .26), (0, 0, .13))], g[1]), joined([((.3, .1, .16), (0, 0, .08))], g[2]), lathe([(0, 0), (.12, .06), (.13, .14), (0, .26)], g[3], None, away, 16), joined([((.1, .1, .34), (0, 0, .17))], g[4]), lathe([(0, 0), (.14, 0), (.03, .3), (0, .3)], g[5], None, away, 16)]
        P["ice"] = bulbs([(-1.2 + i * .15, 0, -.05 - .07 * abs(math.sin(i * 1.9))) for i in range(17)], .022, s.gold); P["ice"].location = away; P["fir"] = s.fir(1.5, 60, None); P["fir"].location = away; P["cone"] = lathe([(.12, 1.), (.85, .05)], surf.ray("#ffc476", .5), None, away, 40)
        P["wheel"] = lathe([(0, -.09), (.3, -.09), (.33, -.05), (.33, .05), (.3, .09), (0, .09)], mat("#0c0d10", .7), None, away, 28); P["car"] = s.shell([((1.46, 3.5, .52), (0, 0, .58)), ((1.4, 1.2, .16), (0, -1.05, .86)), ((1.26, 1.75, .56), (0, .2, 1.06))], .03, 9); P["cars"] = obj(s.shell([((1.12, 1.5, .13), (0, .2, 1.35)), ((1.12, .78, .1), (0, -1.15, .945)), ((1.14, .4, .1), (0, 1.42, .85))], .03, 8), s.snow, None, away)
    def shell(s, parts, voxel, soft):   # сглаженные ящики
        bm = bmesh.new(); [bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation(l) @ Matrix.Diagonal((*z, 1))) for z, l in parts]; return baked(from_bm(bm), [("REMESH", dict(mode="VOXEL", voxel_size=voxel)), ("SMOOTH", dict(factor=.5, iterations=soft))])
    def fir(s, h, n, parent, rb=.028, power=None):   # ёлка из ярусов с хвоей и лампочками
        bm = bmesh.new(); q = random.Random(int(h * 10)); K = 7
        for k in range(K):
            z = h * (.12 + .8 * k / K); r = h * .34 * (1 - k / K) + .02
            for i in range(26): a = i / 26 * 2 * PI + k * .4; L = r * q.uniform(.82, 1.1); t = h * .03; c, d = math.cos(a), math.sin(a); v = [bm.verts.new(p) for p in ((0, 0, z + h * .16), (L * c - t * d, L * d + t * c, z - h * .02), (L * 1.12 * c, L * 1.12 * d, z - h * .055), (L * c + t * d, L * d - t * c, z - h * .02))]; bm.faces.new(v[:3]); bm.faces.new((v[0], v[2], v[3]))
        o = obj(from_bm(bm, False), mat("#1d5a34", .75, bump=.8, scale=60), parent); B = [[] for _ in s.mixb]
        for i in range(n): u = (i + .5) / n; a = i * 2.39996 * 1.0; r = h * .355 * (1 - u) ** .92 + .02; B[i % 5].append((r * math.cos(a), r * math.sin(a), h * (.1 + .86 * u)))
        for p, m in zip(B, s.mixb): bulbs(p, rb, m, o)
        return o
    def tree(s, parent, loc, k=1.): q = inst(s.P["fir"], parent, loc, (0, 0, R.uniform(0, 6)), [k] * 3); [inst(c, q, (0, 0, 0)) for c in s.P["fir"].children]; return q
    def house(s, side, y, w, fl, wall, name):
        P = s.P; g = empty(None, (side * 5.5, y, 0)); g.rotation_euler = (0, 0, -side * PI / 2); H = 3.1 + fl * 2.35; box((w, 5, H - 2.9), (0, 2.5, 2.9 + (H - 2.9) / 2), wall, g, 0); stone = mat("#6d6258", .85, bump=.6, scale=8); box((w, .24, .34), (0, -.02, 3.0), s.trim, g, .03); box((w, .42, .2), (0, -.1, H - .05), s.trim, g, .03); [box((.14, .2, .16), (-w / 2 + .3 + i * .5, -.06, H - .24), s.trim, g, .02) for i in range(int(w / .5))]
        rf = box((w, 3.2, .12), (0, 1.15, H + .9), mat("#2a2f3a", .8), g, 0, (.62, 0, 0)); rf = box((w - .05, 3.1, .16), (0, 1.1, H + 1.02), s.snow, g, .05, (.62, 0, 0)); box((.5, .5, 1.5), (w * .25, 1.7, H + 1.6), wall, g, .02); box((.6, .6, .14), (w * .25, 1.7, H + 2.4), s.snow, g, .05); [inst(P["cap"], g, (-w / 2 + .5 + i * .85, -.14, H + .08), None, (1.05, 1.6, 1.3)) for i in range(int(w / .85) + 1)]
        n = int(w / 1.5)
        for i in range(n):
            for j in range(fl): x = (i - (n - 1) / 2) * (w / n); z = 4.3 + j * 2.35; k = R.choice((0, 0, 1, 1, 2, 3, 4)); inst(P["pane"][k], g, (x, .0, z)); inst(P["frame"], g, (x, -.03, z)); inst(P["head"], g, (x, -.03, z)); inst(P["cap"], g, (x, -.1, z - .72)); (inst(P["cur"], g, (x, -.015, z)) if k < 3 and R.random() < .7 else None)
        box((w, .3, .42), (0, 0, .2), stone, g, .02); [box((.32, .34, 2.9), (x, 0, 1.45), stone, g, .03) for x in (-w / 2 + .16, w / 2 - .16)]; box((w, .3, .5), (0, 0, 2.72), mat("#1f3a34" if len(name) % 2 else "#4a1c1c", .5, coat=.3), g, .02); text(g, name, (0, -.17, 2.72), .36, glow("#ffce7a", 7)); door = .95; W = w - .7 - door; m = s.show_m[len(name) % 3]
        dx = w / 2 - .35 - door / 2; box((W, .04, 2.05), (-door / 2, .38, 1.45), m, g, 0); sc = W / 2.25; inst(P["shelf"], g, (-door / 2, .3, 1.35), None, (sc, 1, 1)); [inst(R.choice(P["good"]), g, (-door / 2 + (i - 5.5) * W / 12.5, .26, z), None, [R.uniform(.85, 1.25)] * 3) for z in (.42, 1.115, 1.665) for i in range(12) if R.random() < .85]; [box((.06, .08, 2.05), (-door / 2 + k * W / 2, -.05, 1.45), s.dark, g, 0) for k in (-1, 0, 1)]; box((W, .14, .08), (-door / 2, -.06, .44), s.dark, g, .01)
        box((door - .1, .08, 2.2), (dx, .1, 1.3), mat("#7a2a1c" if fl % 2 else "#1c4a42", .4, coat=.6), g, .02); box((door - .4, .04, 1.1), (dx, .05, 1.65), m, g, 0); torus(.17, .05, mat("#1d5a34", .8, bump=1, scale=60), g, (dx, .0, 1.72), (PI / 2, 0, 0))
        aw = (mat("#b32a24", .8), mat("#efe2c8", .8)) if len(name) % 3 else (mat("#1f6a4a", .8), mat("#efe2c8", .8)); k = int(W / .3); [box((W / k, .9, .03), (-door / 2 + (i - (k - 1) / 2) * W / k, -.42, 2.3), aw[i % 2], g, 0, (.45, 0, 0)) for i in range(k)]; inst(P["cap"], g, (-door / 2, -.3, 2.44), (.45, 0, 0), (W / 1.0, 3.2, .9)); inst(P["ice"], g, (-door / 2, -.84, 2.12), None, (W / 2.4, 1, 1)); light("AREA", (-door / 2, -.35, 1.5), "#ffa848", 17 * W, (W, 1.6), (-PI / 2, 0, 0), g)
        if R.random() < .6: s.tree(g, (dx - .75, -.75, 0), .9)
    def lamp(s, side, y):
        g = empty(None, (side * 3.75, y, .1)); lathe([(.13, 0), (.13, .12), (.07, .3), (.045, .5), (.035, 3.0), (.06, 3.05), (0, 3.06)], s.iron, g, n=20); t = tube(4, .025, s.iron, g); bend(t, [(0, 0, 3.0), (-side * .05, 0, 3.4), (-side * .45, 0, 3.5), (-side * .55, 0, 3.25)]); X = -side * .55; lathe([(0, 3.28), (.17, 3.18), (.19, 3.14)], s.iron, g, (X, 0, 0), 6); lathe([(0, 2.8), (.09, 2.81), (.15, 3.14), (0, 3.15)], glow("#ffc060", 9), g, (X, 0, 0), 6); inst(s.P["cap"], g, (X, 0, 3.27), None, (.4, 1.5, 1)); inst(s.P["cone"], g, (X, 0, -.1), None, (1.5, 1.5, 2.95)); light("POINT", (X, 0, 2.68), "#ffa94e", 52, .12, None, g)
        torus(.2, .055, mat("#1d5a34", .8, bump=1, scale=60), g, (0, -.05, 2.35), (PI / 2, 0, 0)); bulbs([(.2 * math.cos(a), -.11, 2.35 + .2 * math.sin(a)) for a in [i * PI / 4 for i in range(8)]], .02, s.gold, g)
    def string(s, y, i):   # гирлянда через улицу
        P = [Vector((x, y, 4.75 - 1.05 * (1 - (x / 5.4) ** 2))) for x in [-5.4 + k * .4 for k in range(28)]]; t = tube(28, .009, s.iron); bend(t, P); bulbs([p - Vector((0, 0, .06)) for p in P], .042, s.gold)
        if i % 2: s.star((0, y, 3.75), .36, glow("#ffae38", 4.5)); t = tube(2, .006, s.iron); bend(t, [(0, y, 3.7), (0, y, 4.1)])
    def star(s, loc, r, m): bm = bmesh.new(); v = [bm.verts.new(((r if k % 2 == 0 else r * .42) * math.sin(k * PI / 5), 0, (r if k % 2 == 0 else r * .42) * math.cos(k * PI / 5))) for k in range(10)]; c = [bm.verts.new((0, e * r, 0)) for e in (-.25, .25)]; [bm.faces.new((v[k], v[(k + 1) % 10], q)) for k in range(10) for q in c]; obj(from_bm(bm, False), m, None, loc)
    def ground(s):
        box((6.8, 130, .1), (0, -18, -.05), surf.road(), None, 0); q = random.Random(3)
        for sd in (-1, 1): box((2.4, 100, .2), (sd * 4.55, -12, 0), s.snow, None, .02); box((.16, 100, .22), (sd * 3.36, -12, 0), mat("#8f959f", .8, bump=.5, scale=20), None, .02); m = [obj(blob([(0, 0, 0, .42, .8, .2), (q.uniform(-.1, .1), .5, 0, .3, .5, .16)], .04, 4), s.snow, None, (0, 0, -9)) for _ in range(3)]; [inst(q.choice(m), None, (sd * q.uniform(3.35, 3.75), 28 - i * 1.55, .04), (0, 0, q.uniform(-.2, .2)), [q.uniform(.7, 1.15)] * 3) for i in range(52)]
    def cars(s):
        for i, (x, y, c) in enumerate(((-2.6, 14, "#3a7a5a"), (2.6, 9, "#c9c2b4"), (2.55, -3.5, "#2f5f8a"), (-2.6, -9, "#d0a03a"), (2.6, -15, "#3a7a5a"), (-2.55, -21.5, "#8a2f34"), (2.55, -27.5, "#c9c2b4"), (-2.6, -34, "#2f5f8a"))):
            g = empty(None, (x, y, 0)); me = s.P["car"].copy(); m = mat(c, .22, metal=.2, coat=1.); gl = mat("#0b1018", .05, coat=1.); me.materials.append(m); me.materials.append(gl); link(bpy.data.objects.new("car", me), g)
            for p in me.polygons: z = p.center; p.material_index = int(.96 < z.z < 1.22 and p.normal.z < .75 and not (abs(z.x) > .5 and abs(z.y - .2) < .05))
            inst(s.P["cars"], g, (0, 0, 0)); [inst(s.P["wheel"], g, (a * .62, b, .33), (0, PI / 2, 0)) for a in (-1, 1) for b in (-1.05, 1.05)]
            for a in (-1, 1): obj(blob([(0, 0, 0, .1, .05, .07)], .01, 2), mat("#ff2414", .4, emit=3), g, (a * .5, 1.7, .62)); obj(blob([(0, 0, 0, .11, .05, .11)], .01, 2), mat("#fff0cc", .3, emit=1.5), g, (a * .48, -1.72, .62))
            box((1.3, .1, .1), (0, 1.76, .4), mat("#cfd6dc", .15, metal=1.), g, .03)
    def square(s):
        big = s.fir(13, 620, None, .085); big.location = (0, END_Y, 0); lathe([(0, 0), (.4, 0), (.3, 1.8), (0, 1.8)], mat("#3a2416", .9), None, (0, END_Y, 0)); s.star((0, END_Y, 13.4), 1.3, glow("#ffae38", 6)); light("POINT", (0, END_Y + 5, 4), "#ffb050", 900, 2.); [s.house(sd, END_Y - 4 - i * 6, 6, 4, s.walls[i + 1], "") if 0 else None for sd in (-1, 1) for i in range(2)]
        for i in range(5): g = box((6, 4, 11 + i % 2 * 2), (-12 + i * 6.1, END_Y - 13, 5), s.walls[i], None, 0); [inst(s.P["pane"][R.choice((0, 1, 2, 3))], None, (-14 + i * 6.1 + a * 1.3, END_Y - 10.95, 2.5 + b * 2.4)) for a in range(4) for b in range(4)]
