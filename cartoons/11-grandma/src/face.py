"""Лицо: глаза с веками, брови, рот. Всё живёт в координатах головы."""
from kit import *
def eye_mat(iris):
    m = bpy.data.materials.new("eye"); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; b = N["Principled BSDF"]; b.inputs["Roughness"].default_value = .08; b.inputs["Coat Weight"].default_value = 1
    t = N.new("ShaderNodeTexCoord"); s = N.new("ShaderNodeSeparateXYZ"); L.new(t.outputs["Object"], s.inputs[0]); q = N.new("ShaderNodeMath"); q.operation = "MULTIPLY"; q.inputs[1].default_value = -1; L.new(s.outputs[1], q.inputs[0])
    r = N.new("ShaderNodeValToRGB"); L.new(q.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs["Base Color"]); e = r.color_ramp.elements; e[0].position = 0; e[0].color = (.8, .77, .72, 1); e[1].position = 1; e[1].color = (.004, .003, .004, 1)
    c = hexc(iris)
    for p, k in ((.80, (.8, .77, .72)), (.815, mix(c, (0, 0, 0), .75)), (.86, c), (.935, mix(c, (0, 0, 0), .35)), (.945, (.004, .003, .004))): x = e.new(p); x.color = (*k, 1)
    return m
class Face:
    def __init__(f, head, me, skin, iris, brow, ex=.105, ez=.33, er=.078, bz=.14, bw=1., mz=.13, mw=.075, lip="#a8493f"):
        f.S = surface(me); f.ex, f.ez, f.er, f.bz, f.mz, f.mw = ex, ez, er, bz, mz, mw; f.eyes, f.lids, f.brows = [], [], []; em = eye_mat(iris)
        bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=30, radius=1, matrix=Matrix.Rotation(PI / 2, 4, "X")); ball = from_bm(bm)
        for up in (1, -1):
            bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=40, radius=1.09, matrix=Matrix.Rotation(PI / 2, 4, "Y")); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z * up < -.001], context="VERTS"); me2 = baked(from_bm(bm), [("SOLIDIFY", dict(thickness=.09))]); f.lids.append(me2)
        L = f.lids; f.lids = []
        for s in (-1, 1):
            y = f.S(s * ex, ez).y + er * .52; h = empty(head, (s * ex, y, ez)); h.scale = (er, er, er * 1.1); h.rotation_euler = (0, 0, s * .16); f.eyes.append(obj(ball, em, h)); f.lids.append([obj(q, skin, h) for q in L]); b = tube(5, .017 * bw, brow, head); f.brows.append(b)
        f.mouth = tube(5, .0105, mat(lip, .45), head); f.hole = obj(ball.copy(), mat("#3a0d10", .4), head); f.teeth = obj(ball.copy(), mat("#f5efe2", .25), head)
    def pose(f, look=(0, 0), blink=0., wink=0., brow=0., sad=0., smile=.3, open=0., wide=0.):
        """look — куда смотрят глаза, brow — выше/ниже, sad — домиком, open — рот."""
        for i, s in enumerate((-1, 1)):
            f.eyes[i].rotation_euler = (look[1], 0, look[0]); c = max(blink, wink if i else 0); f.lids[i][0].rotation_euler = (lerp(-.78 - wide * .35, .62, c), 0, 0); f.lids[i][1].rotation_euler = (lerp(.72 + wide * .25, -.0 - .3 * c, c), 0, 0)
            pts = []
            for k in range(5):
                u = k / 4; x = s * (f.ex + (u - .5) * .155); z = f.ez + f.bz + brow * .04 + .022 * math.sin(PI * u) + sad * .045 * (.5 - u) - c * .03; q = f.S(x, z); pts.append((x, (q.y if q else -.2) - .008, z))
            bend(f.brows[i], pts, [.55, 1.1, 1.15, .9, .35])
        pts = []; w = f.mw * (1 + .12 * smile - .25 * open)
        for k in range(5): u = k / 2 - 1; x = u * w; z = f.mz + smile * .042 * (abs(u) ** 1.7 - .45) + open * .022 * (1 - u * u); q = f.S(x, z); pts.append((x, q.y - .003, z))
        bend(f.mouth, pts, [.35, .9, 1.1, .9, .35]); y = min(f.S(0, f.mz).y, f.S(0, f.mz - .03).y); on = open > .03; f.hole.hide_render = f.teeth.hide_render = not on
        f.hole.location = (0, y + .008, f.mz - .018 * smile - .012 * open); f.hole.scale = (w * .74, .022, .005 + .045 * open); f.teeth.location = (0, y + .001, f.mz - .018 * smile + .012 * open); f.teeth.scale = (w * .56, .02, .003 + .013 * open)
