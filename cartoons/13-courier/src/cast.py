"""Курьер в зелёном и клиентка в бигуди."""
from kit import *
from people import Person
from face import Face
def lean(g, th, roll=0., drop=0., hip=.5, yaw=0.):   # наклон корпуса от бёдер
    P = Vector((0, 0, hip)); R = Euler((th, roll, yaw)).to_matrix(); g.trunk.rotation_euler = (th, roll, yaw); g.trunk.location = P - R @ P - Vector((0, 0, drop)); return Matrix.LocRotScale(g.trunk.location, g.trunk.rotation_euler, None)
def courier():
    skin = "#eab28e"; sk = hexc(skin); blush = hexc("#e0604a"); stub = hexc("#8f6a58"); green, dark, strip, pants = hexc("#22a24a"), hexc("#0f6a30"), hexc("#dff7c8"), hexc("#23262e")
    def bfn(p):
        if p.z < .5: return pants
        if .66 < p.z < .705: return strip
        return dark if (p.y < 0 and abs(p.x) < .012) or p.z > .93 or p.z < .54 else green
    def hfn(p):
        c = mix(sk, blush, .5 * math.exp(-((abs(p.x) - .13) ** 2 + (p.z - .2) ** 2) / .003)); c = mix(c, blush, .5 * math.exp(-(p.x ** 2 + (p.z - .24) ** 2) / .0012) * (p.y < -.25)); return mix(c, stub, .38 * clamp((.19 - p.z) / .05) * (p.y < .02))
    g = Person([(0, 0, .52, .18, .15, .1), (0, -.01, .66, .2, .165, .16), (0, 0, .83, .19, .15, .14), (0, 0, .98, .075, .075, .08), (-.16, 0, .87, .08, .08, .08), (.16, 0, .87, .08, .08, .08)], bfn,
        [(0, 0, .35, .24, .235, .25), (0, -.03, .19, .2, .185, .16), (-.1, -.12, .18, .085, .075, .075), (.1, -.12, .18, .085, .075, .075), (0, -.26, .245, .042, .06, .042), (0, -.15, .065, .075, .065, .05), (-.245, .01, .27, .03, .05, .07), (.245, .01, .27, .03, .05, .07)], hfn, skin, "#22a24a", (.175, .87), .26, 1.1, .041)
    H = g.head; hair = mat("#4a2c1a", .6, bump=.8, scale=40); obj(blob([(s * .215, .05, .38, .045, .12, .1) for s in (-1, 1)] + [(0, .13, .34, .2, .13, .17)] + [(-.09, -.2, .5, .07, .04, .035, 0, -20, 0), (.02, -.215, .505, .07, .035, .035, 0, 10, 0)], .008, 5), hair, H)
    bm = bmesh.new(); ell(bm, (0, .02, .4, .272, .27, .265), 5); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < .505], context="VERTS"); me = baked(from_bm(bm), [("SOLIDIFY", dict(thickness=.02))]); cap = mat("#22a24a", .8, bump=.3, scale=160); obj(me, cap, H); obj(blob([(0, -.29, .515, .165, .13, .012, 10, 0, 0), (0, -.2, .52, .2, .08, .014)], .006, 4), mat("#0f6a30", .7), H); obj(blob([(0, .02, .668, .02, .02, .01)], .004, 2), cap, H)
    g.face = Face(H, g.hme, g.skin, "#4f7fa8", mat("#4a2c1a", .8), ex=.1, ez=.33, er=.076, bz=.115, bw=1.1, mz=.12, mw=.07, lip="#b0584a"); g.drops = []
    for x, z in ((-.17, .4), (.18, .36), (-.06, .46), (.09, .45), (-.19, .24), (.2, .2)): q = g.face.S(x, z); g.drops.append((obj(blob([(0, 0, 0, .012, .009, .013), (0, 0, .014, .006, .005, .012)], .002, 2), mat("#9fdcff", .04, coat=1), H), x, z))
    g.legs = [tube(4, .076, mat("#23262e", .9, bump=.4, scale=150), g.root) for _ in (0, 1)]; sm = blob([(0, -.05, .045, .062, .105, .045), (0, .02, .065, .057, .06, .06)], .009, 6); g.shoes = [obj(sm.copy(), mat("#3a3f4a", .6), g.root) for _ in (0, 1)]; return g
def sweat(g, t, k):   # капли сползают по лицу; k — сколько видно 0..1
    for i, (o, x, z) in enumerate(g.drops): u = (t * .7 + i * .37) % 1; zz = z - .07 * u * u; q = g.face.S(x, zz); o.hide_render = not q or i / len(g.drops) >= k; o.location = (x, (q.y if q else 0) - .004, zz); o.scale = [1.25 * min(1, u * 5)] * 3
def client():
    skin = "#f2c0a4"; sk = hexc(skin); blush = hexc("#ee6a7c"); robe, trim = hexc("#e2609a"), hexc("#ffe3ef")
    def bfn(p):
        v = max(0, p.z - .8) * .55
        if p.y < 0 and p.z > .8 and abs(p.x) < v: return sk
        return trim if (p.y < 0 and (p.z > .8 and abs(p.x) < v + .035 or p.z <= .8 and abs(p.x) < .018)) or .575 < p.z < .625 else robe
    def hfn(p): c = mix(sk, blush, .6 * math.exp(-((abs(p.x) - .13) ** 2 + (p.z - .2) ** 2) / .0028)); return mix(c, hexc("#8f6fd0"), .5 * math.exp(-((abs(p.x) - .1) ** 2 / .005 + (p.z - .41) ** 2 / .0012)) * (p.y < 0))
    g = Person([(0, 0, .24, .225, .18, .14), (0, 0, .36, .22, .18, .2), (0, 0, .52, .19, .16, .15), (0, -.03, .74, .19, .17, .13), (0, 0, .87, .16, .12, .1), (0, 0, 1.0, .055, .055, .1), (-.15, 0, .87, .07, .07, .07), (.15, 0, .87, .07, .07, .07)], bfn,
        [(0, 0, .35, .235, .225, .24), (0, -.03, .2, .185, .175, .155), (-.095, -.12, .19, .08, .07, .07), (.095, -.12, .19, .08, .07, .07), (0, -.235, .25, .032, .045, .032), (0, -.15, .07, .055, .055, .045)], hfn, skin, "#e2609a", (.165, .87), .25, 1.0, .037)
    H = g.head; hair = mat("#e8b24a", .5, bump=.7, scale=50); obj(blob([(0, .05, .42, .255, .235, .22), (0, .1, .3, .235, .16, .2)], .009, 6), hair, H); pink = mat("#ff5f9e", .45, coat=.3); roll = lathe([(.0, -.075), (.05, -.075), (.05, .075), (0, .075)], pink); hr = lathe([(.0, -.055), (.062, -.055), (.062, .055), (0, .055)], hair)
    for x, y, z, r in ((0, -.15, .6, 0), (-.15, -.1, .575, -.5), (.15, -.1, .575, .5), (0, .0, .665, 0), (-.235, -.02, .45, -1.2), (.235, -.02, .45, 1.2), (-.12, .1, .63, -.4), (.12, .1, .63, .4)):
        for m, q in ((roll, pink), (hr, hair)): obj(m.data, q, H, (x, y, z), (0, PI / 2 + r, 0))
    for m in (roll, hr): bpy.data.objects.remove(m)
    g.face = Face(H, g.hme, g.skin, "#3f9a7a", mat("#8a5a20", .8), ex=.1, ez=.335, er=.08, bz=.13, bw=.55, mz=.125, mw=.06, lip="#d01850")
    for s in (-1, 1):   # ноги в пушистых тапках
        t = tube(2, .042, mat(skin, .5), g.root); bend(t, [(s * .09, 0, .2), (s * .09, 0, .06)]); obj(blob([(0, -.05, .04, .062, .11, .042)], .007, 5), mat("#ff5f9e", .9, bump=.8, scale=60), g.root, (s * .09, 0, 0)); obj(blob([(0, -.12, .085, .042, .036, .034)], .006, 3), mat("#fff0f6", .95, bump=1, scale=80), g.root, (s * .09, 0, 0))
    g.wet = []
    for x, z in ((-.13, .27), (.12, .23), (-.05, .44), (.07, .42), (0, .15), (-.17, .36), (.17, .34), (.05, .21), (-.09, .16)): q = g.face.S(x, z); g.wet.append((obj(blob([(0, 0, 0, .014, .01, .016), (0, 0, .017, .006, .005, .014)], .002, 2), mat("#9fdcff", .04, coat=1), H), x, z))
    for s in (-1, 1):   # серьги
        torus(.028, .005, mat("#e8b84a", .2, metal=1), H, (s * .225, -.01, .17), (PI / 2, 0, .6))
    return g
