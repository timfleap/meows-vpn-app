"""Сцена: герои, склад, арена, камера, свет, пыль."""
from kit import *
import kitchen, magic, crew, depot, arena
from people import stand
class Stage:
    def __init__(s):
        kitchen.common(); s.dep, s.tables, s.lamps, _ = depot.depot(); s.ar = arena.Arena(); s.big = depot.tyazh(); s.mag = magic.Magic(6, 90)
        s.U = crew.courier("green", balaclava=True); s.B = crew.courier("black", "#f0c0a0", "#4a5a6a", "#3a2a20", 1.0, stubble=.4); s.G = crew.courier("green", "#edb894", "#4a7a4a", "#6a4a2c", 1.1, hat="#4c5238", stubble=.2)
        s.phone = empty(); box((.1, .012, .19), (0, 0, 0), mat("#15161a", .3, coat=.6), s.phone, .006); box((.088, .004, .172), (0, .008, 0), mat("#cfe6ff", .4, emit=2.5), s.phone, 0)
        puff = blob([(0, 0, 0, 1, 1, .8), (.7, .2, .1, .6, .6, .5), (-.6, -.2, .1, .7, .6, .6)], .12, 4); s.puffs = [obj(puff, mat("#e9e2d4", .95)) for _ in range(54)]
        c = bpy.data.cameras.new("c"); s.cam = link(bpy.data.objects.new("c", c)); bpy.context.scene.camera = s.cam; c.sensor_fit = "VERTICAL"; c.sensor_height = 36
    def look(s, eye, to, lens, roll=0.): s.cam.location = eye; q = (Vector(to) - Vector(eye)).to_track_quat("-Z", "Y"); s.cam.rotation_mode = "QUATERNION"; s.cam.rotation_quaternion = q @ Quaternion((0, 0, 1), roll); s.cam.data.lens = lens
    def light(s, neon):
        for o, e in s.lamps: o.data.energy = 0 if neon else e
        if not neon:
            for o in s.ar.L: o.data.energy = 0
        w = bpy.context.scene.world.node_tree.nodes["Background"].inputs; w[0].default_value = (*hexc("#5a4fd0" if neon else "#fff0dc"), 1); w[1].default_value = .1 if neon else .3
    def shake(s, t, at, k): h = t - at; e = k * math.exp(-h * 7) if h > 0 else 0; return Vector((e * math.sin(h * 70), 0, e * math.cos(h * 83)))
    def idle(s, g, at, t, yaw=0.):   # стоит и дышит, руки опущены
        g.root.location = at; g.root.rotation_euler = (0, 0, yaw); stand(g); g.trunk.location = (0, 0, .007 * math.sin(t * 2.6)); g.trunk.rotation_euler = (0, .02 * math.sin(t * 1.9), 0); g.head.rotation_euler = (0, .05 * math.sin(t * 2.1), .06 * math.sin(t * 1.3)); [g.reach(i, (e * .29, -.05, .51), (0, -.2, -1), (e, 0, 0), True) for i, e in ((0, -1), (1, 1))]
    def dust(s, u):   # облачка из-под упавшего тяжа
        for i, o in enumerate(s.puffs):
            a = i * 2.4; v = (i * 7 % 11) / 11; k = 1 - math.exp(-max(0, u) * (4 + 3 * v)); o.hide_render = not 0 < u < .75; o.location = (math.cos(a) * (.35 + (.5 + .5 * v) * k), .3 + math.sin(a) * (.3 + (.4 + .4 * v) * k), .03 + (.05 + .28 * (1 - v)) * k); o.scale = [max(.001, (.02 + (.02 + .035 * (1 - v)) * k) * (1 - clamp(u / .75)) ** .6)] * 3
