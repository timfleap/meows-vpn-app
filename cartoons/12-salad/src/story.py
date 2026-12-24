"""Режиссура: крадётся | лазеры | холодильник | папа. Время в секундах."""
import json, os
from kit import *
import kitchen, people, magic, heist
from shots import blink, keys
A, B, C, E, END = 0., 3.4, 7.8, 16.3, 20.6
GR = 11.6   # появляется бабушка
VOICE = json.load(open(os.path.join(os.path.dirname(__file__), "../out/voice.json")))
def talk(who, t): v = VOICE[who]; i = int(t * 24); return v[i] if 0 <= i < len(v) else 0.
class Show:
    def __init__(s):
        kitchen.common(); s.hall = kitchen.hallway(); s.lights = [o for o in bpy.data.objects if o.type == "LIGHT"]; s.boy, s.gran, s.dad = people.boy(), people.grandma(), heist.dad(); s.fr, s.las, s.mag = heist.Fridge(), heist.Lasers(), magic.Magic(7, 90); s.spoon = heist.spoon(None); s.sp2 = heist.spoon(None); s.bowl2 = empty(); heist.salad(s.bowl2, .35, 5)
        L = kitchen.light; s.moon = L("AREA", (8.2, -1.6, 2.6), (10, .3, .9), 0, "#5f8dff", 1.4); s.back = L("AREA", (10, 1.55, 1.7), (10, 0, .9), 0, "#ffc070", .7); s.red = L("AREA", (10.6, -1.7, 2.4), (10, .4, 1), 0, "#ff1626", .9); s.gold = L("AREA", (10, -.75, 1.86), (10, .5, 1.2), 0, "#ffc65a", .5); s.gold2 = L("AREA", (10, -1.2, .95), (10, .5, 1.3), 0, "#ffd98a", .5); s.floor = L("AREA", (9.75, -1.0, 1.5), (8.8, .3, .7), 0, "#ffd08a", .5)
        c = bpy.data.cameras.new("c"); s.cam = link(bpy.data.objects.new("c", c)); bpy.context.scene.camera = s.cam; c.sensor_fit = "VERTICAL"; c.sensor_height = 36
    def look(s, eye, to, lens, roll=0.): s.cam.location = eye; q = (Vector(to) - Vector(eye)).to_track_quat("-Z", "Y"); s.cam.rotation_mode = "QUATERNION"; s.cam.rotation_quaternion = q @ Quaternion((0, 0, 1), roll); s.cam.data.lens = lens
    def lamp(s, hall=0., moon=0., back=0., red=0., gold=0., gold2=0., floor=0., world=.04):
        for o, e in zip(s.lights, (100, 40, 45)): o.data.energy = e * hall
        for o, e in ((s.moon, moon), (s.back, back), (s.red, red), (s.gold, gold), (s.gold2, gold2), (s.floor, floor)): o.data.energy = e
        w = bpy.context.scene.world.node_tree.nodes["Background"].inputs; w[1].default_value = world; w[0].default_value = (*hexc("#7f9fff"), 1)
    def pose(s, t):
        a, b, c, e = t < B, B <= t < C, C <= t < E, t >= E
        for o, on in ((s.boy.root, not e), (s.gran.root, c and t > GR - .1), (s.dad.root, e), (s.fr.g, c), (s.las.g, b), (s.spoon, c), (s.sp2, e), (s.bowl2, e)): show(o, on)
        k = ease(t, C + .5, C + 1.3) * (1 - ease(t, GR - .1, GR + .15)) if c else 0; s.mag.pose(t, k, 0, (10, -.68, .9))
        if not c: [setattr(o, "hide_render", True) for o, *_ in s.mag.sp]
        [setattr(q, 'hide_render', True) for q in s.dad.slv]; (s.sneak if a else s.laser if b else s.open if c else s.caught)(t)
    def sneak(s, t):
        g = s.boy; ph = t * 5.2; y = lerp(1.35, .2, clamp(t / 3.2)); g.root.location = (10, y, 0); g.root.rotation_euler = (0, 0, 0); w = 1 - ease(t, 2.9, 3.2); people.stand(g, ph, w * 1.25); up = abs(math.sin(ph)) * .03 * w
        g.trunk.location = (0, -.03, up - .02); g.trunk.rotation_euler = (.14, math.sin(ph) * .07, 0); lk = math.sin(t * 2.7); g.head.rotation_euler = (-.1, 0, .5 * lk); g.face.pose(look=(.5 * math.sin(t * 2.7 + .5), 0), blink=blink(t, (1.15, 2.6)), brow=.5, sad=.4, smile=.1, wide=.7)
        for i, q in enumerate((-1, 1)): z = .8 + .06 * math.sin(ph + i * PI); g.reach(i, (q * .15, -.3, z), (0, -.35, -1), (0, -1, .3), False, (q * 1.2, .1, -.3))
        s.lamp(0, 62, 80, world=.05); z = ease(t, 0, 3.4); s.look((10 - .25 + .2 * z, -2.0 + .3 * z, .75), (10, .2, .92), 27, .03 * math.sin(t * 1.3))
    def laser(s, t):
        g = s.boy; u = t - B; s.las.pose(t); s.red.location = (10.6, -1.7, 2.4); x = keys(u, [(0, (-1.35,)), (.8, (-1.1,)), (2.35, (.32,)), (2.6, (.36,)), (3.1, (.98,)), (5, (.98,))])[0]; lim = ease(u, .35, .8) * (1 - ease(u, 2.3, 2.6)); j = clamp((u - 2.6) / .5); hop = 4 * j * (1 - j) * .34; end = ease(u, 3.2, 3.5); ph = u * 11 * (1 - end)
        g.root.location = (10 + x, .1, hop); g.root.rotation_euler = (0, 0, lerp(1.15, .15, end)); th = -1.36 * lim; P = Vector((0, 0, .5)); R = Euler((th, 0, 0)).to_matrix(); drop = .17 * lim; g.trunk.rotation_euler = (th, 0, 0); g.trunk.location = P - R @ P + Vector((0, 0, -drop))
        for i, q in enumerate((-1, 1)):
            a = ph + (PI if i else 0); yy = math.cos(a) * .1 * (1 - end) * (1 - hop * 2.5); zz = max(0, math.sin(a)) * .05 * (hop < .01) * (1 - end); kn = .2 * lim + .22 * hop / .34; bend(g.legs[i], [(q * .08, 0, .5 - drop), (q * .09, yy * .4 - kn, .34 - drop * .4 + .1 * hop), (q * .09, yy * .8 - kn * .5, .2 + zz + .2 * hop), (q * .09, yy + .01, .08 + zz + .25 * hop)], [1.1, 1, .95, .95]); g.shoes[i].location = (q * .09, yy, zz + .25 * hop)
        T = Matrix.LocRotScale(g.trunk.location, g.trunk.rotation_euler, None); wob = .06 * math.sin(t * 13) * lim; wipe = ease(u, 3.4, 3.65)
        for i, q in enumerate((-1, 1)):
            v = Vector((q * .5, -.12, .86 + q * wob + .2 * hop)); v = v.lerp(Vector((.05 + .07 * math.sin(t * 10), -.27, 1.53)), wipe) if i else v.lerp(Vector((-.24, -.05, .55)), wipe); g.reach(i, T @ v, T.to_3x3() @ (Vector((q, -.2, .2)).lerp(Vector((-1, -.1, .3)) if i else Vector((0, -.2, -1)), wipe)), (0, 0, 1), False)
        g.head.rotation_euler = (.55 * lim, 0, -.35 * lim); g.face.pose(look=(.3 * lim, .35 * lim), blink=max(blink(u, (.5, 2.5)), .9 * wipe * (u < 3.95)), brow=.6 + .4 * lim, sad=.7, smile=lerp(-.5, .5, wipe), open=.35 * lim + .4 * wipe, wide=.8 * (1 - wipe))
        s.lamp(0, 26, 12, 22, world=.05); z = u / 4.4; s.look((10 - .6 + .95 * z, -2.4 + .25 * z, .98), (10 + x * .7, .15, .84), 27, -.05 + .08 * z)
    def open(s, t):
        g = s.boy; u = t - C; op = ease(u, .1, .75); sway = math.sin(t * 2.2); s.fr.door.rotation_euler = (0, 0, -1.95 * op); on = ease(u, .15, .5); al = ease(t, GR - .05, GR + .1); y = lerp(1.2, .22, ease(u, .3, 1.1)); g.root.location = (10 - .27 * al, y, .02); g.root.rotation_euler = (0, 0, 0); people.stand(g); duck = ease(t, GR, GR + .18) * (1 - .8 * ease(t, 13.95, 14.2)); say = ease(t, 14.0, 14.25)
        g.trunk.location = (0, 0, -.07 * duck + .006 * math.sin(t * 3)); g.trunk.rotation_euler = (.1 * (1 - say), .03 * sway, .12 * say); m = talk("boy", t); aw = ease(u, .7, 1.1) * (1 - al)
        g.head.rotation_euler = (.06 * aw + .1 * duck - .05 * say, .1 * sway * aw, .3 * al * (1 - say) - .28 * say); g.face.pose(look=(.45 * al * (1 - say) - .3 * say, lerp(0, .4, aw) * (1 - al)), blink=blink(t, (9.2, 11.2, 13.4, 15.6)), brow=.9 * aw + .8 * duck - .6 * say, sad=.5 * aw + .9 * duck - .7 * say, smile=.7 * aw - .4 * al, open=max(.32 * aw * (t < 9.3 or t > 11.2), m * .9, .35 * duck * (t < GR + 1)), wide=1)
        r = keys(t, [(C, (.2, -.1, .6)), (9.2, (.2, -.1, .6)), (9.7, (.3, -.3, 1.14)), (10.7, (.3, -.32, 1.16)), (11.5, (.22, -.42, 1.13)), (GR + .15, (.27, -.2, 1.0)), (END, (.27, -.2, 1.0))]); g.reach(1, r, (-.35, -.9, -.05), (0, 0, 1), True, (.9, .3, -.6)); w = g.root.matrix_basis; w = Matrix.LocRotScale(g.root.location, None, None); h = w @ Vector(r); d = Vector((-.45, -.85, -.12 - .5 * ease(t, 10.8, 11.4) * (1 - al))).normalized(); s.spoon.location = h + d * .03; s.spoon.rotation_mode = "QUATERNION"; s.spoon.rotation_quaternion = d.to_track_quat("X", "Z")
        l = Vector((-.27, -.12, .6)).lerp(Vector((-.42, -.2, .98 + .03 * math.sin(t * 16))), say); g.reach(0, l, Vector((0, -.4, -1)).lerp(Vector((-1, -.1, .1)), say), Vector((-1, 0, 0)).lerp(Vector((0, 0, 1)), say), False)
        b = s.gran; pop = ease(t, GR - .1, GR + .12); ov = .06 * math.sin(clamp((t - GR - .05) / .3) * PI); m = talk("gran", t); b.root.location = (10.37, .6, lerp(-1.6, .1, pop) + ov); b.root.rotation_euler = (0, 0, -.35); b.trunk.location = (0, 0, .015 * m); b.trunk.rotation_euler = (.1 + .06 * m, 0, 0); guilt = ease(t, 15.55, 15.85); b.head.rotation_euler = (.12, -.1 + .08 * math.sin(t * 7) * m, -.12 - .35 * guilt); b.face.pose(look=(-.3 - .2 * guilt, .1), blink=blink(t, (13.7, 15.6)), brow=-1.1 + 2 * guilt, sad=-1.0 * (1 - guilt), smile=-.5 * (1 - guilt), open=max(m, .2 * guilt), wide=.7)
        b.reach(1, (.27, -.3, .72), (-.5, -.8, -.2), (0, 0, 1), True); f = .06 * math.sin(t * 15) * (m > .05); b.reach(0, (-.27, -.3, 1.0 + f), (-.35, -.3, 1), (0, -1, .2), False)
        fl = al * (.55 + .45 * math.sin((t - GR) * 13)) * (1 - ease(t, 13.9, 14.3)); s.red.location = (10.2, -.5, 1.6); s.lamp(.12 * al, 16, 14, 21 * fl, on * lerp(28, 15, al), on * lerp(4, 5, al), world=.05); hit = .02 * math.exp(-max(0, t - GR) * 6) * math.sin(t * 80) * (t > GR); z = ease(t, C, GR); s.look((10 + hit + .03 * sway, -1.72 + .12 * z - .1 * al, 1.2 + hit), (10 + .07 * al, .2, 1.17), 25 + 2 * z - 2 * al, .03 * sway * (1 - al))
    def caught(s, t):
        d = s.dad; u = t - E; m = talk("dad", t); d.root.location = (8.98, .2, -.33); d.root.rotation_euler = (0, 0, .22); munch = .22 * abs(math.sin(t * 9)) * (m < .05) * (u < 3.9); d.trunk.location = (0, 0, .006 * math.sin(t * 2.4)); d.trunk.rotation_euler = (.04, .02 * math.sin(t * 1.4), 0); shift = keys(u, [(0, (.45,)), (.5, (.45,)), (.75, (-.4,)), (1.7, (-.4,)), (1.95, (.4,)), (2.5, (.4,)), (2.75, (0,)), (9, (0,))])[0]
        d.head.rotation_euler = (.04 - .05 * m, .05 * math.sin(t * 2), .3 * shift); eat = ease(u, 3.75, 4.05); d.face.pose(look=(.8 * shift, 0), blink=blink(u, (.62, 1.85, 2.65, 3.6)), brow=.9, sad=.9, smile=.05, open=max(m, munch, .6 * eat), wide=.7)
        W = Matrix.LocRotScale(d.root.location, d.root.rotation_euler, None); s.bowl2.location = W @ Vector((-.02, -.47, .56)); s.bowl2.rotation_euler = (.12, 0, .3); d.reach(0, (-.23, -.44, .62), (.5, -.85, .1), (-.6, 0, .8), False, (-1, .2, -.6)); p = Vector((.29, -.42, .86 + .01 * math.sin(t * 5))).lerp(Vector((.2, -.43, 1.12)), eat); d.reach(1, p, (-.8, -.4, .1), (0, 0, 1), True, (1, .2, -.7)); e = W.to_3x3() @ Vector((-.95, -.1, .12)).normalized(); s.sp2.location = W @ p + e * .03; s.sp2.rotation_mode = "QUATERNION"; s.sp2.rotation_quaternion = e.to_track_quat("X", "Z")
        s.lamp(.16, 14, 10, 0, 0, 0, 34 * ease(u, 0, .12), world=.06); z = ease(u, 0, 4.2); s.look((9.1, -1.55 + .28 * z, .82), (9.0, .1, .72), 27, 0)
