"""Режиссура: бригада | ячейки | выпал тяж | все заняты | «Я заберу» | арена | вынес. Время в секундах."""
from kit import *
import kitchen, magic, crew, depot, arena
from people import stand
from shots import blink, keys
from scene import Stage
CREW, CELLS, DROP, BUSY, TAKE, GRAB, TOP, SPIN, LIFT, OUT, END = 0., 1.7, 3.5, 5.6, 7.6, 9.8, 10.6, 12.0, 15.0, 16.8, 20.6
LAND = DROP + .62
FLOOR = 1.03   # высота узла, когда тяж стоит на полу
class Show(Stage):
    def __init__(s): super().__init__(); s.parts = ((CREW, s.crewshot), (CELLS, s.cells), (DROP, s.drop), (BUSY, s.busy), (TAKE, s.take), (GRAB, s.grab), (TOP, s.top), (SPIN, s.spin), (LIFT, s.lift), (OUT, s.out))
    def pose(s, t):
        neon = GRAB <= t < OUT; s.light(neon); show(s.dep, not neon); show(s.ar.r, neon); show(s.U.root, not CELLS <= t < DROP); [show(g.root, not neon and not CELLS <= t < DROP) for g in (s.B, s.G)]; show(s.big, t >= DROP); show(s.phone, False); s.dust(t - LAND if t < BUSY else 9)
        if not SPIN <= t < OUT: s.mag.pose(t, 0, 0, (0, 0, 0))
        [setattr(o, "hide_render", True) for o, *_ in s.mag.sp] if not SPIN <= t < OUT else None
        s.ar.wave.hide_render = not LIFT <= t < OUT; [f for a, f in s.parts if t >= a][-1](t)
    def crewshot(s, t):
        z = ease(t, 0, 1.7)
        for g, x, i in ((s.B, -.56, 0), (s.U, 0, 1), (s.G, .56, 2)):
            s.idle(g, (x, -.1 - .12 * (i == 1), 0), t + i * 1.3, yaw=-.22 * x); up = ease(t, .15 + i * .12, .4 + i * .12) * (1 - ease(t, 1.25, 1.5)) if i != 1 else 0; g.face.pose(look=(0, 0), blink=blink(t, (.9 + i * .13,)), brow=.4 + .5 * up, smile=.7, open=.45 * up)
            if i == 0: g.reach(0, Vector((-.27, -.05, .52)).lerp(Vector((-.34, -.25, 1.05 + .03 * math.sin(t * 14))), up), Vector((0, -.2, -1)).lerp(Vector((-.2 + .3 * math.sin(t * 14), -.2, 1)), up), (0, -1, .1), False)
            if i == 2: g.reach(1, Vector((.27, -.05, .52)).lerp(Vector((.2, -.42, .95)), up), Vector((0, -.2, -1)).lerp(Vector((0, -.35, 1)), up), (1, 0, 0), up < .5)
            if i == 1: g.reach(0, (.1, -.27, .73), (1, -.1, .1), (0, -1, 0), False, (-.9, .1, -.5)); g.reach(1, (-.1, -.31, .8), (-1, -.1, .1), (0, -1, 0), False, (.9, .1, -.5))
        s.look((.08 - .1 * z, -2.35 + .35 * z, 1.18), (0, 0, 1.0), 26)
    def cells(s, t): k = ease(t, CELLS - .3, DROP + .2); s.look((lerp(-1.15, .75, k), -.02, 1.5), (lerp(-.75, .55, k), 1.5, 1.22), 25, .03 * math.sin(t * 2))
    def drop(s, t):
        u = t - DROP; f = clamp((t - DROP - .15) / (LAND - DROP - .15)); z = lerp(3.35, FLOOR, f * f); h = t - LAND; q = math.exp(-h * 9) * math.cos(h * 26) if h > 0 else 0; s.big.location = (0, .3, z + .0 * q); s.big.rotation_euler = (0, .5 * (1 - f) + .1 * q, .15 * (1 - f)); s.big.scale = (1 + .16 * q, 1 + .16 * q, 1 - .16 * q); s.big.location.z = z - .16 * q * FLOOR if h > 0 else z
        j = ease(t, LAND - .02, LAND + .16); hop = .16 * math.sin(PI * clamp((t - LAND) / .3))
        for g, x, i in ((s.B, -.66, 0), (s.U, .0, 1), (s.G, .66, 2)):
            sg = x / .66; s.idle(g, (x + .1 * sg * j if i != 1 else -.0, -.05 if i != 1 else 2.9, hop), t + i, yaw=-.9 * sg if i != 1 else 0); show(g.root, i != 1); g.trunk.rotation_euler = (-.18 * j, .1 * sg * j, 0); g.head.rotation_euler = (lerp(-.35, .15, j), 0, 0); g.face.pose(look=(0, lerp(-.3, .25, j)), brow=.3 + .9 * j, sad=.6 * j, smile=lerp(.2, -.5, j), open=.8 * j, wide=j)
            for a in (0, 1): e = -1 if a == 0 else 1; g.reach(a, Vector((e * .27, -.06, .52)).lerp(Vector((e * .3, -.24, 1.02)), j), Vector((0, -.2, -1)).lerp(Vector((e * .3, -.3, 1)), j), (0, -1, .1), False)
        k = s.shake(t, LAND, .07); s.look(Vector((.12, -2.75, 1.15 + .2 * (1 - f))) + k, (0, .4, lerp(1.75, .92, ease(t, DROP + .2, LAND + .12))), 25)
    def busy(s, t):
        u = t - BUSY; s.big.location = (0, .3, FLOOR); s.big.rotation_euler = (0, 0, 0); s.big.scale = (1, 1, 1); away = ease(u, .15, .5); show(s.U.root, False); peek = ease(u, 1.15, 1.3) * (1 - ease(u, 1.55, 1.7))
        g = s.B; s.idle(g, (-.58, -.2, 0), t, yaw=.35); show(s.phone, True); g.head.rotation_euler = (.3, 0, -.1 + .3 * peek); g.face.pose(look=(.55 * peek, .35 * (1 - peek)), blink=blink(u, (.6, 1.1)), brow=.5 * peek, sad=.2, smile=-.1, wide=.3 * peek); g.reach(1, (.05, -.36, .84), (-.3, -.7, .6), (-.3, -.6, -.6), True); g.reach(0, (-.12 + .02 * math.sin(t * 16), -.36, .86), (.6, -.6, .5), (0, -.6, -.7), False)
        w = g.root.matrix_basis = Matrix.LocRotScale(g.root.location, g.root.rotation_euler, None); s.phone.location = w @ Vector((.01, -.43, .92)); s.phone.rotation_euler = (-.5, 0, .35)
        g = s.G; s.idle(g, (.6, -.2, 0), t + 1, yaw=-.3 - .55 * away); g.head.rotation_euler = (-.32 * away, .1 * math.sin(t * 5), -.5 * away * (1 - peek)); g.face.pose(look=(.5 * away * (1 - peek) - .6 * peek, -.4 * away * (1 - peek)), blink=blink(u, (.75, 1.6)), brow=.9, smile=-.7, open=.35, wide=.2); g.reach(0, (.14, .22, .62), (1, 0, 0), (0, 1, 0), False, (-1, .4, -.2)); g.reach(1, (-.14, .24, .6), (-1, 0, 0), (0, 1, 0), False, (1, .4, -.2))
        s.look((.0, -2.5 + .12 * u, 1.18), (0, .2, .98), 26)
    def take(s, t):
        u = t - TAKE; w = 1 - ease(u, .55, .85); ph = u * 9; s.big.location = (0, .3, FLOOR); s.big.rotation_euler = (0, 0, 0); go = ease(u, 0, .8); g = s.U; g.root.location = (lerp(1.5, .02, go), -.42, 0); g.root.rotation_euler = (0, 0, lerp(-1.3, 0, ease(u, .4, .85))); stand(g, ph, w); say = ease(u, .95, 1.1) * (1 - ease(u, 1.55, 1.7)); fist = ease(u, .95, 1.15)
        g.trunk.location = (0, 0, abs(math.sin(ph)) * .025 * w); g.trunk.rotation_euler = (.05 * w, .04 * math.sin(ph) * w, 0); g.head.rotation_euler = (-.06 + .12 * math.exp(-((u - 1.75) / .1) ** 2), 0, 0); g.face.pose(look=(0, 0), blink=blink(u, (.8,)), wink=ease(u, 1.75, 1.83) * (1 - ease(u, 2.0, 2.08)), brow=-.4 + .7 * ease(u, 1.6, 1.75), sad=-.5, smile=.5 + .4 * ease(u, 1.6, 1.8), open=.45 * say * abs(math.sin(u * 13)))
        g.reach(1, Vector((.29, -.06, .5)).lerp(Vector((.07, -.3, .86)), fist), Vector((0, -.2, -1)).lerp(Vector((-1, -.1, .5)), fist), (0, -1, 0), fist < .5, (1, .1, -.6)); g.reach(0, (-.3, -.06 + .12 * math.sin(ph) * w, .5), (0, -.2, -1), (-1, 0, 0), True)
        for p, x, i in ((s.B, -.78, 0), (s.G, .82, 1)): sg = -1 if i == 0 else 1; s.idle(p, (x, .1, 0), t + i, yaw=-.7 * sg); a = ease(u, .3 + i * .1, .6 + i * .1); p.head.rotation_euler = (0, 0, -.2 * sg * a); p.face.pose(look=(-.3 * sg, 0), blink=blink(u, (1.3 + i * .2,)), brow=1.1 * a, sad=.3, smile=-.2, open=.55 * a, wide=a)
        z = ease(u, .75, 2.0); s.look((.0, lerp(-2.2, -1.62, z), 1.22), (0, 0, lerp(1.0, 1.2, z)), 26)
    def hold(s, knot, th, roll=0., yaw=0., gap=.07):
        """Тяж висит в руках: knot — где узел (координаты героя), th — отклонение груза вперёд."""
        g = s.U; M = Matrix.LocRotScale(g.root.location, g.root.rotation_euler, None); B = M @ Matrix.Translation(knot) @ Euler((-th, roll, yaw)).to_matrix().to_4x4(); s.big.location = B.to_translation(); s.big.rotation_euler = B.to_euler(); s.big.scale = (1, 1, 1); K = Vector(knot); dn = Vector((0, -math.sin(th), -math.cos(th)))
        g.reach(0, K + Vector((-gap - .04, .05, .02)), Vector((.35, 0, 0)) + dn, (0, -1, .2), True, (-.9, .2, -.4)); g.reach(1, K + Vector((gap + .04, .05, .02)), Vector((-.35, 0, 0)) + dn, (0, -1, .2), True, (.9, .2, -.4))
    def hero(s, bend=0., yaw=0., z=0.): g = s.U; g.root.location = (arena.X, 0, z); g.root.rotation_euler = (0, 0, yaw); stand(g); g.trunk.location = (0, 0, 0); g.trunk.rotation_euler = (bend, 0, 0); return g
    def grab(s, t):
        u = t - GRAB; g = s.hero(.12); c = ease(u, .1, .32); hot = ease(u, .3, .4); s.hold(Vector((0, -.42, FLOOR - .02)), 0); g.head.rotation_euler = (.25, 0, 0); g.face.pose(look=(0, .4), brow=-.6, sad=-.6, smile=.1); up = Vector((0, .1, .3)) * (1 - c)
        if c < 1: g.reach(0, Vector((-.11, -.37, FLOOR)) + up + Vector((-.12 * (1 - c), 0, 0)), (.3, 0, -1), (0, -1, .2), False); g.reach(1, Vector((.11, -.37, FLOOR)) + up + Vector((.12 * (1 - c), 0, 0)), (-.3, 0, -1), (0, -1, .2), False)
        s.ar.pose(t, .55 * hot + .35 * ease(u, .45, .8), .12 + .9 * hot, 3 * hot); s.look(Vector((arena.X + .1, -1.75, .7)) + s.shake(t, GRAB + .32, .02), (arena.X, -.2, .86), 27)
    def top(s, t):
        u = t - TOP; a = u * u * 1.6; g = s.hero(.1, a); s.hold(Vector((0, -.46, .98)), .25 + .3 * ease(u, 0, 1.2)); g.head.rotation_euler = (.1, 0, 0); g.face.pose(brow=-.4); s.ar.pose(t, .9 + 5.6 * ease(u, .1, 1.35), 1, 2.5); s.look((arena.X + .02, -.5, 5.3 - .5 * u), (arena.X, 0, 0), 27, -.35 * u)
    def spin(s, t):
        u = t - SPIN; a = 3.2 + 5.6 * u + .55 * u * u; g = s.hero(-.14, a); st = ease(u, 0, .5); s.hold(Vector((0, -.5, .92 + .03 * math.sin(t * 5))), lerp(.55, 1.12, st)); stand(g, a * 2.2, .55); g.head.rotation_euler = (.04, .06 * math.sin(t * 6), 0); g.face.pose(look=(0, .05), blink=blink(u, (.9, 2.1)), brow=-.5, sad=-.7, smile=.9, open=.55 + .25 * math.sin(t * 7), wide=.4)
        s.ar.pose(t * 1.25, 6.6, 1.05 + .15 * math.sin(t * 13), 2); s.mag.pose(t, .75, 1, (arena.X, 0, .35)); o = -.55 + .5 * u; d = keys(u, [(0, (2.3, .75, .95)), (1.5, (1.95, 1.05, .9)), (3, (2.5, .5, 1.0))]); s.look((arena.X + d[0] * math.sin(o), -d[0] * math.cos(o), d[1]), (arena.X, 0, d[2]), 23, .09 * math.sin(t * 1.7))
    def lift(s, t):
        u = t - LIFT; k = ease(u, 0, .32); sq = .1 * math.exp(-((u - .42) / .09) ** 2); g = s.hero(0, lerp(-.9, 0, k)); g.trunk.location = (0, 0, -sq); g.head.rotation_euler = (-.1, 0, .06 * math.sin(t * 3)); w = .035 * math.sin(t * 5); M = Matrix.Translation(g.root.location); base = lerp(1.0, 1.5, k) - sq; s.big.location = (arena.X + w, lerp(-.75, -.02, k), base + 1.04); s.big.rotation_euler = (0, w, 0); s.big.scale = (1 + sq, 1 + sq, 1 - sq)
        for i, e in enumerate((-1, 1)): g.reach(i, (e * .3, -.12, base - .03), (e * .1, -.2, 1), (0, 1, 0), False, (e, .1, -.4))
        g.face.pose(look=(0, 0), blink=blink(u, (1.0,)), brow=-.3 + .6 * k, sad=-.6, smile=1., open=.75 * k); s.ar.pose(t * 1.25, 6.6, 1.1 + 1.2 * math.exp(-max(0, u - .42) * 4) * (u > .42), 2); s.mag.pose(t, .8, 1, (arena.X, 0, .5)); v = max(0, u - .42); s.ar.wave.scale = [.3 + 7 * v] * 2 + [1]; s.ar.wave.hide_render = not 0 < v < .8; z = ease(u, .1, 1.7); s.look(Vector((arena.X + .15 * z, -2.75 - .25 * z, .55)) + s.shake(t, LIFT + .42, .06), (arena.X, 0, 1.28), 23, .03 * math.sin(t * 2))
    def out(s, t):
        u = t - OUT; w = 1 - ease(u, 1.5, 1.8); ph = u * 8.5; g = s.U; g.root.location = (0, lerp(.35, -.62, clamp(u / 1.7)), 0); g.root.rotation_euler = (0, 0, 0); stand(g, ph, w); bob = abs(math.sin(ph)) * .03 * w; g.trunk.location = (0, 0, bob); g.trunk.rotation_euler = (.14, .05 * math.sin(ph) * w, 0); g.head.rotation_euler = (-.1, 0, 0); s.big.location = g.root.location + Vector((.13, .1, 1.18 + bob)); s.big.rotation_euler = (.55, -.12 + .05 * math.sin(ph) * w, 0); s.big.scale = (1, 1, 1)
        wk = ease(u, 2.35, 2.43) * (1 - ease(u, 2.7, 2.78)); g.face.pose(look=(0, 0), blink=blink(u, (.7, 1.6, 3.3)), wink=wk, brow=.4 + .3 * wk, sad=-.2, smile=1. + .2 * wk, open=.25 + .2 * wk); g.reach(1, (.17, -.13, 1.1 + bob), (-.1, .8, .5), (1, 0, 0), True, (.9, -.5, -.6)); th = ease(u, 1.9, 2.15); g.reach(0, Vector((-.29, -.06 - .1 * math.sin(ph) * w, .52)).lerp(Vector((-.27, -.42, .93)), th), Vector((0, -.2, -1)).lerp(Vector((0, -.5, 1)), th), (-1, 0, 0), True)
        for p, x, i in ((s.B, -.86, 0), (s.G, .9, 1)):
            sg = -1 if i == 0 else 1; s.idle(p, (x, -.02, 0), t + i, yaw=-.55 * sg); p.head.rotation_euler = (-.04, .06 * math.sin(t * 4 + i), 0); c = .5 + .5 * math.sin(t * 24 + i * 1.5); p.face.pose(look=(-.25 * sg, .05), blink=blink(u, (1.1 + i * .3, 2.9)), brow=1., sad=.1, smile=.8, open=.6, wide=.7); [p.reach(a, (e * (.03 + .1 * c), -.36, .88), (-e * .25, -.5, 1), (-e, 0, 0), False) for a, e in ((0, -1), (1, 1))]
        z = ease(u, 0, 3.4); s.look((.0, -2.75 + .35 * z, 1.12), (0, 0, 1.06 + .04 * z), 26, .015 * math.sin(t * 2))
