"""Декорации: кухня с плитой (x = 0), прихожая с дверью (x = 10), накрытый стол (x = 20)."""
import random
from kit import *
TOP = .78
def wallpaper(p, u): x, z = u / .16, p.z / .16; x += .5 * (round(z) % 2); d = math.hypot(x - round(x), z - round(z)); return mix(hexc("#e9d3a8"), hexc("#cf9a62"), .55 if d < .16 else (.18 if d < .24 else 0))
def grid(w, h, n, fn, m, loc, rot, parent=None):   # плоскость с раскраской, лежит в XZ
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=int(w * n), y_segments=int(h * n), size=.5, matrix=Matrix.Rotation(PI / 2, 4, "X") @ Matrix.Diagonal((w, h, 1, 1))); me = from_bm(bm, False); paint(me, lambda p: fn(Vector((p.x, 0, p.z + h / 2)))); return obj(me, m, parent, loc, rot)
def light(kind, loc, to, power, color, size=.5):
    d = bpy.data.lights.new("l", kind); d.energy = power; d.color = hexc(color)
    if kind == "AREA": d.size = size
    else: d.shadow_soft_size = size
    o = link(bpy.data.objects.new("l", d), None, loc); o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o
def window(root, x, y, z, w=.9, h=1.0):
    white = mat("#f4efe4", .5); box((w, .02, h), (x, y, z), mat("#2c4f86", .2, emit=1.1), root, 0); R = random.Random(2)
    for _ in range(34): obj(FLAKE[0], mat("#ffffff", .5, emit=2.5), root, (x + R.uniform(-.45, .45) * w, y - .015, z + R.uniform(-.45, .45) * h)).scale = [R.uniform(.004, .011)] * 3
    for s in (-1, 1): box((.06, .07, h + .12), (x + s * w / 2, y - .02, z), white, root); box((w + .12, .07, .06), (x, y - .02, z + s * h / 2), white, root); box((.26, .05, h + .35), (x + s * (w / 2 + .1), y - .09, z + .04), mat("#d8452f", .9, bump=.3), root, .02)
    box((.03, .05, h), (x, y - .02, z), white, root); box((w + .25, .2, .04), (x, y - .08, z - h / 2 - .05), white, root)
FLAKE = []
def common():
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1); FLAKE.append(from_bm(bm)); w = bpy.data.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (*hexc("#ffe2c0"), 1); w.node_tree.nodes["Background"].inputs[1].default_value = .22
def room(x0, w=4.6, back=2.6, h=2.9):
    r = empty(None, (x0, 0, 0)); wp = mat(None, .85); grid(w, h, 34, lambda p: wallpaper(p, p.x), wp, (0, back, h / 2), None, r)
    for s in (-1, 1): grid(5.6, h, 22, lambda p: wallpaper(p, p.x), wp, (s * w / 2, 0, h / 2), (0, 0, -s * PI / 2), r)
    for i in range(18): box((w, .3, .04), (0, -2.7 + i * .31, -.02), mat(("#a5673a", "#b57344", "#96592f")[i % 3], .45, coat=.2, bump=.15, scale=20), r, .008)
    box((w, 6, .05), (0, 0, h + .02), mat("#f1e6d2", .9), r, 0); box((w, .04, .14), (0, back - .02, .07), mat("#7b4a28", .5), r); return r
def kitchen():
    r = room(0); teal = mat("#2f8a86", .45, coat=.2); wood = mat("#c98d4e", .45, coat=.3, bump=.2, scale=25); stone = mat("#efe6d6", .3, coat=.4); brass = mat("#e8b84a", .25, metal=1); china = mat("#f3f1ec", .2, coat=.6); red = mat("#c9202c", .3, coat=.6)
    box((2.5, .72, TOP - .05), (0, -.03, (TOP - .05) / 2), teal, r); box((2.66, .86, .05), (0, -.03, TOP - .025), stone, r)
    for i in range(4): x = -.93 + i * .62; box((.55, .03, .5), (x, -.4, .36), teal, r, .02); box((.16, .025, .022), (x, -.43, .55), brass, r)
    box((1.02, .6, .012), (0, -.03, TOP + .004), mat("#0b0c11", .08, coat=1), r, .005); rings = [torus(q, .0035, mat("#ff7a1a", .4, emit=9), r, (0, 0, TOP + .011)) for q in (.07, .11, .15, .19, .23)]
    for x in (-.37, .37): torus(.1, .0015, mat("#8a8f9c", .4), r, (x, -.2, TOP + .011))
    box((.42, .28, .025), (.88, -.08, TOP + .013), wood, r)
    for i in range(5): lathe([(0, -.006), (.035, -.006), (.037, 0), (.035, .006), (0, .006)], mat("#d9240f", .2, coat=.8), r, (.76 + i * .042, -.1 + .02 * (i % 2), TOP + .045), rot=(0, 1.0, 0))
    lathe([(0, 0), (.07, 0), (.075, .13), (.06, .15), (.05, .16), (0, .16)], china, r, (-.92, .05, TOP)); torus(.072, .006, mat("#2f62a8", .3), r, (-.92, .05, TOP + .09))
    for i in range(4): t = tube(3, .009, wood, r); bend(t, [(-.92, .05, TOP + .1), (-.92 + (i - 1.5) * .03, .06, TOP + .25), (-.92 + (i - 1.5) * .06, .07, TOP + .36)])
    box((4.4, .6, .85), (0, 2.28, .425), teal, r); box((4.5, .66, .05), (0, 2.26, .875), wood, r); window(r, 0, 2.56, 1.75)
    for x in (-1.72, 1.72):
        box((1.1, .36, .8), (x, 2.4, 2.1), teal, r, .02)
        for s in (-1, 1): box((.5, .03, .7), (x + s * .27, 2.21, 2.1), teal, r, .02); box((.02, .03, .14), (x + s * .06, 2.18, 1.9), brass, r)
        box((1.05, .28, .03), (x, 2.44, 1.42), wood, r)
        for i in range(5): lathe([(0, 0), (.04, 0), (.055, .1), (.05, .12)], (china, red, mat("#e8a233", .3, coat=.6))[i % 3], r, (x - .4 + i * .2, 2.42, 1.435))
    lathe([(0, 0), (.1, 0), (.07, .05), (.09, .1), (.17, .2), (.18, .33), (.13, .43), (.09, .46), (.07, .52), (0, .54)], brass, r, (.95, 2.2, .9)); lathe([(0, 0), (.06, 0), (.1, .07), (.07, .13), (0, .15)], red, r, (.95, 2.2, 1.44)); torus(.05, .012, brass, r, (.95, 2.0, 1.05), (PI / 2, 0, 0))
    lathe([(0, 0), (.16, 0), (.17, .2), (.18, .21), (0, .24)], red, r, (-.95, 2.15, .9)); lathe([(0, 0), (.02, 0), (.025, .03), (0, .04)], brass, r, (-.95, 2.15, 1.14))
    for x in (-.75, .75): t = tube(2, .006, mat("#2a2320", .6), r); bend(t, [(x, .9, 2.95), (x, .9, 2.45)]); lathe([(.03, .16), (.06, .13), (.16, 0), (.15, 0), (.05, .12)], red, r, (x, .9, 2.3)); obj(FLAKE[0], mat("#ffd9a0", .5, emit=12), r, (x, .9, 2.34)).scale = [.045] * 3
    warm = [light("AREA", (-1.2, -2.2, 2.6), (0, .4, 1.1), 95, "#ffe0b8", 1.3), light("AREA", (.9, 1.7, 2.7), (0, .6, 1.2), 60, "#ffd0a0", 1.0), light("AREA", (0, .3, 2.8), (0, 2.2, .8), 35, "#ffdcb0", 1.6)]
    neon = [light("AREA", (-1.7, .2, 1.5), (0, .5, 1.1), 0, "#2f7dff", .9), light("AREA", (1.7, .5, 1.6), (0, .5, 1.1), 0, "#ff2f9a", .9), light("AREA", (0, 1.5, 2.6), (0, 2.6, 1.2), 0, "#b03cff", 1.6), light("POINT", (0, .1, 1.0), (0, 0, 0), 0, "#ff8a30", .15)]; return r, rings, warm, neon
def hallway():
    r = room(10, back=1.7); dark = mat("#3a2b3f", .8); wood = mat("#f0e3cb", .5, coat=.2); fr = mat("#8fc3cf", .3, coat=.6); box((.92, .05, 2.05), (0, 1.69, 1.02), dark, r, 0)
    for s in (-1, 1): box((.11, .12, 2.06), (s * .5, 1.66, 1.03), wood, r)
    box((1.11, .12, .11), (0, 1.66, 2.12), wood, r); box((.8, .06, 1.95), (.86, 1.35, .98), mat("#c98d4e", .5, coat=.2, bump=.2, scale=14), r, .02, (0, 0, -.9)); obj(FLAKE[0], mat("#e8b84a", .25, metal=1), r, (.62, 1.0, 1.0)).scale = [.035] * 3
    box((.85, .75, 1.95), (-1.35, 1.1, .98), fr, r, .07); box((.8, .03, .03), (-1.35, .72, 1.3), mat("#b8b2a2", .4), r, 0); box((.035, .05, .35), (-1.02, .7, 1.55), mat("#c8ccd2", .2, metal=1), r)
    for x, z, c in ((-1.5, 1.6, "#d9240f"), (-1.38, 1.72, "#2f62a8"), (-1.25, 1.55, "#e8a233"), (-1.55, 1.05, "#3f8a4a")): box((.08, .02, .08), (x, .72, z), mat(c, .4, coat=.4), r, .01)
    box((.46, .03, .6), (1.45, 1.67, 1.65), mat("#7b4a28", .5), r); box((.38, .03, .52), (1.45, 1.66, 1.65), mat("#fbf3e0", .7), r, 0)
    for i in range(3): obj(FLAKE[0], mat(("#d9240f", "#e8a233", "#3f8a4a")[i], .6), r, (1.36 + i * .09, 1.64, 1.6 + .08 * (i % 2))).scale = (.05, .008, .06)
    grid(1.5, 2.6, 60, lambda p: (hexc("#b3262c"), hexc("#f0dcb0"), hexc("#27406f"))[int(abs(p.x) * 9 + abs(p.z % .5 - .25) * 9) % 3], mat(None, .95, bump=.5, scale=200), (0, .15, .012), (-PI / 2, 0, 0), r)
    light("AREA", (8.8, -2.2, 2.6), (10, .3, .9), 100, "#ffe0b8", 1.3); light("AREA", (11.4, .4, 2.7), (10, .4, .9), 40, "#ffcf9a", .9); light("AREA", (9.2, 1.4, 2.7), (10.2, .3, 1), 45, "#bcd4ff", .6); return r
def table():
    r = room(20, back=1.9); window(r, 0, 1.86, 1.75); cloth = grid(2.6, 1.3, 70, lambda p: mix(hexc("#f7efe0"), hexc("#c9202c"), .5 * ((p.x % .16) < .08) + .5 * ((p.z % .16) < .08)), mat(None, .85, bump=.3, scale=200), (0, 0, .74), (-PI / 2, 0, 0), r); box((2.6, .02, .3), (0, -.65, .59), mat("#c9202c", .85), r, 0); box((2.5, 1.2, .05), (0, 0, .71), mat("#8a5530", .5), r)
    light("AREA", (18.9, -2.2, 2.5), (20, .2, 1), 100, "#ffe0b8", 1.2); light("AREA", (21.4, 1.2, 2.6), (20, .3, 1), 50, "#ffcf9a", .9); light("AREA", (20, 1.4, 2.7), (20, 1.9, 1.2), 25, "#ffdcb0", 1.2); return r
