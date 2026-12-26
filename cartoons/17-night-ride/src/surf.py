"""Живые материалы: мокрый асфальт, кирпич, штукатурка, снег, светящиеся окна, луч в дымке."""
from kit import *
class Net:   # короткая запись узлов
    def __init__(s, name): s.m = bpy.data.materials.new(name); s.m.use_nodes = True; s.t = s.m.node_tree; s.b = s.t.nodes["Principled BSDF"]
    def n(s, kind, ins=None, **kw):
        q = s.t.nodes.new("ShaderNode" + kind)
        for k, v in kw.items(): setattr(q, k, v)
        for k, v in (ins or {}).items():
            if isinstance(v, tuple) and hasattr(v[0], "outputs"): s.t.links.new(v[0].outputs[v[1]], q.inputs[k])
            elif hasattr(v, "outputs"): s.t.links.new(v.outputs[0], q.inputs[k])
            else: q.inputs[k].default_value = v
        return q
    def math(s, op, a, b=0.): return s.n("Math", {0: a, 1: b}, operation=op)
    def noise(s, vec, scale, detail=4.): return s.n("TexNoise", {"Vector": vec, "Scale": scale, "Detail": detail})
    def ramp(s, f, a, b, c0=(0, 0, 0, 1), c1=(1, 1, 1, 1)): q = s.n("ValToRGB", {0: f}); e = q.color_ramp.elements; e[0].position, e[1].position = a, b; e[0].color, e[1].color = c0, c1; return q
    def out(s, k, v): s.t.links.new(v.outputs[0], s.b.inputs[k])
    def pos(s): return s.n("NewGeometry")
rgb = lambda h, k=1.: (*hexc(h, k), 1)
def road():
    w = Net("road"); p = w.pos(); x = w.n("SeparateXYZ", {0: p}); n = w.noise(p, .55, 3); pud = w.ramp(n, .47, .56); edge = w.math("ADD", w.math("MULTIPLY", w.math("ABSOLUTE", x), .2), w.math("MULTIPLY", w.noise(p, 1.7, 6), .75)); sn = w.ramp(edge, 1.0, 1.09)   # лужи и снежная каша у бордюра
    grain = w.noise(p, 55, 5); base = w.n("MixRGB", {0: grain, 1: rgb("#15171d"), 2: rgb("#3a3d47")}); col = w.n("MixRGB", {0: sn, 1: base, 2: rgb("#cfd9ea")}); w.out("Base Color", col)
    ro = w.n("MixRGB", {0: pud, 1: (.23, .23, .23, 1), 2: (.025, .025, .025, 1)}); w.out("Roughness", w.n("MixRGB", {0: sn, 1: ro, 2: (.85, .85, .85, 1)}))
    dry = w.math("SUBTRACT", 1., pud); h = w.math("ADD", w.math("MULTIPLY", grain, dry), w.math("MULTIPLY", sn, w.math("ADD", w.noise(p, 9, 5), 1.))); w.out("Normal", w.n("Bump", {"Height": h, "Strength": .35, "Distance": .02})); w.b.inputs["Specular IOR Level"].default_value = .75; return w.m
def brick(a, b, seam="#8d8378"):
    w = Net("brick"); p = w.n("TexCoord"); x = w.n("SeparateXYZ", {0: (p, 3)}); v = w.n("CombineXYZ", {0: w.math("ADD", (x, 0), (x, 1)), 1: (x, 2)}); t = w.n("TexBrick", {"Vector": v, "Color1": rgb(a), "Color2": rgb(b), "Mortar": rgb(seam), "Scale": 2.6, "Mortar Size": .012, "Mortar Smooth": .3}); dirt = w.ramp(w.noise((p, 3), .8, 6), .3, .75, (.45, .45, .5, 1), (1, 1, 1, 1))
    w.out("Base Color", w.n("MixRGB", {0: 1., 1: t, 2: dirt}, blend_type="MULTIPLY")); w.b.inputs["Roughness"].default_value = .85; w.out("Normal", w.n("Bump", {"Height": w.math("ADD", w.math("MULTIPLY", (t, 1), -1.), w.math("MULTIPLY", w.noise((p, 3), 40), .4)), "Strength": .6, "Distance": .015})); return w.m
def plaster(c):
    w = Net("plaster"); p = w.n("TexCoord"); d = w.ramp(w.noise((p, 3), .9, 8), .3, .72, (.42, .42, .48, 1), (1, 1, 1, 1)); w.out("Base Color", w.n("MixRGB", {0: 1., 1: rgb(c), 2: d}, blend_type="MULTIPLY")); w.b.inputs["Roughness"].default_value = .9; w.out("Normal", w.n("Bump", {"Height": w.noise((p, 3), 22, 8), "Strength": .35, "Distance": .02})); return w.m
def snow():
    w = Net("snow"); p = w.pos(); w.b.inputs["Base Color"].default_value = rgb("#e4ecfa"); w.b.inputs["Roughness"].default_value = .7; w.b.inputs["Subsurface Weight"].default_value = .0; w.out("Normal", w.n("Bump", {"Height": w.math("ADD", w.noise(p, 5, 6), w.math("MULTIPLY", w.noise(p, 70), .25)), "Strength": .5, "Distance": .06})); return w.m
def flat(kind):   # чистое свечение
    m = bpy.data.materials.new("e"); m.use_nodes = True; m.cycles.emission_sampling = "NONE"; return m
def glow(c, k, vary=0., scale=2.):   # окно или лампочка; vary — неровность света
    w = Net("glow"); w.m.cycles.emission_sampling = "NONE"; e = w.n("Emission", {0: rgb(c), 1: k})
    if vary: p = w.pos(); q = w.math("MULTIPLY", w.math("ADD", w.math("MULTIPLY", w.noise(p, scale, 2), 2 * vary), 1 - vary), k); w.t.links.new(q.outputs[0], e.inputs[1])
    w.t.links.new(e.outputs[0], w.t.nodes["Material Output"].inputs[0]); return w.m
def ray(c, k):   # конус света под фонарём: ярче к лампе, мягкие края
    w = Net("ray"); w.m.cycles.emission_sampling = "NONE"; p = w.n("TexCoord"); z = (w.n("SeparateXYZ", {0: (p, 0)}), 2); f = w.math("SUBTRACT", 1., (w.n("LayerWeight", {0: .5}), 1)); s = w.math("MULTIPLY", w.math("POWER", f, 2.2), w.math("MULTIPLY", w.math("POWER", z, 2.), k)); a = w.n("AddShader", {0: w.n("Emission", {0: rgb(c), 1: s}), 1: w.n("BsdfTransparent")}); w.t.links.new(a.outputs[0], w.t.nodes["Material Output"].inputs[0]); return w.m
