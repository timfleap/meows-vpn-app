"""Режиссура: что делают герои и камера в каждую секунду."""
from kit import *
import kitchen, people, food, magic
A, B, C, END = 0., 4.2, 12.8, 16.2   # внук просит | бабушка готовит | гора еды
TOSS = (9.3, 11.0)
def blink(t, at): return max([0] + [1 - abs(t - q) / .09 for q in at if abs(t - q) < .09])
def keys(t, K):   # [(время, значения…)] с мягким ходом
    if t <= K[0][0]: return K[0][1]
    for (a, p), (b, q) in zip(K, K[1:]):
        if t <= b: k = ease(t, a, b); return tuple(lerp(x, y, k) for x, y in zip(p, q))
    return K[-1][1]
class Show:
    def __init__(s, only=None):
        kitchen.common(); s.kit, s.rings, s.warm, s.neon = kitchen.kitchen(); s.hall = kitchen.hallway(); s.tab = kitchen.table(); s.gran, s.boy = people.grandma(), people.boy(); s.pan = food.Pan(None); s.mag = magic.Magic()
        s.spat = empty(); w = mat("#c98d4e", .5, bump=.2, scale=30); t = tube(3, .011, w, s.spat); bend(t, [(0, 0, 0), (0, 0, .17), (0, 0, .36)]); box((.075, .014, .1), (0, 0, -.03), w, s.spat, .006)
        s.feast = empty(None, (20, -.12, .745)); s.pie, s.pm = food.feast(s.feast); s.last = obj(s.pie, s.pm); c = bpy.data.cameras.new("c"); s.cam = link(bpy.data.objects.new("c", c)); bpy.context.scene.camera = s.cam; c.sensor_fit = "VERTICAL"; c.sensor_height = 36
    def look(s, eye, to, lens, roll=0.): s.cam.location = eye; q = (Vector(to) - Vector(eye)).to_track_quat("-Z", "Y"); s.cam.rotation_mode = "QUATERNION"; s.cam.rotation_quaternion = q @ Quaternion((0, 0, 1), roll); s.cam.data.lens = lens
    def pose(s, t):
        a, b, c = t < B, B <= t < C, t >= C
        for o, on in ((s.hall, a), (s.kit, b), (s.tab, c), (s.feast, c), (s.last, c), (s.pan.g, b), (s.spat, b), (s.gran.root, b or c), (s.boy.root, a or c)): show(o, on)
        if not b: s.mag.pose(t, 0, 0, (0, 0, 0)); [setattr(o, "hide_render", True) for o, *_ in s.mag.sp]
        (s.ask if a else s.cook if b else s.eat)(t)
    def ask(s, t):
        g = s.boy; w = 1 - ease(t, 1.0, 1.5); ph = t * 9.5; y = lerp(1.25, .05, clamp(t / 1.35) ** .85); g.root.location = (10, y, 0); people.stand(g, ph, w); bob = abs(math.sin(ph)) * .025 * w; br = math.sin(t * 2.4) * .006
        g.trunk.location = (0, 0, bob + br); g.trunk.rotation_euler = (.05 * w, math.sin(ph) * .05 * w + .03 * math.sin(t * 1.9), 0); no = ease(t, 1.5, 1.7) * (1 - ease(t, 2.7, 2.95)); glance = ease(t, 3.35, 3.6)
        g.head.rotation_euler = (-.1 + .05 * math.sin(t * 2.2), .07 * math.sin(t * 1.7), .3 * math.sin((t - 1.5) * 13) * no + .62 * glance)
        g.face.pose(look=(-.25 * math.sin((t - 1.5) * 13) * no + .5 * glance, -.1), blink=blink(t, (.7, 2.85, 3.38)), brow=.25 + .5 * no + .7 * glance, sad=.8 * (1 - glance), smile=-.1 - .2 * glance, open=.4 * no * abs(math.sin(t * 11)) + .3 * ease(t, 3.55, 3.75), wide=.5 * glance)
        pat = ease(t, 2.6, 2.9); q = math.sin(t * 9) * .03 * pat; sw = math.sin(ph) * .16 * w; k = ease(t, 1.1, 1.5); wv = math.sin((t - 1.5) * 13) * .07 * no
        r = Vector((.24, -.02 + sw, .5)).lerp(Vector((.34 + wv, -.25, .82)), k * (1 - pat)); r = r.lerp(Vector((.06, -.22, .72 + q)), pat); g.reach(1, r, Vector((0, -.3, -1)).lerp(Vector((.3, -.25, 1)), k * (1 - pat)).lerp(Vector((-1, -.12, 0)), pat), Vector((1, 0, 0)).lerp(Vector((0, -1, .3)), max(k, pat)), False)
        l = Vector((-.24, -.02 - sw, .5)).lerp(Vector((-.34 - wv, -.25, .82)), k * (1 - pat * .9)); g.reach(0, l, Vector((0, -.3, -1)).lerp(Vector((-.3, -.25, 1)), k * (1 - pat)), Vector((-1, 0, 0)).lerp(Vector((0, -1, .3)), k), False)
        z = ease(t, 0, 3.6); s.look((10 - .1 + .12 * z, -2.35 + .5 * z, 1.12), (10, .1, .93 + .05 * z), 27, .02 * math.sin(t))
    def cook(s, t):
        g = s.gran; g.root.location = (0, .64, 0); u = t - B; T0, T1 = TOSS; m = ease(t, B + .25, B + 1.1) * (1 - ease(t, 11.1, 11.7)); far = ease(t, 6.3, 7.9); air = clamp((t - T0) / (T1 - T0)); fly = 0 < air < 1; k = lerp(air, .5 + (air - .5) ** 3 * 4, .6) if fly else air   # в верхней точке время замирает
        dip = -.05 * ease(t, T0 - .45, T0 - .15) * (1 - ease(t, T0 - .1, T0 + .05)) + .13 * ease(t, T0 - .12, T0 + .08) * (1 - ease(t, T0 + .1, T0 + .45)) - .035 * math.exp(-((t - T1 - .05) / .08) ** 2); shake = .012 * math.sin(t * 17) * (1 - ease(t, 8.6, 8.9)); tilt = .16 * ease(t, 11.7, 12.1)
        px = Vector((shake * far, -.02 + .012 * math.sin(t * 13) * far, kitchen.TOP + .012 + max(0, dip) + .05 * tilt / .16)) + Vector((0, 0, min(0, dip) * 0)); s.pan.g.location = px; s.pan.g.rotation_euler = (tilt * 1.7, -.25 * max(0, dip) / .13, 0); spin = 2.6 * u * u / (1 + .25 * u) * .6; s.pan.pose(t, spin, k if fly else 0, m * (t < T0) + .4 * math.exp(-abs(t - T1) * 6) * (t >= T1))
        for r in s.rings: r.hide_render = t > 11.8
        sq = min(0, dip); g.trunk.location = (0, 0, sq + .008 * math.sin(t * 6)); g.trunk.rotation_euler = (.1 * (1 - air) * ease(t, 5.8, 7), .05 * math.sin(t * 4.4) * m, .06 * math.sin(t * 2.2) * m); up = ease(t, T0, T0 + .25) * (1 - ease(t, T1 - .35, T1)); win = ease(t, 11.6, 11.9)
        g.head.rotation_euler = (lerp(.3 - .62 * up, .02, win) , .12 * math.sin(t * 4.4 + 1) * (1 - win) + .16 * win, .12 * math.sin(t * 2.3) * (1 - win)); g.face.pose(look=(.25 * math.sin(t * 2.6) * (1 - win), lerp(.35, -.45, up) * (1 - win) + .02), blink=blink(t, (6.9, 8.4, 11.55)), wink=ease(t, 12.0, 12.1) * (1 - ease(t, 12.5, 12.62)), brow=.3 + .8 * up + .5 * win, smile=.8 + .4 * win, open=.75 * up + .3 * m * (1 - up) + .5 * win, wide=.7 * up)
        inv = lambda p: Vector(p) - Vector(g.root.location); hold = px + Vector((-.45, .155, .095 + .1 * max(0, dip) / .13)); g.reach(0, inv(hold + Vector((-.05, .04, .0))), (.75, -.55, -.05), (0, 0, 1), True, (-.9, .3, -.5))
        a = t * 9.5; st = 1 - ease(t, T0 - .5, T0 - .2); tip = Vector((.1 * math.cos(a), -.02 + .1 * math.sin(a), kitchen.TOP + .09)); grip = Vector((.24 + .04 * math.cos(a), .2 + .04 * math.sin(a), kitchen.TOP + .36)); hi = Vector((.5 + .03 * math.sin(t * 9), .32, 1.28 + .03 * math.sin(t * 6))); grip = grip.lerp(hi, 1 - st); ax = ((grip - tip).normalized()).lerp(Vector((.25, -.1, 1)), 1 - st).normalized()
        ax = ax if st > .5 else Vector((.25, -.1, 1)).normalized().lerp(ax, st * 2 * 0 + st).normalized(); s.spat.location = grip - ax * .27 if st < .99 else tip; s.spat.rotation_mode = "QUATERNION"; s.spat.rotation_quaternion = ax.to_track_quat("Z", "Y"); g.reach(1, inv(grip + Vector((.05, .05, -.005))), Vector((-.6, -.75, .1)), ax, True, (.9, .3, -.5))
        for l, e in zip(s.warm, (95, 60, 35)): l.data.energy = e * lerp(1, .16, m)
        pul = .85 + .15 * math.sin(t * 13); [setattr(l.data, "energy", e * m * pul) for l, e in zip(s.neon, (48, 55, 40, 7))]; s.mag.pose(t, m, far, (0, 0, kitchen.TOP)); bpy.context.scene.world.node_tree.nodes["Background"].inputs[1].default_value = lerp(.22, .07, m)
        e = keys(t, [(B, (.0, -.22, 1.46)), (6.0, (-.08, -.42, 1.5)), (7.5, (-.46, -1.02, 1.36)), (9.0, (.42, -1.15, 1.3)), (9.9, (.2, -1.5, 1.02)), (11.0, (-.16, -1.35, 1.2)), (12.0, (0, -1.18, 1.42)), (C, (0, -1.08, 1.4))]); l = keys(t, [(B, (0, -.03, .8)), (6.0, (0, .0, .82)), (7.5, (0, .3, 1.08)), (9.0, (0, .3, 1.08)), (9.9, (0, .3, 1.42)), (11.0, (0, .3, 1.2)), (12.0, (0, .3, 1.13)), (C, (0, .32, 1.13))])
        hit = .012 * math.exp(-abs(t - T1) * 9) * math.sin(t * 90); s.look(Vector(e) + Vector((hit, 0, hit)), l, keys(t, [(B, (19,)), (6.0, (20,)), (7.5, (24,)), (9.9, (21,)), (12.0, (27,)), (C, (28,))])[0], .1 * math.sin(t * 1.5) * m)
    def eat(s, t):
        bpy.context.scene.world.node_tree.nodes["Background"].inputs[1].default_value = .22; u = t - C; g = s.boy; g.root.location = (20, .62, .16); people.stand(g); br = .006 * math.sin(t * 2.6); g.trunk.location = (0, 0, br); g.trunk.rotation_euler = (.05, 0, 0); land = 1.35; sh = ease(u, 0, .3); to = ease(u, 1.0, 1.3) * (1 - ease(u, 1.9, 2.2)); g.head.rotation_euler = (.02 - .1 * to, .05 * math.sin(t * 2), .25 * math.sin(u * 3.2) * (1 - to) * (u < 1.1))
        g.face.pose(look=(.35 * math.sin(u * 3.6) * (1 - to), .1 - .3 * to), blink=blink(u, (.75, 2.25, 2.45)), brow=.9 + .5 * to, sad=.55, smile=-.4, open=.45 * to, wide=1.); g.reach(0, (-.3, -.3, .64), (.2, -1, 0), (0, 0, 1), False); g.reach(1, (.3, -.3, .64), (-.2, -1, 0), (0, 0, 1), False)
        p = s.gran; p.root.location = (20.72, .5, .06); p.root.rotation_euler = (0, 0, -.55); p.trunk.location = (0, 0, br); p.trunk.rotation_euler = (.08, 0, 0); p.head.rotation_euler = (.1, -.12, -.1 + .15 * ease(u, 2.0, 2.3)); p.face.pose(look=(-.4 + .35 * ease(u, 1.9, 2.2), .1), blink=blink(u, (.5, 1.7)), brow=.6, smile=1.1, open=.25 + .3 * ease(u, 1.9, 2.2)); inv = p.root.matrix_basis
        top = Vector((20, -.12, .745 + .05 + 5 * .062 + .02)); k = keys(u, [(0, (.38, -.02, .0)), (.7, (.33, -.03, .08)), (1.15, (.04, -.01, .1)), (land, (0, 0, 0)), (9, (0, 0, 0))]); q = top + Vector(k); s.last.location = q; s.last.rotation_euler = (0, .15 * (1 - sh), .4); off = keys(u, [(0, (.06, .05, .045)), (land, (.06, .05, .045)), (1.75, (.3, .06, .02)), (9, (.3, .06, -.03))]); inv = Matrix.LocRotScale(p.root.location, p.root.rotation_euler, None).inverted(); h = inv @ (q + Vector(off) if u < land + .02 else top + Vector(off)); d = inv.to_3x3() @ Vector((-1, -.35, -.25)); p.reach(0, h, d, inv.to_3x3() @ Vector((0, 0, 1)), False, (-.7, .2, -.7)); p.reach(1, (.3, -.12, .62), (-.3, -.5, -1), (1, 0, 0), False)
        z = ease(u, 0, 3.2); s.look((20 + .05, -1.5 + .25 * z, 1.3), (20.08, .15, 1.2), 25, 0)
