"""Неоновая арена (x = 40): закрученный пол, кольца света, толпа огоньков, лучи."""
import random
from kit import *
from kitchen import light
X = 40.
class Arena:
    def __init__(s):
        s.r = empty(None, (X, 0, 0)); s.floor(); s.air(); s.L = [light("AREA", (X, 0, .05), (X, 0, 3), 60, "#ff3fa0", 3.), light("AREA", (X - 1.6, -2.8, 2.2), (X, 0, 1), 70, "#ffd9c0", 1.4), light("AREA", (X + 2.3, 1.2, 2.2), (X, 0, 1), 95, "#4f8cff", 1.), light("AREA", (X - 2.3, 1.4, 1.8), (X, 0, 1), 60, "#ff4fb0", 1.), light("POINT", (X, 0, .4), (X, 0, 0), 20, "#59e6ff", .15)]
        for o in s.L: o.visible_glossy = False
    def floor(s):
        m = bpy.data.materials.new("swirl"); m.use_nodes = True; N, K = m.node_tree.nodes, m.node_tree.links; N.clear(); new = lambda k, **p: s.node(N, k, p)
        def op(o, a, b=None):
            q = new("ShaderNodeMath", operation=o)
            for i, v in enumerate((a, b)):
                if v is None: continue
                if isinstance(v, (int, float)): q.inputs[i].default_value = v
                else: K.new(v, q.inputs[i])
            return q.outputs[0]
        s.t, s.R, s.k = [new("ShaderNodeValue").outputs[0] for _ in range(3)]; co = new("ShaderNodeTexCoord").outputs["Object"]; ln = new("ShaderNodeVectorMath", operation="LENGTH"); K.new(co, ln.inputs[0]); r = ln.outputs["Value"]
        ang = op("ADD", op("MULTIPLY", op("LOGARITHM", op("ADD", r, .16), 2.718), 3.1), op("MULTIPLY", s.t, -2.2)); rot = new("ShaderNodeVectorRotate", rotation_type="Z_AXIS"); K.new(co, rot.inputs["Vector"]); K.new(ang, rot.inputs["Angle"])
        def noise(scale, d, off): mp = new("ShaderNodeVectorMath", operation="ADD"); K.new(rot.outputs[0], mp.inputs[0]); mp.inputs[1].default_value = (off, off * 2, 0); q = new("ShaderNodeTexNoise"); q.inputs["Scale"].default_value = scale; q.inputs["Detail"].default_value = 2; q.inputs["Distortion"].default_value = d; K.new(mp.outputs[0], q.inputs["Vector"]); return q.outputs[0]
        ra = new("ShaderNodeValToRGB"); K.new(noise(.95, .9, 3.), ra.inputs[0]); e = ra.color_ramp.elements; e[0].position, e[0].color = .3, (*hexc("#5a0a9a"), 1); e[1].position, e[1].color = .74, (*hexc("#ff8a14"), 1)
        for p, c in ((.42, "#a00a86"), (.5, "#e0105c"), (.56, "#a8088a"), (.63, "#f0480c")): e.new(p).color = (*hexc(c), 1)
        fine = noise(4.2, .5, 9.); line = op("MULTIPLY", op("GREATER_THAN", fine, .64), .35)   # тонкие светлые нити
        mr = new("ShaderNodeMapRange", interpolation_type="SMOOTHSTEP"); K.new(op("SUBTRACT", s.R, r), mr.inputs["Value"]); mr.inputs["From Min"].default_value = 0; mr.inputs["From Max"].default_value = .22; mask = mr.outputs[0]
        rim = op("MULTIPLY", op("SUBTRACT", 1., op("MINIMUM", op("MULTIPLY", op("ABSOLUTE", op("SUBTRACT", r, s.R)), 22.), 1.)), 5.); em = new("ShaderNodeEmission"); K.new(ra.outputs[0], em.inputs[0]); K.new(op("MULTIPLY", op("MULTIPLY", op("MULTIPLY", op("ADD", line, .85), mask), op("MINIMUM", op("ADD", op("MULTIPLY", r, 2.1), .06), 1.)), s.k), em.inputs[1])   # под героем темнее, как тень
        er = new("ShaderNodeEmission"); er.inputs[0].default_value = (*hexc("#3fa0ff"), 1); K.new(op("MULTIPLY", rim, s.k), er.inputs[1]); gl = new("ShaderNodeBsdfGlossy"); gl.inputs[0].default_value = (.05, .05, .09, 1); gl.inputs["Roughness"].default_value = .22
        a, b = new("ShaderNodeAddShader"), new("ShaderNodeAddShader"); K.new(em.outputs[0], a.inputs[0]); K.new(er.outputs[0], a.inputs[1]); K.new(a.outputs[0], b.inputs[0]); K.new(gl.outputs[0], b.inputs[1]); K.new(b.outputs[0], new("ShaderNodeOutputMaterial").inputs[0]); m.cycles.emission_sampling = "NONE"
        lathe([(0, 0), (9, 0)], m, s.r, (0, 0, 0), 64)
    @staticmethod
    def node(N, k, p):
        q = N.new(k)
        for a, b in p.items(): setattr(q, a, b)
        return q
    def air(s):
        R = random.Random(8); s.rings = [torus(6.2 + i * .25, .02, mat("#2f66ff", .5, emit=3.4), s.r, (0, 0, .7 + i * .95), (R.uniform(-.03, .03), R.uniform(-.03, .03), 0)) for i in range(5)]
        for n, c, e in ((700, "#7aa0ff", 1.6), (260, "#ff9ad8", 2.2)):   # толпа с огоньками
            bm = bmesh.new()
            for _ in range(n): a, z = R.uniform(0, 2 * PI), R.uniform(.5, 5); d = 7.4 + z * .3; q = R.uniform(.012, .032); bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation((d * math.cos(a), d * math.sin(a), z)) @ Matrix.Rotation(a, 4, "Z") @ Matrix.Diagonal((.01, q, q * 1.5, 1)))
            obj(from_bm(bm, False), mat(c, .5, emit=e), s.r)
        lathe([(9, 0), (9.6, 6), (0, 7)], mat("#05060f", .9), s.r); s.beams = []; m = bpy.data.materials.new("beam"); m.use_nodes = True; N, K = m.node_tree.nodes, m.node_tree.links; N.clear(); t, e, x, o = N.new("ShaderNodeBsdfTransparent"), N.new("ShaderNodeEmission"), N.new("ShaderNodeAddShader"), N.new("ShaderNodeOutputMaterial"); e.inputs[0].default_value = (*hexc("#3f6cff"), 1); e.inputs[1].default_value = .03; K.new(t.outputs[0], x.inputs[0]); K.new(e.outputs[0], x.inputs[1]); K.new(x.outputs[0], o.inputs[0]); m.cycles.emission_sampling = "NONE"
        for i in range(5): a = .5 + i * .55; s.beams.append(lathe([(.05, 0), (.5, -5.6)], m, s.r, (4.8 * math.cos(a), 4.8 * math.sin(a), 5.6), 20))
        s.wave = torus(1, .012, mat("#bff4ff", .4, emit=12), s.r, (0, 0, .04))
    def pose(s, t, R, k, hot):
        """R — докуда разошёлся вихрь, k — яркость, hot — сила голубого пятна под тяжем."""
        s.t.node.outputs[0].default_value = t; s.R.node.outputs[0].default_value = R; s.k.node.outputs[0].default_value = .8 * k
        for i, b in enumerate(s.beams): b.rotation_euler = (.35 * math.sin(t * 1.4 + i * 1.9), .35 * math.cos(t * 1.1 + i * 2.3), 0); b.hide_render = k < .5
        for o, e in zip(s.L, (55 * min(1, R / 3), 115, 95, 65, 26)): o.data.energy = e * (k if o is not s.L[4] else hot)
