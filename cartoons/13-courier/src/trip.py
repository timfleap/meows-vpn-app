"""Режиссура: велосипед | лифт | лестница | дверь клиентки. Время в секундах."""
import json, os
from kit import *
import kitchen, people, magic, cast, gear, places
from cast import lean, sweat
from shots import blink, keys
A, B, C, D, END = 0., 4.2, 7.6, 13.4, 27.0
CUT = ((7.6, 4.4, .14, 0), (9.0, 2.7, .34, 0), (10.4, 1.5, .55, 1), (11.9, .8, .85, 0))   # начало, ступенек в секунду, наклон, обгоняет ли бабушка
OPEN, TURN, SHAKE, POP = 16.2, 19.4, 22.2, 24.3
VOICE = json.load(open(os.path.join(os.path.dirname(__file__), "../out/voice.json")))
def talk(who, t): v = VOICE[who]; i = int(t * 24); return v[i] if 0 <= i < len(v) else 0.
Rz = lambda a: Matrix.Rotation(a, 4, "Z")
def put(o, M): o.location = M.to_translation(); o.rotation_euler = M.to_euler()
def world(o): return Matrix.LocRotScale(o.location, o.rotation_euler, None)
class Show:
    def __init__(s):
        kitchen.common(); s.st, s.l1, s.snow = places.street(); s.li, s.l2 = places.lift(); s.up, s.l3 = places.stairs(); s.la, s.door, s.l4, s.warm = places.landing(); s.c, s.w, s.gr = cast.courier(), cast.client(), people.grandma(); s.load = gear.Load(s.c.trunk); s.bike = gear.Bike(); s.ten = gear.bottle(); s.cap = [o for o in s.ten.children if o.data == gear.P["c"].data][0]; s.mag = magic.Magic(7, 90); s.sh = [obj(s.c.shoes[0].data.copy(), mat("#6b2f3a", .6), s.gr.root) for _ in (0, 1)]
        drop = blob([(0, 0, 0, .014, .014, .014)], .003, 2); s.foam = [obj(drop, mat("#e6f7ff", .15, coat=1, emit=.7)) for _ in range(260)]
        c = bpy.data.cameras.new("c"); s.cam = link(bpy.data.objects.new("c", c)); bpy.context.scene.camera = s.cam; c.sensor_fit = "VERTICAL"; c.sensor_height = 36
    def look(s, eye, to, lens, roll=0.): s.cam.location = eye; q = (Vector(to) - Vector(eye)).to_track_quat("-Z", "Y"); s.cam.rotation_mode = "QUATERNION"; s.cam.rotation_quaternion = q @ Quaternion((0, 0, 1), roll); s.cam.data.lens = lens
    def lamp(s, on, world=.12, col="#ffe8d0", k=1.):
        for L in (s.l1, s.l2, s.l3, s.l4):
            for o, e in L: o.data.energy = e * k if L is on else 0
        w = bpy.context.scene.world.node_tree.nodes["Background"].inputs; w[0].default_value = (*hexc(col), 1); w[1].default_value = world
    def pose(s, t):
        a, b, c, d = t < B, B <= t < C, C <= t < D, t >= D
        for o, on in ((s.st, a), (s.li, b), (s.up, c), (s.la, d), (s.bike.g, a), (s.c.root, True), (s.w.root, t >= OPEN), (s.gr.root, c and CUT[2][0] <= t < CUT[3][0]), (s.ten, True)): show(o, on)
        for o in s.foam: o.hide_render = True
        s.warm.data.energy = 0; (s.ride if a else s.sign if b else s.climb if c else s.deliver)(t)
        k = ease(t, SHAKE, SHAKE + .6) * (1 - ease(t, POP + .1, POP + .6)); s.mag.pose(t, k, 0, s.ten.location + Vector((0, 0, .1)) )
        if k < .02: [setattr(o, "hide_render", True) for o, *_ in s.mag.sp]
    def hang(s, p, sw=0., cap=True): s.ten.location = Vector(p) - Vector((.34 * math.sin(sw), 0, .34 * math.cos(sw))); s.ten.rotation_euler = (0, sw, .4); s.cap.location = (0, 0, 0)
    def ride(s, t):
        g = s.c; x = -3.1 + 1.45 * t + .1 * math.sin(t * 2); up = .62 * ease(t, 1.45, 1.8) * (1 - ease(t, 2.35, 2.55)) + .06 * math.sin(max(0, t - 2.55) * 22) * math.exp(-max(0, t - 2.55) * 5) * (t > 2.55); wob = .07 * math.sin(t * 5.2); pv = Vector((0, .44, .0)); M = Matrix.Translation((30 + x, -.1, 0)) @ Rz(PI / 2 + .1 * math.sin(t * 2.6)) @ Matrix.Rotation(wob * .7, 4, "Y") @ Matrix.Translation(pv) @ Matrix.Rotation(-up, 4, "X") @ Matrix.Translation(-pv); put(s.bike.g, M); put(g.root, M @ Matrix.Translation((0, .12, .2)))
        for w in s.bike.w: w.rotation_euler = (x / .25, 0, 0)
        ph = t * 9; s.bike.cr.rotation_euler = (ph, 0, 0); T = lean(g, .3 + .1 * math.sin(ph) - .25 * (up > .1), wob, 0)
        for i, q in enumerate((-1, 1)):
            f = Vector((q * .1, -.02 - q * .1 * -math.cos(ph) * 1, .05 + q * .1 * math.sin(ph))); f = Vector((q * .1, -.02 + .1 * q * math.cos(ph), .05 + .1 * q * math.sin(ph))); bend(g.legs[i], [(q * .08, .02, .5), (q * .11, -.2, .43 + (f.z - .05) * .6), (q * .11, -.17 + f.y * .4, .28 + (f.z - .05) * .8), (q * .1, f.y, f.z + .09)], [1.1, 1, .95, .9]); g.shoes[i].location = f; g.shoes[i].rotation_euler = (0, 0, 0)
        for i, q in enumerate((-1, 1)): g.reach(i, (q * .2, -.38, .71), (0, -1, -.1), (0, 0, 1), True, (q, .1, -.5))
        s.load.sway(-.16 * math.sin(t * 5.2 - .6), .05 * math.sin(t * 7) + .12 * up); h = M @ Vector((-.27, -.3, .86)); s.hang(h, .3 * math.sin(t * 5)); pan = ease(t, 1.45, 1.7) * (1 - ease(t, 2.6, 2.9)); tw = ease(t, 3.0, 3.3)
        g.head.rotation_euler = (-.28 + .3 * up, -wob, -.5 + .15 * math.sin(t * 3)); g.face.pose(look=(-.25 * (1 - pan), .1 - .3 * pan), blink=blink(t, (.9, 2.75)), brow=.3 + .8 * pan, sad=.6 * pan + .2, smile=.5 - 1.1 * pan - .5 * tw, open=.75 * pan + .3 * tw * abs(math.sin(t * 9)), wide=.4 + .6 * pan); sweat(g, t, .5 * tw)
        for o, X, Y, Z, v, r in s.snow: o.location = (x + X + .25 * math.sin(t + Y * 9), Y - .2, (Z - v * t) % 3); o.scale = [r] * 3
        s.lamp(s.l1, .3, "#5a78c8"); bk = up / .62; s.look((30 + x + 1.15 - .55 * bk, -2.85 - .35 * bk, .85), (30 + x + .02 - .5 * bk, 0, 1.14 + .02 * bk), 27, .03 * math.sin(t * 2.4))
    def sign(s, t):
        g = s.c; u = t - B; g.root.location = (39.55, .35, 0); g.root.rotation_euler = (0, 0, .12); people.stand(g); [setattr(o, "rotation_euler", (0, 0, 0)) for o in g.shoes]; sag = ease(u, 1.5, 1.9); br = .012 * math.sin(t * 5); lean(g, .1 + .06 * sag + br, 0, .02 * sag); s.load.sway(.02 * math.sin(t * 3)); rd = ease(u, .45, .75) * (1 - ease(u, 1.75, 2.35)); tw = (u > 2.5) * abs(math.sin(t * 21)) * (math.sin(t * 5) > -.2)
        g.head.rotation_euler = (-.05 + .05 * sag, .04 * math.sin(t * 2), 1.12 * rd - .15 * (1 - rd) * (u > 1)); g.face.pose(look=(.5 * rd + (.06 if u > 1.8 else 0), -.12 * rd + .08 * (1 - rd)), blink=max(blink(t, (4.55, 6.15)), .4 * (u > 1.2) * (1 - rd)), wink=.5 * tw, brow=.5 * (1 - sag) - .1, sad=.2 + .4 * sag, smile=.6 - 1.1 * ease(u, .8, 1.1), open=.25 * ease(u, .8, 1) * (1 - ease(u, 1.6, 1.8)), wide=.5 * rd); sweat(g, t, .5)
        g.reach(1, (.3, -.08, .52), (0, -.3, -1), (1, 0, 0), True); h = world(g.root) @ Vector((-.3, -.1, .5)); g.reach(0, (-.3, -.08, .5), (0, -.3, -1), (-1, 0, 0), True); s.hang(h + Vector((0, 0, -.07)), .03 * math.sin(t * 3)); s.ten.location.z = max(.0, s.ten.location.z)
        s.lamp(s.l2, .16); z = ease(u, 1.9, 3.3); s.look((40.0 - .3 * z, -1.85 + .62 * z, 1.35 + .02 * z), (40.0 - .3 * z, .6, 1.24 + .1 * z), 25 + 4 * z, 0)
    def climb(s, t):
        g = s.c; i = max(k for k, c in enumerate(CUT) if t >= c[0]); t0, v, th, gran = CUT[i]; u = t - t0; n = 4.5 + v * u; ph = v * u * PI; y = 1.9 - n * places.STEP[0]; z = n * places.STEP[1]; m = -1 if i % 2 else 1; bob = abs(math.sin(ph)) * .03
        g.root.location = (50 - .1 * m, y, z + .03); g.root.rotation_euler = (0, 0, 0); drop = (.0, .03, .08, .16)[i]; T = lean(g, th + .05 * math.sin(ph * 2), .06 * math.sin(ph), drop - bob); st = places.STEP
        for k, q in enumerate((-1, 1)):
            a = ph + (PI if k else 0); f = math.cos(a); yy = f * .13 - .02; zz = max(0, -yy * .56) + max(0, math.sin(a)) * .1; kn = -.12 - .16 * max(0, math.sin(a)) - .5 * drop; bend(g.legs[k], [(q * .08, 0, .5 - drop), (q * .1, yy * .4 + kn, .34 + zz * .5 - drop * .4), (q * .1, yy * .8 + kn * .4, .19 + zz * .9), (q * .09, yy + .01, .08 + zz)], [1.1, 1, .95, .95]); g.shoes[k].location = (q * .09, yy, zz); g.shoes[k].rotation_euler = (0, 0, 0)
        if i < 3: g.reach(1, T @ Vector((.24, -.12, .5 + .03 * math.sin(ph))), (0, -.4, -1), (1, 0, 0), i == 0) if i < 2 else g.reach(1, (.15, -.3, .42), (-.1, -.5, -1), (0, -1, .3), False)
        else: g.reach(1, (.2, -.55 - .05 * math.sin(ph), .42), (0, -1, -.15), (0, 0, 1), False)
        hd = Vector((-.27, -.2 - .1 * i / 3, .52 + .02 * math.sin(ph))) if i < 3 else Vector((-.24, -.5 + .05 * math.sin(ph), .52)); g.reach(0, hd, (0, -.4, -1), (-1, 0, 0), True); s.hang(world(g.root) @ hd + Vector((0, 0, -.05)), .15 * math.sin(ph)); s.ten.location.z = max(s.ten.location.z, places.slope(s.ten.location.y - .09) + .02); s.load.sway((.05, .08, .1, .06)[i] * math.sin(ph + .5), .02 * math.sin(ph * 2))
        g.head.rotation_euler = (-th * .85 - .05 + .05 * math.sin(ph), .05 * math.sin(ph), .1 * math.sin(t * 2) + (.45 * ease(u, .45, .75) if gran else 0)); br = abs(math.sin(t * (6, 8, 9, 7)[i])); g.face.pose(look=((.5 * ease(u, .4, .6) if gran else 0), .05), blink=(0, .15, .3, .5)[i] * (0 if gran and u > .4 else 1), brow=(.2, .4, .6, .8)[i], sad=(0, .5, .9, 1.1)[i], smile=(.5, -.2, -.5, -.7)[i], open=(.05, .3, .5, .6)[i] * br + .08, wide=.6 * gran); sweat(g, t, (.2, .6, 1, 1)[i])
        if gran:
            b = s.gr; n2 = 1.5 + 6.2 * u; p2 = 6.2 * u * PI; y2 = 1.9 - n2 * st[0]; b.root.location = (50.52, y2, n2 * st[1] + .02 + .05 * abs(math.sin(p2))); b.root.rotation_euler = (0, 0, 0); b.trunk.rotation_euler = (.05, .05 * math.sin(p2), 0); b.head.rotation_euler = (-.05, .06 * math.sin(p2), -.5 * ease(u, .55, .75)); b.face.pose(look=(-.3, .1), blink=blink(u, (.3,)), brow=.5, smile=1.2, open=.3, wide=.3)
            for k, q in enumerate((-1, 1)): b.reach(k, (q * .3, -.12 + q * .14 * math.sin(p2), .62), (0, -1, -.1), (q, 0, 0), True); s.sh[k].location = (q * .1, .1 * q * math.sin(p2) - .05, 0)
        s.lamp(s.l3, .16, "#ffe8d0", (1, .92, .85, .8)[i]); F = s.l3[2][0]; F.location = (50 + .5 * m, y - 1.7, z + 1.25); F.rotation_euler = (Vector((50 - .1 * m, y, z + 1.1)) - F.location).to_track_quat('-Z', 'Y').to_euler(); s.look((50 + .35 * m, y - 1.75 - .1 * u, z + 1.55 - .25 * (i == 3)), (50 - .02 * m, y - .05, z + .98 - (.0, .03, .08, .18)[i]), 25, .05 * m)
    def deliver(s, t):
        g = s.c; g.root.location = (59.5, .28, 0); say2 = ease(t, 20.1, 20.35); cam = ease(t, TURN, TURN + .3) * (1 - say2); pop = t >= POP; q = ease(t, SHAKE - .1, SHAKE + .15) * (1 - ease(t, POP, POP + .08)); jo = ease(t, POP + .3, POP + .6); hug = ease(t, 20.3, 21.0); ring = ease(t, D + .1, D + .3) * (1 - ease(t, D + .75, D + 1.1)); g.root.rotation_euler = (0, 0, lerp(.62, .3, cam)); people.stand(g); [setattr(o, "rotation_euler", (0, 0, 0)) for o in g.shoes]; tired = 1 - ease(t, 19.2, 19.6); br = math.sin(t * 7) * .035 * tired; tr = .02 * math.sin(t * 43) * q; T = lean(g, .28 * tired + .08 + br, tr, .03 * tired + .02 * abs(math.sin(t * 20)) * q); s.load.sway(.02 * math.sin(t * 3) + .05 * math.sin(t * 40) * q)
        m = talk("courier", t); tw = (19.75 < t < 20.3) * abs(math.sin(t * 20)); mad = ease(t, 21.2, 21.7) * (1 - jo); g.head.rotation_euler = (-.22 * tired + .1 * cam + .12 * mad, .1 * math.sin(t * 37) * q - .12 * jo, -.62 * cam + .06 * math.sin(t * 2)); g.face.pose(look=(.15 * (1 - cam), .02 - .1 * mad), blink=max(blink(t, (14.1, 15.7, 17.4, 19.35, 21.1, 26.1)), .35 * tired * (t < OPEN), .4 * cam), wink=.5 * tw, brow=.6 * tired - 1.0 * mad + .4 * jo, sad=.9 * tired - 1.1 * mad, smile=-.5 * tired - .3 * cam + 1.2 * mad + 1.3 * jo, open=max(m * .9, .55 * q, .35 * jo, .3 * tired * abs(math.sin(t * 7)) * (t < 14.2)), wide=.2 + .8 * mad); sweat(g, t, 1 - .6 * jo)
        sk = .085 * math.sin(t * 46) * q; W = world(g.root); low = Vector((-.3, -.1, .5)); mid = Vector((0, -.35, .62 + sk)); b0 = Vector(low) - Vector((0, 0, .41)); base = b0.lerp(mid, hug); s.ten.location = W @ base; s.ten.location.z = max(s.ten.location.z, .0); s.ten.rotation_euler = (.12 * math.sin(t * 31) * q, .16 * math.sin(t * 27) * q, .9)
        g.reach(0, low.lerp(base + Vector((-.13, .0, .16)), hug) if hug < 1 else base + Vector((-.13, .0, .16)), Vector((0, -.3, -1)).lerp(Vector((.35, -.9, 0)), hug), Vector((-1, 0, 0)), hug < .5); r = Vector((.29, -.1, .55)).lerp(Vector((.3, -.45, 1.02)), ring).lerp(base + Vector((.13, .0, .13)), hug); g.reach(1, r, Vector((.05, -.35, -1)).lerp(Vector((.3, -1, .15)), ring).lerp(Vector((-.35, -.9, 0)), hug), (1, 0, 0), ring > .5)
        op = ease(t, OPEN, OPEN + .4); s.door.rotation_euler = (0, 0, -1.75 * op) if op else (0, 0, 0); s.door.location.y = 1.13; s.warm.data.energy = 26 * op; w = s.w; mc = talk("client", t); sc = ease(t, SHAKE + .3, SHAKE + .7); wet = ease(t, POP + .12, POP + .25); go = ease(t, OPEN + .1, OPEN + .5)
        w.root.location = (60.43, lerp(1.12, .86, go) + .06 * sc, .02); w.root.rotation_euler = (0, 0, -.4 + .2 * wet); w.trunk.location = (0, 0, .012 * math.sin(t * 3)); w.trunk.rotation_euler = (.03 - .14 * sc, .05 * math.sin(t * 3.4) * (1 - sc), 0); w.head.rotation_euler = (-.02 - .1 * sc + .06 * mc, .13 * math.sin(t * 3.1) * (1 - sc), .1 * math.sin(t * 2.2) * (1 - sc)); w.face.pose(look=(-.25 * (1 - wet), .12), blink=max(blink(t, (17.0, 18.1, 19.9, 21.4)), wet * (1 - ease(t, 25.3, 25.4)), blink(t, (26.0,))), brow=.5 + .7 * sc, sad=.1 + .6 * sc, smile=lerp(.9, -.4, sc), open=max(mc, .55 * sc * (1 - wet), .12 * (1 - sc)), wide=.3 + .7 * sc)
        wave = ease(t, 16.7, 17.0) * (1 - ease(t, 19.4, 19.9)); w.reach(1, Vector((.24, -.14, .62)).lerp(Vector((.27, -.26, 1.0 + .03 * math.sin(t * 9))), wave).lerp(Vector((.16, -.3, 1.02)), sc), Vector((-.8, -.5, -.2)).lerp(Vector((.35, -.35, 1)), max(wave, sc)), (0, -1, .2), False); w.reach(0, Vector((-.2, -.2, .64)).lerp(Vector((-.17, -.3, 1.0)), sc), Vector((.9, -.4, .1)).lerp(Vector((-.3, -.35, 1)), sc), (0, -1, .2), False)
        for i, (o, X, Z) in enumerate(w.wet): f = (max(0, t - POP - .2) * .35 + i * .3) % 1; zz = Z - .05 * f * f; q2 = w.face.S(X, zz); o.hide_render = not q2 or wet < .5; o.location = (X, (q2.y if q2 else 0) - .004, zz)
        if t < OPEN + .16: show(w.root, False)
        n = ease(t, OPEN + .1, OPEN + .36); n += .1 * math.sin(PI * clamp((t - OPEN - .3) / .2)); w.root.scale = (2 - n if n > .5 else 1.5, 1, n + .001)   # выпрыгивает в проём
        if pop:   # крышка улетела, фонтан
            u = t - POP; top = s.ten.location + Vector((0, 0, .28)); s.cap.location = (.3 * u, 0, 4.2 * u - 1.5 * u * u) if u < 1 else (0, 0, 9)
            for i, o in enumerate(s.foam):
                b = (i % 130) / 130 * 1.2; v = u - b
                if not 0 < v < 1.1: continue
                a = i * 2.4; sp = .25 + .35 * ((i * 7) % 11) / 11; aim = i % 3 != 0; vx, vy, vz = (1.0 + .45 * math.cos(a), .62 + .3 * math.sin(a), 2.4 + .7 * math.sin(i * 1.7)) if aim else (sp * math.cos(a), sp * math.sin(a), 3.2 + .8 * math.sin(i)); p = top + Vector((vx * v, vy * v, vz * v - 4.2 * v * v)); o.hide_render = p.z < .02; o.location = p; o.scale = [(.4 + .8 * ((i * 5) % 7) / 7)] * 3; o.scale.z *= 1.4
        k = ease(t, SHAKE, SHAKE + .5) * (1 - ease(t, POP + .2, POP + .8)); s.lamp(s.l4, lerp(.16, .06, k), "#ffe8d0", lerp(1, .6, k)); hit = .012 * math.sin(t * 60) * q + .03 * math.exp(-max(0, t - POP) * 6) * math.sin(t * 80) * pop
        e = keys(t, [(D, (59.95, -1.9, 1.3)), (OPEN, (60.0, -1.75, 1.3)), (TURN - .05, (60.02, -1.68, 1.3)), (TURN + .75, (59.62, -1.12, 1.33)), (20.6, (59.65, -1.15, 1.3)), (22.3, (59.98, -1.6, 1.2)), (POP, (59.98, -1.35, 1.2)), (POP + .5, (60, -1.75, 1.3)), (END, (60, -1.65, 1.3))]); l = keys(t, [(D, (59.9, .5, 1.12)), (TURN - .05, (59.98, .5, 1.14)), (TURN + .75, (59.52, .3, 1.3)), (20.6, (59.54, .3, 1.28)), (22.3, (59.93, .4, 1.1)), (POP, (59.93, .4, 1.08)), (END, (59.98, .5, 1.16))]); s.look(Vector(e) + Vector((hit, 0, hit)), l, 25, .05 * math.sin(t * 9) * q)
