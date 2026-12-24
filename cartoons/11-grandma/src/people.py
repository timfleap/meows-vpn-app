"""Герои: бабушка в платке и рыжий внук. Лицом к -Y, ноги в z = 0."""
from kit import *
from face import Face
def hand(grip):
    if grip: P = [(.05, 0, 0, .045, .042, .028)] + [(.092, -.033 + i * .022, -.02, .017, .0125, .026) for i in range(4)] + [(.07, -.02 + i * .02, -.045, .02, .0115, .013) for i in range(4)] + [(.055, .035, -.028, .032, .014, .014, 0, 20, -20)]
    else: P = [(.05, 0, 0, .046, .043, .02)] + [(.112 - abs(i - 1.4) * .008, -.036 + i * .024, 0, .036, .0125, .0125, 0, 8, (i - 1.5) * 8) for i in range(4)] + [(.055, .052, -.006, .032, .0135, .0135, 0, 0, 48)]
    return blob(P, .005, 5)
def ik(a, c, l1, l2, pole):
    d = c - a; L = min(d.length, (l1 + l2) * .995); n = d.normalized(); x = (l1 * l1 - l2 * l2 + L * L) / (2 * L); h = math.sqrt(max(0, l1 * l1 - x * x)); p = pole - n * pole.dot(n); return a + n * x + p.normalized() * h, a + n * L
class Person:
    def __init__(s, body, bfn, head, hfn, skin, sleeve, sh, arm=.27, sleeve_k=.6, r=.043):
        s.root = empty(); s.trunk = empty(s.root); s.skin = mat(skin, .5, sss=.12, coat=.05); s.painted = mat(None, .5, sss=.12, coat=.05); s.arm, s.k, s.sh = arm, sleeve_k, sh
        me = blob(body, .007, 26); paint(me, bfn); obj(me, mat(None, .85, bump=.35, scale=140), s.trunk)
        s.head = empty(s.trunk, (0, 0, 1.0)); s.hme = blob(head, .008, 9); paint(s.hme, hfn); obj(s.hme, s.painted, s.head)
        s.limb = [tube(5, r * .82, s.skin, s.root) for _ in (0, 1)]; s.slv = [tube(5, r * 1.3, mat(sleeve, .85, bump=.35, scale=140), s.root) for _ in (0, 1)]; G, O = hand(True), hand(False); s.hands = []
        for i in (0, 1):
            h = empty(s.root); h.rotation_mode = "QUATERNION"; a = obj(G, s.skin, h); b = obj(O, s.skin, h)
            if i == 0: a.scale = b.scale = (1, -1, 1)
            s.hands.append((h, a, b))
    def reach(s, i, to, aim, up=(0, 0, 1), grip=True, pole=None):
        """i: 0 — слева в кадре, 1 — справа. to — кисть, aim — куда смотрят пальцы (координаты героя)."""
        sg = -1 if i == 0 else 1; T = s.trunk.matrix_basis; a = T @ Vector((sg * s.sh[0], 0, s.sh[1])); e, w = ik(a, Vector(to), s.arm, s.arm, Vector(pole or (sg * .9, .35, -.8)))
        bend(s.limb[i], [a, a.lerp(e, .6), e, e.lerp(w, .5), w], [1.1, 1.05, 1, .9, .78]); f = s.k; pts = [a.lerp(e, -.12), a.lerp(e, .5), e, e.lerp(w, .35 * f), e.lerp(w, .8 * f)]; bend(s.slv[i], pts, [1.12, 1.15, 1.05, 1, 1.02])
        h, g, o = s.hands[i]; h.location = w; x = Vector(aim).normalized(); z = Vector(up); z = (z - x * z.dot(x)).normalized(); y = z.cross(x); h.rotation_quaternion = Matrix((x, y, z)).transposed().to_quaternion(); g.hide_render = not grip; o.hide_render = grip
def dots(p, c, d, step=.085, r=.021, axes=(0, 2)):
    u, v = p[axes[0]] / step, p[axes[1]] / step; v0 = round(v); u += .5 * (v0 % 2); return d if math.hypot((u - round(u)) * step, (v - v0) * step) < r else c
def scarf(p, c, d):   # горошек кольцами вокруг макушки
    q = Vector((p.x, p.y - .02, p.z - .35)).normalized(); th = math.acos(clamp(q.y, -1, 1)); st = .3; i = round(th / st); n = max(1, round(2 * PI * math.sin(i * st) / st)); a = math.atan2(q.x, q.z); j = round(a * n / (2 * PI)); b = j * 2 * PI / n; k = Vector((math.sin(i * st) * math.sin(b), math.cos(i * st), math.sin(i * st) * math.cos(b))); return d if (k - q).length < .075 else c
def grandma():
    skin = "#e9b08e"; sk = hexc(skin); blush = hexc("#d9604f"); dress = hexc("#5b3f8f"); apron = hexc("#f7ecd8"); red = hexc("#c9202c"); pol = hexc("#fff3dc")
    def bfn(p):
        if p.y < -.05 and abs(p.x) < .19 - max(0, p.z - .72) * .35 and p.z < .93: return red if abs(p.x) > .165 - max(0, p.z - .72) * .35 or p.z > .905 else dots(p, apron, red)
        return dress
    def hfn(p): k = max(math.exp(-((abs(p.x) - .135) ** 2 + (p.z - .2) ** 2) / .0028), math.exp(-(p.x ** 2 + (p.z - .235) ** 2) / .0012) * (p.y < -.27)); return mix(sk, blush, .55 * k)
    g = Person([(0, 0, .45, .3, .25, .3), (0, -.02, .68, .27, .23, .2), (0, 0, .84, .21, .16, .15), (0, 0, 1.0, .07, .07, .1), (-.17, 0, .87, .08, .08, .08), (.17, 0, .87, .08, .08, .08)], bfn,
        [(0, 0, .36, .255, .24, .25), (0, -.03, .2, .215, .195, .16), (-.12, -.13, .19, .095, .09, .085), (.12, -.13, .19, .095, .09, .085), (0, -.255, .245, .052, .058, .045), (0, -.15, .07, .07, .055, .05)], hfn, skin, "#5b3f8f", (.19, .89))
    H = g.head; bm = bmesh.new(); ell(bm, (0, .02, .35, .292, .28, .285), 6); bmesh.ops.delete(bm, geom=[v for v in bm.verts if (v.co.y - .02) + .43 * (v.co.z - .35) < -.105], context="VERTS"); me = baked(from_bm(bm), [("SMOOTH", dict(factor=.5, iterations=6)), ("SOLIDIFY", dict(thickness=.022))]); paint(me, lambda p: scarf(p, red, pol)); cloth = mat(None, .8, bump=.3, scale=160); obj(me, cloth, H)
    k = blob([(0, -.13, .02, .04, .035, .035), (-.07, -.15, -.03, .035, .015, .07, 0, 40, 0), (.07, -.15, -.03, .035, .015, .07, 0, -40, 0)], .006, 5); obj(k, mat("#c9202c", .8, bump=.3, scale=160), H)
    obj(blob([(-.09, -.165, .535, .12, .055, .05, 0, -28, 0), (.09, -.165, .535, .12, .055, .05, 0, 28, 0), (-.2, -.1, .42, .04, .05, .09), (.2, -.1, .42, .04, .05, .09)], .007, 5), mat("#e4e2e6", .6, bump=.6, scale=60), H)
    g.face = Face(H, g.hme, g.skin, "#3f7fb5", mat("#c9c5c9", .8), ez=.335, er=.07, bz=.115, bw=.95, mz=.155, mw=.09, lip="#b8434a"); gold = mat("#e8b84a", .2, metal=1)
    for s in (-1, 1): y = g.face.S(s * .105, .32).y - .045; torus(.088, .0065, gold, H, (s * .108, y, .32), (PI / 2, 0, s * .12)); t = tube(3, .005, gold, H); bend(t, [(s * .195, y + .015, .33), (s * .25, y + .12, .34), (s * .27, .0, .34)])
    t = tube(3, .006, gold, H); bend(t, [(-.022, y - .002, .325), (0, y - .008, .34), (.022, y - .002, .325)]); return g
def boy():
    skin = "#f3bd9b"; sk = hexc(skin); blush = hexc("#e2715a"); fr = hexc("#b5663c"); a, b = hexc("#1f8f86"), hexc("#f4ead2"); jeans = hexc("#39527e"); spots = [(s * (.1 + x), .2 + z) for s in (-1, 1) for x, z in ((0, .015), (.03, .03), (.055, .008), (.02, -.012), (.045, -.016))]
    def bfn(p): return jeans if p.z < .5 else (b if (.68 < p.z < .73 or .77 < p.z < .82) else a)
    def hfn(p):
        c = mix(sk, blush, .45 * math.exp(-((abs(p.x) - .14) ** 2 + (p.z - .19) ** 2) / .0025)); c = mix(c, blush, .3 * math.exp(-(p.x ** 2 + (p.z - .235) ** 2) / .001) * (p.y < -.25)); return mix(c, fr, .75) if p.y < 0 and min((p.x - x) ** 2 + (p.z - z) ** 2 for x, z in spots) < .000055 else c
    g = Person([(0, 0, .52, .17, .14, .1), (0, -.01, .66, .18, .145, .15), (0, 0, .82, .165, .125, .13), (0, 0, .98, .055, .055, .1), (-.14, 0, .86, .065, .065, .065), (.14, 0, .86, .065, .065, .065)], bfn,
        [(0, 0, .35, .245, .235, .25), (0, -.03, .2, .2, .185, .16), (-.1, -.12, .18, .09, .08, .08), (.1, -.12, .18, .09, .08, .08), (0, -.25, .245, .04, .05, .036), (0, -.15, .08, .07, .06, .05), (-.25, .01, .27, .03, .05, .07), (.25, .01, .27, .03, .05, .07)], hfn, skin, "#1f8f86", (.155, .87), .25, 1.1, .038)
    H = g.head; hair = [(0, .05, .44, .265, .235, .215), (0, .1, .33, .25, .17, .2)] + [(x, -.16 - .03 * math.cos(x * 9), .55 + z, .06, .075, .055, 25, r, 0) for x, z, r in ((-.17, -.03, -40), (-.09, .01, -20), (-.005, .03, 10), (.08, .02, 25), (.16, -.02, 45))] + [(.03, .02, .68, .05, .06, .06, 0, 30, 0), (-.06, .04, .66, .06, .06, .05, 0, -25, 0)]
    obj(blob(hair, .009, 6), mat("#c4521c", .55, bump=.8, scale=34), H); g.face = Face(H, g.hme, g.skin, "#3f8a4a", mat("#a8431a", .8), ez=.33, er=.08, bz=.135, mz=.125, mw=.065, lip="#b5584a")
    g.legs = [tube(4, .072, mat("#39527e", .9, bump=.4, scale=150), g.root) for _ in (0, 1)]; sm = blob([(0, -.05, .045, .06, .1, .045), (0, .02, .06, .055, .06, .055)], .009, 6); g.shoes = [obj(sm, mat("#f6f3ec", .5), g.root) for _ in (0, 1)]; return g
def stand(g, step=0., lift=0.):   # ноги внука; step — фаза шага, lift — сила
    for i, s in enumerate((-1, 1)):
        a = step + (PI if i else 0); y = math.cos(a) * .16 * lift; z = max(0, math.sin(a)) * .09 * lift; bend(g.legs[i], [(s * .08, 0, .5), (s * .085, y * .4 - .03 * lift, .34), (s * .09, y * .8, .2 + z), (s * .09, y + .01, .08 + z)], [1.1, 1, .95, .95]); g.shoes[i].location = (s * .09, y, z)
