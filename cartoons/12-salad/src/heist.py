"""Реквизит ночной вылазки: салат, холодильник изнутри, лазеры, папа в майке."""
import random
from kit import *
import food, people
from face import Face
DEJA = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def salad(parent, fill=1., seed=3):   # миска оливье; fill — сколько осталось
    R = random.Random(seed); g = empty(parent); glass = mat("#bfe3f5", .06, coat=1); lathe([(0, 0), (.09, 0), (.1, .012), (.17, .075), (.2, .15), (.208, .155), (.2, .16), (.188, .15), (.16, .08), (.09, .025), (0, .025)], glass, g)
    top = lerp(.07, .15, fill); rr = lerp(.13, .185, fill); lathe([(0, top + .06 * fill), (rr * .5, top + .045 * fill), (rr * .85, top + .012 * fill), (rr, top - .01), (rr * .7, .04), (0, .035)], mat("#f6eccb", .4, coat=.3, bump=.7, scale=60), g)
    cube = lambda s: (box((s, s, s), (0, 0, -9), mat("#f3e0a0", .5), None, s * .2)); cols = [("#f2dc92", .5), ("#ef7a1c", .45), ("#e88f86", .45), ("#7fae3c", .45), ("#fbf6e6", .4)]; base = cube(.026); pea = blob([(0, 0, 0, .0145, .0145, .0145)], .003, 2)
    for i in range(int(150 * lerp(.45, 1, fill))):
        r = rr * .94 * math.sqrt(R.random()); a = R.random() * 2 * PI; z = top + .058 * fill * (1 - (r / rr) ** 2) + .006; rot = [R.uniform(-1, 1) for _ in range(3)]
        if i % 3 == 0: obj(pea, mat("#5fb52a", .3, coat=.5), g, (r * math.cos(a), r * math.sin(a), z))
        else: c, q = cols[i % 5]; me = base.data.copy(); obj(me, mat(c, q, coat=.2), g, (r * math.cos(a), r * math.sin(a), z), rot)
    bpy.data.objects.remove(base)
    if fill > .9:
        for i in range(5): obj(blob([(0, 0, .05, .012, .003, .05, 0, 14, 0)], .003, 2) if i == 0 else g.children[-1].data, mat("#2f9a34", .5), g, (0, 0, top + .05), (0, 0, i * 1.26))
    return g
def card(parent, loc, text, w=.3, h=.11, rot=(0, 0, 0)):
    q = empty(parent, loc); q.rotation_euler = rot; box((w, .006, h), (0, 0, 0), mat("#a8946a", .9), q, .002); c = bpy.data.curves.new("t", "FONT"); c.body = text; c.font = bpy.data.fonts.load(DEJA); c.size = .041; c.align_x = "CENTER"; c.align_y = "CENTER"; link(bpy.data.objects.new("t", c), q, (0, -.005, 0), (PI / 2, 0, 0), mat("#7a0008", .9)); return q
class Fridge:
    """Холодильник, если смотреть изнутри: стенки, полки, дверь."""
    def __init__(s):
        g = s.g = empty(None, (10, 0, 0)); wh = mat("#e9f1f5", .35, coat=.4); M = food.meshes()
        for x in (-1, 1): box((.07, 1.25, 1.7), (x * .55, -.98, 1.15), wh, g, .02)
        box((1.17, 1.25, .07), (0, -.98, 1.98), wh, g, .02); box((1.17, 1.25, .07), (0, -.98, .33), wh, g, .02); shelf = mat("#a9d3e6", .08, coat=1); box((1.03, .62, .018), (0, -.68, .84), shelf, g, .004); box((1.03, .5, .018), (0, -.64, 1.68), shelf, g, .004)
        s.bowl = empty(g, (0, -.68, .85)); salad(s.bowl); s.card = card(s.bowl, (0, -.225, .07), "НА НОВЫЙ ГОД!", .34, .085, (-.22, 0, 0)); gold = mat("#e8b84a", .25, metal=1); green = mat("#1f5a34", .1, coat=1); red = mat("#c9202c", .35, coat=.4)
        lathe([(0, 0), (.055, 0), (.055, .2), (.022, .32), (.022, .4), (0, .4)], green, g, (-.4, -.55, .85)); lathe([(.0565, .06), (.0565, .16)], mat("#f4e7c0", .6), g, (-.4, -.55, .85)); lathe([(0, .41), (.027, .41), (.03, .29), (.024, .27)], gold, g, (-.4, -.55, .85))
        for x, y, c in ((.4, -.5, "#8fb24a"), (.42, -.72, "#b8322a")): lathe([(0, 0), (.062, 0), (.062, .15), (.05, .17), (0, .17)], mat(c, .1, coat=1), g, (x, y, .85)); lathe([(0, .205), (.054, .205), (.054, .17)], red, g, (x, y, .85))
        for i, (x, y, z) in enumerate(((-.3, 0, 0), (-.21, .03, 0), (-.12, 0, 0), (-.255, .01, .075), (-.165, .02, .075))): obj(blob([(0, 0, 0, .046, .046, .04)], .006, 2), mat("#f58a12", .4, bump=.3, scale=200), g, (x, -.6 + y, 1.73 + z))
        for i in range(3): box((.26 - i * .03, .14, .045), (.26, -.6, 1.715 + i * .047), mat(("#e8b84a", "#d9584a", "#3f7fb5")[i], .4, coat=.4), g, .01)
        s.lamp = obj(blob([(0, 0, 0, .09, .03, .025)], .008, 2), mat("#ffe9b0", .5, emit=9), g, (0, -.6, 1.93)); s.door = empty(g, (.58, -.33, 0)); mint = mat("#8fc3cf", .3, coat=.6); box((1.16, .09, 1.75), (-.58, .05, 1.15), mint, s.door, .03)
class Lasers:
    L = [((-.75, -1.3, 1.0), (-.75, 1.6, 1.0)), ((.62, -1.3, .2), (.62, 1.6, .2)), ((-2.2, 1.0, .5), (2.2, 1.35, 1.9)), ((-2.2, 1.2, 1.75), (2.2, 1.0, .55)), ((-2.2, 1.45, 1.1), (2.2, 1.45, 1.25)), ((-1.7, .9, 0), (-.7, 1.4, 2.8)), ((1.5, 1.0, 0), (.9, 1.5, 2.8)), ((-1.6, -.75, 0), (-2.2, .3, 1.9)), ((1.3, -.8, 0), (2.2, .4, 1.7))]
    def __init__(s): s.g = empty(None, (10, 0, 0)); s.o = [(tube(2, .0075, mat("#ff1626", .5, emit=9), s.g), tube(2, .0026, mat("#ffd8d0", .5, emit=5), s.g)) for _ in s.L]
    def pose(s, t):
        for i, ((a, b), (p, q)) in enumerate(zip(s.L, s.o)): d = Vector((0, 0, .05 * math.sin(t * 1.7 + i))) if i > 1 else Vector(); pts = [Vector(a) + d, Vector(b) - d]; k = .85 + .15 * math.sin(t * 25 + i); bend(p, pts, [k, k]); bend(q, pts)
def spoon(parent): g = empty(parent); m = mat("#dfe5ea", .18, metal=1); t = tube(3, .0055, m, g); bend(t, [(0, 0, 0), (.09, 0, .004), (.19, 0, 0)]); obj(blob([(.215, 0, 0, .032, .021, .006)], .003, 3), m, g); obj(blob([(.215, 0, .014, .026, .019, .014), (.225, .006, .024, .01, .01, .01)], .003, 2), mat("#f2e2a4", .4), g); g.scale = [1.3] * 3; return g
def dad():
    skin = "#e6a883"; sk = hexc(skin); blush = hexc("#d2583f"); stub = hexc("#9a7466"); white = hexc("#f3efe6"); pants = hexc("#2c4a86")
    def bfn(p):
        if p.z < .52: return pants
        top = .84 + .1 * clamp((abs(p.x) - .07) / .06) if p.y < 0 else .92
        return white if (p.z < .8 or (abs(p.x) < .15 and p.z < top) or (.085 < abs(p.x) < .15 and p.z < .97)) and not (p.y < 0 and abs(p.x) < .085 and p.z > .8 + p.x * p.x * 6) else sk
    def hfn(p):
        c = mix(sk, blush, .5 * math.exp(-((abs(p.x) - .14) ** 2 + (p.z - .2) ** 2) / .0025)); c = mix(c, blush, .55 * math.exp(-(p.x ** 2 + (p.z - .245) ** 2) / .0014) * (p.y < -.26)); return mix(c, stub, .55 * clamp((.2 - p.z) / .05) * (p.y < .02))
    g = people.Person([(0, 0, .45, .27, .24, .16), (0, -.09, .62, .28, .28, .2), (0, 0, .84, .24, .17, .15), (0, 0, .98, .08, .08, .1), (-.2, 0, .88, .085, .085, .085), (.2, 0, .88, .085, .085, .085)], bfn,
        [(0, 0, .36, .25, .24, .25), (0, -.03, .19, .23, .2, .16), (-.13, -.12, .18, .09, .085, .08), (.13, -.12, .18, .09, .085, .08), (0, -.265, .25, .058, .062, .048), (0, -.15, .06, .09, .07, .05), (-.26, .02, .28, .03, .055, .075), (.26, .02, .28, .03, .055, .075)], hfn, skin, skin, (.22, .89), .27, .3, .047)
    H = g.head; dark = mat("#3a241a", .6, bump=.8, scale=40); obj(blob([(s * .225, .06, .34, .05, .14, .08) for s in (-1, 1)] + [(0, .17, .32, .2, .1, .12)] + [(-.05 + i * .035, -.02, .605 + .004 * (i % 2), .012, .12, .012) for i in range(4)], .008, 5), dark, H)
    g.face = Face(H, g.hme, g.skin, "#6b4a2a", mat("#3a241a", .8), ez=.345, er=.072, bz=.12, bw=1.25, mz=.125, mw=.07, lip="#a34a40"); y = g.face.S(0, .19).y
    obj(blob([(s * .045, y - .018, .188, .055, .03, .026, 0, s * 14, 0) for s in (-1, 1)] + [(s * .095, y + .012, .165, .035, .022, .02, 0, s * 40, 0) for s in (-1, 1)], .006, 4), dark, H)
    for x, z, r in ((-.06, .175, .016), (.02, .168, .013), (.085, .15, .014), (.03, .09, .012)): q = g.face.S(x, z).y; obj(blob([(0, 0, 0, r, r * .6, r)], .003, 2), mat("#fbf4dc", .3, coat=.5), H, (x, q - (.04 if z > .14 else .005), z))
    obj(blob([(0, 0, 0, .0145, .0145, .0145)], .003, 2), mat("#5fb52a", .3, coat=.5), H, (-.03, y - .052, .195)); blue = mat("#2c4a86", .9, bump=.4, scale=150); g.legs = [tube(5, .085, blue, g.root) for _ in (0, 1)]; me = blob([(0, -.05, .045, .062, .11, .045), (0, .02, .06, .058, .06, .055)], .009, 6)
    for i, s in enumerate((-1, 1)): bend(g.legs[i], [(s * .1, -.05, .42), (s * .24, -.2, .44), (s * .33, -.36, .42), (s * .2, -.48, .38), (s * .02, -.52, .37)], [1.1, 1.05, 1, .9, .8]); obj(me, mat("#8a3a2a", .8, bump=.4), g.root, (-s * .1, -.56 - .04 * i, .36), (.3, 0, -s * 1.1))
    return g
