"""Курьер едет по новогодней улице. Четыре плана: сзади | сбоку, мимо витрин | в лицо | подъём камеры к ёлке."""
from kit import *
import kitchen, cast, gear, random
from cast import lean
from shots import blink
from town import Town, bulbs, light, text
END = 11.; CUT = (0., 2.8, 5.3, 7.9, END); V = 3.1
class Show:
    def __init__(s):
        kitchen.common(); s.town = Town(); s.c = cast.courier(); s.load = gear.Load(s.c.trunk); s.bike = gear.Bike(); s.ten = gear.bottle(); M = s.town.mixb
        for i, (e, n) in enumerate(zip(s.load.lay, (4, 3, 2))):   # гирлянда на бутылях
            w = n * .182 / 2 + .02; k = 7 + n * 2; pts = [(w * math.cos(a) * 1.02, .1 * math.sin(a), .1 + .13 * (j / k)) for j in range(k) for a in [2 * PI * j / k]]; wire = tube(k, .004, mat("#12301c", .6), e); bend(wire, pts); [bulbs(pts[j::5], .017, M[j], e) for j in range(5)]
        s.gl = light("POINT", (0, .26, .95), "#ffc070", 5, .12, None, s.load.g); s.head = light("SPOT", (0, -.5, .8), "#ffe6b8", 90, .04, (PI / 2 - .32, 0, PI), s.bike.g); s.head.data.spot_size = 1.1; s.head.data.spot_blend = .6; obj(blob([(0, 0, 0, .03, .015, .03)], .005, 2), mat("#ff2010", .4, emit=12), s.bike.g, (0, .285, .668)); s.key = light("AREA", (0, 0, 0), "#ffe4c8", 0, (1.2, 1.2))
        tx = text(s.load.g, 'С НОВЫМ\nГОДОМ!', (0, .168, .25), .056, mat('#b3261e', .6)); tx.rotation_euler = (PI / 2, 0, PI); tx.data.extrude = 0; q = random.Random(2); fl = [mat("#ffffff", .6, emit=.9)]; s.flakes = [(obj(kitchen.FLAKE[0].copy(), fl[0]), q.uniform(-4.5, 4.5), q.uniform(-14, 5), q.uniform(0, 6), q.uniform(.5, 1.), q.uniform(.007, .016)) for _ in range(420)]
        c = bpy.data.cameras.new("c"); s.cam = link(bpy.data.objects.new("c", c)); bpy.context.scene.camera = s.cam; c.sensor_fit = "VERTICAL"; c.sensor_height = 36; c.dof.use_dof = True
        w = bpy.context.scene.world.node_tree.nodes["Background"].inputs; w[0].default_value = (*hexc("#1a3480"), 1); w[1].default_value = .3
    def look(s, eye, to, lens, focus, f=2.2, roll=0.): s.cam.location = eye; q = (Vector(to) - Vector(eye)).to_track_quat("-Z", "Y"); s.cam.rotation_mode = "QUATERNION"; s.cam.rotation_quaternion = q @ Quaternion((0, 0, 1), roll); s.cam.data.lens = lens; s.cam.data.dof.focus_distance = focus; s.cam.data.dof.aperture_fstop = f
    def pose(s, t):
        g = s.c; y = 2.6 - V * t; x = .1 + .22 * math.sin(t * 1.3); wob = .06 * math.sin(t * 4.2); M = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(.07 * math.cos(t * 1.3), 4, "Z") @ Matrix.Rotation(wob * .7, 4, "Y"); s.bike.g.location = M.to_translation(); s.bike.g.rotation_euler = M.to_euler(); N = M @ Matrix.Translation((0, .12, .2)); g.root.location = N.to_translation(); g.root.rotation_euler = N.to_euler()
        for w in s.bike.w: w.rotation_euler = (V * t / .25, 0, 0)
        ph = t * 8; s.bike.cr.rotation_euler = (ph, 0, 0); lean(g, .28 + .05 * math.sin(ph), wob, 0)
        for i, q in enumerate((-1, 1)):
            f = Vector((q * .1, -.02 + .1 * q * math.cos(ph), .05 + .1 * q * math.sin(ph))); bend(g.legs[i], [(q * .08, .02, .5), (q * .11, -.2, .43 + (f.z - .05) * .6), (q * .11, -.17 + f.y * .4, .28 + (f.z - .05) * .8), (q * .1, f.y, f.z + .09)], [1.1, 1, .95, .9]); g.shoes[i].location = f; g.reach(i, (q * .2, -.38, .71), (0, -1, -.1), (0, 0, 1), True, (q, .1, -.5))
        s.load.sway(-.11 * math.sin(t * 4.2 - .6), .03 * math.sin(t * 7)); h = M @ Vector((-.27, -.3, .86)); sw = .22 * math.sin(t * 4.2); s.ten.location = h - Vector((.34 * math.sin(sw), 0, .34 * math.cos(sw))); s.ten.rotation_euler = (0, sw, .4)
        up = ease(t, 6., 6.4) * (1 - ease(t, 7.1, 7.5)); g.head.rotation_euler = (-.24 - .16 * up, -wob, .22 * math.sin(t * 1.7) + .3 * up); g.face.pose(look=(.3 * up, .1 + .25 * up), blink=blink(t, (3.7, 5.8, 7.6)), brow=.35 + .5 * up, sad=.05, smile=.85, open=.12 + .4 * up, wide=.25 + .5 * up); [setattr(o, "hide_render", True) for o, *_ in g.drops]
        for o, X, Y, Z, v, r in s.flakes: o.location = (X + .3 * math.sin(t * .8 + Y * 5), y + Y, (Z - v * t) % 6); o.scale = [r] * 3
        if t < CUT[1]: k = ease(t, -1, 3.8); s.key.data.energy = 9; s.key.location = (x - 1.6, y + 2.4, 2.4); eye = (lerp(-1.25, .75, k), y + lerp(3.1, 3.5, k), lerp(.42, .7, k)); to = (x + .02, y - .6, 1.13)
        elif t < CUT[2]: k = (t - CUT[1]) / (CUT[2] - CUT[1]); s.key.data.energy = 30; s.key.location = (x - 1.6, y - 1.6, 2.2); eye = (-1.72, y + .5 - .9 * k, .95); to = (x + .3, y - .12 - .1 * k, 1.2)
        elif t < CUT[3]: k = (t - CUT[2]) / (CUT[3] - CUT[2]); s.key.data.energy = 42; s.key.location = (x + 1.3, y - 2.2, 1.9); eye = (x - .55 + .5 * k, y - 2.75 + .35 * k, .72); to = (x, y, 1.2)
        else: k = ease(t, CUT[3] - .2, END + .3); s.key.data.energy = 9; s.key.location = (x - 1.6, y + 2.4, 2.4); eye = (lerp(1.0, .2, k), y + lerp(2.6, 6.2, k), lerp(.3, 3.6, k)); to = (0, y - lerp(1, 12, k), lerp(1., 2.6, k))
        s.key.rotation_euler = (Vector((x, y, 1.1)) - s.key.location).to_track_quat("-Z", "Y").to_euler(); foc = (Vector(eye) - Vector((x, y, 1))).length; s.look(eye, to, 27 if t < CUT[1] else 23 if t < CUT[2] else 34 if t < CUT[3] else 25, foc, .55 if CUT[2] <= t < CUT[3] else 3., .015 * math.sin(t * 2))
