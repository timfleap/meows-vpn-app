"""Груз: бутыли по 5 литров, термосумка с пирамидой, велосипед."""
from kit import *
P = {}
def bottle(parent=None, loc=None, rot=None, cap=True):
    g = empty(parent, loc or (0, 0, 0)); g.rotation_euler = rot or (0, 0, 0); blue = mat("#1f62c8", .35, coat=.4)
    if not P:
        P["b"] = lathe([(0, 0), (.076, 0), (.086, .014), (.086, .06), (.08, .07), (.086, .08), (.086, .195), (.062, .238), (.027, .254), (.027, .272), (0, .272)], mat("#6fbdea", .06, coat=1), n=32); P["l"] = lathe([(.0875, .095), (.0875, .18)], mat("#f4faff", .5), n=32); P["s"] = lathe([(.0885, .118), (.0885, .142)], blue, n=32); P["c"] = lathe([(.031, .266), (.031, .292), (0, .294)], blue, n=24); P["h"] = tube(5, .008, blue); bend(P["h"], [(-.03, 0, .262), (-.055, 0, .3), (0, 0, .345), (.055, 0, .3), (.03, 0, .262)])
        for o in P.values(): o.location = (0, 0, -30)
    for k, o in P.items():
        if k == "c" and not cap: continue
        link(bpy.data.objects.new("b", o.data), g)
    return g
class Load:   # рюкзак-термосумка и девять бутылей пирамидой; десятая в руке
    def __init__(s, trunk):
        s.g = empty(trunk, (0, .33, .48)); gr, dk = mat("#1c9441", .75, bump=.25, scale=120), mat("#0f6a30", .7); box((.56, .3, .5), (0, 0, .25), gr, s.g, .03); box((.575, .31, .03), (0, 0, .47), dk, s.g, .01); box((.3, .02, .2), (0, .155, .25), mat("#dff7c8", .5), s.g, .01)
        for x in (-1, 1): t = tube(4, .016, dk, s.g); bend(t, [(x * .12, -.15, .42), (x * .13, -.33, .47), (x * .14, -.47, .33), (x * .15, -.3, .1)])
        s.lay = []; z = .5
        for n, h in ((4, 0), (3, .3), (2, .6)):
            e = empty(s.g, (0, 0, z + h)); s.lay.append(e)
            for i in range(n): bottle(e, ((i - (n - 1) / 2) * .182, 0, 0), (0, 0, i * 2.1))
        rope = mat("#e8c890", .8, bump=.5, scale=200)
        for y in (-.1, .1): t = tube(5, .007, rope, s.g); bend(t, [(-.29, y, .4), (-.36, y, .72), (0, y * 1.1, 1.52), (.36, y, .72), (.29, y, .4)])
    def sway(s, x, y=0.):   # чем выше ряд, тем сильнее качает
        for i, e in enumerate(s.lay): k = (i + 1) / 3; e.location.x = x * k * .9; e.location.y = y * k; e.rotation_euler = (0, x * k * .9, 0)
class Bike:
    def __init__(s):
        s.g = empty(); fr = mat("#e8eef0", .3, metal=.3, coat=.6); blk = mat("#15171c", .7); s.w = []; T = lambda a, b, r=.016, m=fr: bend(tube(2, r, m, s.g), [a, b])
        for y in (-.5, .44):
            w = empty(s.g, (0, y, .25)); s.w.append(w); torus(.225, .026, blk, w, None, (0, PI / 2, 0)); torus(.195, .006, fr, w, None, (0, PI / 2, 0))
            for i in range(5): a = i * PI / 5; t = tube(2, .003, fr, w); bend(t, [(0, .2 * math.cos(a), .2 * math.sin(a)), (0, -.2 * math.cos(a), -.2 * math.sin(a))])
        for a, b in (((0, .1, .27), (0, .17, .66)), ((0, .1, .27), (0, -.38, .6)), ((0, .15, .57), (0, -.4, .68)), ((0, -.5, .25), (0, -.37, .86)), ((0, .44, .25), (0, .1, .27)), ((0, .44, .25), (0, .15, .57))): T(a, b)
        T((-.24, -.3, .87), (.24, -.3, .87), .013, blk); T((0, -.37, .86), (0, -.3, .87), .013, blk); obj(blob([(0, .19, .69, .06, .1, .025), (0, .11, .69, .03, .08, .02)], .007, 4), blk, s.g); box((.05, .3, .075), (0, -.13, .47), mat("#22a24a", .4, coat=.4), s.g, .02, (-.62, 0, 0)); obj(blob([(0, -.42, .8, .035, .03, .035)], .006, 3), mat("#fff2c8", .4, emit=14), s.g)
        s.cr = empty(s.g, (0, .1, .25)); [bend(tube(2, .009, blk, s.cr), [(x * .06, 0, 0), (x * .06, .1 * x, 0)]) for x in (-1, 1)]
