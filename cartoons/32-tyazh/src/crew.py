"""Бригада: Улукбек в зелёной куртке и балаклаве, напарник в чёрном, второй зелёный."""
from kit import *
from people import Person
from face import Face
GREEN, DARK, GREY = "#1f9e48", "#33353d", "#b9bdc0"
def label(s, size, me, m, parent, at, turn=0., out=.004):
    """Надпись, прижатая к выпуклой поверхности me; at — (x, z)."""
    from places import FONT
    c = bpy.data.curves.new("t", "FONT"); c.body = s; c.font = bpy.data.fonts.load(FONT, check_existing=True); c.size = size; c.align_x = c.align_y = "CENTER"; c.resolution_u = 4
    o = bpy.data.objects.new("t", c); bpy.context.scene.collection.objects.link(o); bpy.context.evaluated_depsgraph_get().update(); t = bpy.data.meshes.new_from_object(o); bpy.data.objects.remove(o)
    bm = bmesh.new(); bm.from_mesh(t); bmesh.ops.triangulate(bm, faces=bm.faces[:]); bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if e.calc_length() > size * .25], cuts=3); S = surface(me); a, b = math.cos(turn), math.sin(turn)
    for v in bm.verts:
        x, z = at[0] + v.co.x * a - v.co.y * b, at[1] + v.co.x * b + v.co.y * a; q = S(x, z); v.co = (x, (q.y if q else 0) - out, z)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); return obj(from_bm(bm, False), m, parent)
def courier(jacket, skin="#eab28e", iris="#3a2415", hair="#17120f", brow=1.25, balaclava=False, hat="#1b1c21", stubble=0.):
    sk = hexc(skin); blush = hexc("#e0604a"); G, D, S = hexc(GREEN), hexc(DARK), hexc(GREY); black = hexc("#1d1e24")
    def bfn(p):   # раскраска куртки: зелёная половина, серая полоса, тёмная половина и плечо
        if jacket == "black": return hexc("#3a3c45") if p.y < 0 and abs(p.x) < .01 else black
        f = p.y < .04
        if f and -.048 < p.x < .012: return S
        if p.z > .84 and p.x < 0: return D
        if f and p.x >= .012: return D
        if abs(p.z - .4) < .012: return S
        return G
    def hfn(p):
        c = mix(sk, blush, .55 * math.exp(-((abs(p.x) - .13) ** 2 + (p.z - .2) ** 2) / .003)); c = mix(c, blush, .4 * math.exp(-(p.x ** 2 + (p.z - .24) ** 2) / .0012) * (p.y < -.25)); return mix(c, hexc("#6a5248"), stubble * clamp((.19 - p.z) / .05) * (p.y < .02))
    g = Person([(0, 0, .4, .215, .175, .13), (0, 0, .55, .22, .18, .16), (0, 0, .72, .215, .175, .16), (0, 0, .85, .19, .15, .13), (0, 0, .97, .1, .1, .07), (-.165, 0, .88, .09, .09, .085), (.165, 0, .88, .09, .09, .085)], bfn,
        [(0, 0, .35, .24, .235, .25), (0, -.03, .19, .205, .185, .16), (-.1, -.12, .18, .09, .08, .08), (.1, -.12, .18, .09, .08, .08), (0, -.255, .245, .04, .055, .04), (0, -.15, .065, .075, .065, .05), (-.245, .01, .27, .03, .05, .07), (.245, .01, .27, .03, .05, .07)], hfn, skin, "#1d1e24" if jacket == "black" else GREEN, (.18, .88), .3 if balaclava else .27, 1.15, .044)
    if jacket != "black": g.slv[0].data.materials[0] = mat(DARK, .85, bump=.35, scale=140)
    H = g.head; hm = mat(hair, .5, bump=.8, scale=40); knit = mat(hat, .95, bump=.9, scale=55)
    if balaclava:   # вязаная шапка с шарфом, лицо в овале, чёлка
        bm = bmesh.new(); ell(bm, (0, .012, .34, .285, .272, .295), 6); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y < -.03 and (v.co.x / .218) ** 2 + ((v.co.z - .3) / .222) ** 2 < 1], context="VERTS"); obj(baked(from_bm(bm), [("SOLIDIFY", dict(thickness=.03, offset=0)), ("SMOOTH", dict(factor=.5, iterations=3))]), knit, H)
        obj(blob([(0, -.05, .02, .2, .18, .07, 8, 0, 0), (0, -.13, .035, .16, .09, .05, 12, 0, 0), (0, .03, -.03, .2, .17, .06)], .008, 5), knit, H)
        obj(blob([(-.085, -.205, .5, .075, .04, .035, 0, 24, 0), (-.01, -.225, .5, .07, .035, .038, 0, 12, 0), (.07, -.21, .505, .065, .038, .03, 0, -10, 0), (-.05, -.225, .468, .035, .022, .035, 0, 30, 0), (.02, -.235, .47, .03, .02, .035, 0, 18, 0)], .006, 4), hm, H)
    else:
        obj(blob([(s * .215, .05, .36, .045, .12, .11) for s in (-1, 1)] + [(0, .13, .32, .2, .13, .17)], .008, 5), hm, H)
        bm = bmesh.new(); ell(bm, (0, .02, .4, .272, .27, .275), 5); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < .47], context="VERTS"); obj(baked(from_bm(bm), [("SOLIDIFY", dict(thickness=.025))]), knit, H); torus(.262, .03, knit, H, (0, .02, .485))
        obj(blob([(0, .06, .0, .19, .17, .07), (0, -.1, -.02, .12, .06, .05)], .008, 5), mat("#24252c" if jacket == "black" else GREEN, .9, bump=.4, scale=120), H)
    g.face = Face(H, g.hme, g.skin, iris, mat(hair, .8), ex=.1, ez=.32, er=.076, bz=.115, bw=brow, mz=.125, mw=.072, lip="#b0584a")
    g.legs = [tube(4, .08, mat("#24262d", .9, bump=.4, scale=150), g.root) for _ in (0, 1)]; sm = blob([(0, -.05, .045, .065, .11, .045), (0, .02, .07, .06, .065, .065)], .009, 6); g.shoes = [obj(sm.copy(), mat("#15161a", .6), g.root) for _ in (0, 1)]
    if jacket != "black": label("КУРЬЕР", .075, blob([(0, 0, .4, .215, .175, .13), (0, 0, .55, .22, .18, .16), (0, 0, .72, .215, .175, .16), (0, 0, .85, .19, .15, .13)], .012, 20), mat("#eef2ee", .5), g.trunk, (.085, .66), PI / 2)
    return g
