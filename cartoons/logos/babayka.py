"""Светлые аватарки 1080x1080: мохнатый Бабайка в 3D. python babayka.py [blanket popcorn play] → out/light-*.png
SCALE=40 SPP=16 — проба. Blender ставится по ../11-grandma/README.md. Важное держим в круге радиусом 470."""
import os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(H, "../11-grandma/src")); import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
from kit import *
from face import eye_mat
from kitchen import light
S = bpy.context.scene; bpy.context.preferences.edit.use_global_undo = False
def on(x, z, out=.1): return -math.sqrt(max(.02, 1 - (x / 1.05) ** 2 - (z / 1.02) ** 2)) * .92 - out   # y поверхности тела
def fur_mat(a, b):
    m = bpy.data.materials.new("fur"); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; p = N["Principled BSDF"]; p.inputs["Roughness"].default_value = .55; i = N.new("ShaderNodeHairInfo"); r = N.new("ShaderNodeValToRGB"); L.new(i.outputs["Intercept"], r.inputs[0]); L.new(r.outputs[0], p.inputs["Base Color"]); e = r.color_ramp.elements; e[0].color = (*hexc(a), 1); e[1].color = (*hexc(b), 1); return m
def fur(o, m, n, length, bald=None, seed=1):
    o.data.materials.append(m); g = o.vertex_groups.new(name="d")
    for v in o.data.vertices: g.add([v.index], 0. if bald and bald(v.co) else 1., "REPLACE")
    q = o.modifiers.new("h", "PARTICLE_SYSTEM"); ps = q.particle_system; ps.seed = seed; c = ps.settings; c.type = "HAIR"; c.count = n; c.hair_length = length; c.hair_step = 4; c.child_type = "SIMPLE"; c.child_radius = .055; c.child_roundness = .6; c.rendered_child_count = 14; c.child_length = 1; c.roughness_2 = .05; c.roughness_endpoint = .06; c.clump_factor = .35; c.material = len(o.data.materials); c.root_radius = 1.4; c.tip_radius = .2; c.radius_scale = .006; c.tangent_factor = 0; c.object_align_factor = (0, -.0, -length * .25); c.normal_factor = length; ps.vertex_group_density = "d"
def smile(w, h, lipc, parent=None):   # широкая улыбка: тёмный рот, язык, зубы
    M = []; T = lambda u: h * .28 * (abs(u) ** 2) ; B = lambda u: h * .28 * u * u - h * (1 - abs(u) ** 2.4)
    def sheet(a, b, m, out, n=40, k=14, lim=1.):
        bm = bmesh.new(); V = [[bm.verts.new((u * w, on(u * w, z0 + lerp(a(u), b(u), j / k), out), z0 + lerp(a(u), b(u), j / k))) for j in range(k + 1)] for u in [lim * (2 * i / n - 1) for i in range(n + 1)]]
        for p, q in zip(V, V[1:]):
            for j in range(k): bm.faces.new((p[j], q[j], q[j + 1], p[j + 1]))
        return obj(from_bm(bm), m, parent)
    z0 = -.2; sheet(T, B, mat("#6a1230", .5), .02); sheet(lambda u: lerp(B(u), T(u), .42 - .25 * u * u), B, mat("#ff7f93", .4, coat=.4), .035, lim=.62)
    for i, u in enumerate((-.74, -.5, -.25, 0, .25, .5, .74)):   # зубки через один покрупнее
        z = z0 + T(u) - .012; s = .075 if i in (2, 4) else .055; o = obj(blob([(0, 0, -.35, .75, .45, .62), (0, 0, 0, .8, .45, .4)], .12, 3), mat("#fffaf0", .25, coat=.6), parent, (u * w, on(u * w, z, .035), z)); o.scale = (s * 1.05, s * .6, s * 1.35)
    lip = tube(9, .022, mat(lipc, .5), parent); bend(lip, [(u * w * 1.02, on(u * w, z0 + T(u), .055), z0 + T(u) + .01) for u in [i / 4 - 1 for i in range(9)]], [.5] + [1] * 7 + [.5])
def monster(a, b, iris, horn, look=(0, 0), w=.52, h=.52, brow="#6a2a9a", eyes=True, hands=None, hat=True):
    bm = bmesh.new(); ell(bm, (0, 0, 0, 1.05, .92, 1.02), 5); body = obj(from_bm(bm), mat(a, .8))
    def bald(p): return p.y < 0 and ((abs(p.x) / (w * 1.2)) ** 2 + ((p.z + .36) / (h * .86)) ** 2 < 1 or min(math.hypot(p.x - s * .36, p.z - .28) for s in (-1, 1)) < .4)
    m = fur_mat(a, b); fur(body, m, 9000, .085, bald)
    top = obj(blob([(0, 0, 0, .16, .14, .1)], .03, 2), mat(a, .8), None, (0, -.05, .97)); fur(top, m, 300, .2, seed=4)   # вихор
    for s in (-1, 1):
        t = tube(5, .1, mat(horn, .35, coat=.5)); bend(t, [(s * .52, -.1, .75), (s * .7, -.1, 1.0), (s * .84, -.12, 1.2), (s * .86, -.14, 1.4), (s * .74, -.16, 1.58)], [1.7, 1.55, 1.2, .75, .15])
        if eyes:
            r = .35; e = empty(None, (s * .36, on(.36, .28, -.13), .28)); e.scale = (r, r, r * 1.06); e.rotation_euler = (look[1], 0, look[0] + s * .02); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=48, radius=1, matrix=Matrix.Rotation(PI / 2, 4, "X")); obj(from_bm(bm), eye_mat(iris), e)
            f = tube(5, .062, mat(brow, .8)); lift = .1 if s > 0 else 0; bend(f, [(s * (.17 + i * .11), on(.3, .6, .2), .72 + lift + [-.05, .0, .035, .035, -.01][i]) for i in range(5)], [.6, 1.1, 1.2, 1, .5])
        k = mat("#ff9db4", .7); q = obj(blob([(0, 0, 0, 1, .35, .7)], .12, 2), k, None, (s * .66, on(.62, -.02, -.03), -.03)); q.scale = (.13, .1, .1); q.rotation_euler = (0, 0, s * .75)
    smile(w, h, brow); return m
def paw(m, a, at_, rot, parent=None, claw="#fff6e4"):
    g = empty(parent, at_); g.rotation_euler = rot; o = obj(blob([(0, 0, 0, .2, .16, .17)] + [(-.17 + i * .17, -.07, .15, .085, .085, .12) for i in range(3)], .02, 4), mat(a, .8), g); fur(o, m, 700, .06, lambda p: p.y < -.1 and p.z > .12, 9)
    for i in range(3): t = tube(3, .04, mat(claw, .3, coat=.5), g); bend(t, [(-.17 + i * .17, -.1, .24), (-.17 + i * .17, -.14, .32), (-.17 + i * .17, -.17, .37)], [1, .75, .15])
    return g
def back(a, b):   # светлый фон с мягким лучистым пятном
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=700, y_segments=700, size=4, matrix=Matrix.Rotation(PI / 2, 4, "X")); me = from_bm(bm); A, B = hexc(a), hexc(b)
    paint(me, lambda p: mix(B, A, ease(math.hypot(p.x, p.z) + .0, .6, 2.6) if int((math.atan2(p.z, p.x) / PI + 1) * 12) % 2 else ease(math.hypot(p.x, p.z), .2, 1.9))); m = mat(None, .9); obj(me, m, None, (0, 2.2, 0))
    n = m.node_tree; p = n.nodes["Principled BSDF"]; v = [q for q in n.nodes if q.type == "VERTEX_COLOR"][0]; n.links.new(v.outputs[0], p.inputs["Emission Color"]); p.inputs["Emission Strength"].default_value = 1.25; n.links.remove(p.inputs["Base Color"].links[0]); p.inputs["Base Color"].default_value = (0, 0, 0, 1); p.inputs["Specular IOR Level"].default_value = 0
def blanket():   # выглядывает из-под одеяла
    back("#ffd257", "#fff3c0"); m = monster("#8a55e0", "#cda6ff", "#19a06a", "#fff0cf", look=(0, .12)); c1, c2, c3 = hexc("#ff6f7d"), hexc("#fff4ea"), hexc("#ffa9ae")
    bm = bmesh.new(); n = 700; k = 220; V = [[None] * (k + 1) for _ in range(n + 1)]
    for i in range(n + 1):
        for j in range(k + 1): x = -2.2 + 4.4 * i / n; v = j / k; f = .05 * math.sin(x * 5.2 + v * 1.5) + .03 * math.sin(x * 11 + 1); V[i][j] = bm.verts.new((x, -1.32 - .16 * math.sin(PI * min(1, v * 3)) + f * (.4 + v), -.62 - .06 * math.cos(x * 2.2) - 1.3 * v))
    for i in range(n):
        for j in range(k): bm.faces.new((V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]))
    me = baked(from_bm(bm), [("SOLIDIFY", dict(thickness=.06))])
    def plaid(p): a = (p.x + 9) % .4 < .2; b = (p.z + 9.05 + .06 * math.cos(p.x * 2.2)) % .4 < .2; return c1 if a and b else (c2 if not a and not b else c3)
    paint(me, plaid); obj(me, mat(None, .9, bump=.3, scale=70)); [paw(m, "#8a55e0", (s * .68, -1.5, -.6), (.75, 0, -s * .12)) for s in (-1, 1)]
def popcorn():   # с ведром попкорна
    back("#7fdcff", "#e9fbff"); m = monster("#ff8a2e", "#ffd08a", "#7a4ae0", "#fff6e2", look=(0, .05), brow="#b8480e", h=.46); g = empty(None, (0, -1.35, -1.42)); n = 60; V = []; bm = bmesh.new()
    for a, z in ((.4, 0), (.52, .66)): V.append([bm.verts.new((a * math.cos(2 * PI * i / n), a * math.sin(2 * PI * i / n), z)) for i in range(n)])
    for i in range(n): bm.faces.new((V[0][i], V[0][(i + 1) % n], V[1][(i + 1) % n], V[1][i]))
    o = obj(from_bm(bm), mat("#ff3f4f", .45, coat=.3), g); o.data.materials.append(mat("#fffaf0", .45, coat=.3)); [setattr(q, "material_index", (i // 5) % 2) for i, q in enumerate(o.data.polygons)]; torus(.525, .022, mat("#fffaf0", .4), g, (0, 0, .66)); import random; R = random.Random(3)
    corn = [blob([(R.uniform(-.5, .5), R.uniform(-.5, .5), R.uniform(-.4, .4), .5, .5, .48) for _ in range(5)], .12, 2) for _ in range(4)]; P = [(R.uniform(-.44, .44), R.uniform(-.42, .3), .68 + R.uniform(0, .1)) for _ in range(95)] + [(-1.12, .1, 1.7), (1.14, .1, 1.5), (1.1, .0, 2.35), (-1.12, .3, 2.5), (.2, .3, 2.95)]
    for i, p in enumerate(P): q = obj(corn[i % 4], mat(("#fff3cf", "#ffe49a", "#fff9e6")[i % 3], .6), g, p, (R.uniform(0, 6), R.uniform(0, 6), 0)); q.scale = [R.uniform(.072, .098)] * 3
    [paw(m, "#ff8a2e", (s * .6, -1.6, -1.1), (.35, s * .75, -s * .5)) for s in (-1, 1)]
def play():   # держит кнопку «смотреть»
    back("#ffb3cf", "#fff2f6"); m = monster("#1fbf9b", "#a6f5d2", "#ff7a1a", "#fff3d6", look=(0, .1), brow="#0c7a62", h=.44); g = empty(None, (0, -1.5, -1.04)); g.rotation_euler = (-.1, 0, 0); box((1.02, .16, .7), (0, 0, 0), mat("#ff3b52", .3, coat=.7), g, .07)
    bm = bmesh.new(); F = [bm.verts.new((r * math.cos(a) + .03, y, r * math.sin(a))) for y in (-.13, -.06) for r, a in ((.24, 0), (.24, 2 * PI / 3), (.24, 4 * PI / 3))]; bm.faces.new(F[:3]); bm.faces.new(F[3:][::-1]); [bm.faces.new((F[i], F[(i + 1) % 3], F[3 + (i + 1) % 3], F[3 + i])) for i in range(3)]; bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.025, segments=4, affect="EDGES"); obj(from_bm(bm, False), mat("#ffffff", .3, coat=.6), g); [paw(m, "#1fbf9b", (s * .66, -1.62, -1.0), (.3, s * .9, -s * .35)) for s in (-1, 1)]
def shoot(name):
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    MATS.clear(); globals()[name](); w = bpy.data.worlds.new("w"); S.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (1, .97, .93, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .75
    light("AREA", (-2.6, -4.2, 3.4), (0, 0, 0), 330, "#fff3dd", 2.2); light("AREA", (3.4, -2.6, .8), (0, 0, 0), 110, "#dfeaff", 2.); light("AREA", (1.6, 1.7, 2.6), (0, 0, .6), 190, "#ffffff", 1.4)
    c = bpy.data.cameras.new("c"); cam = link(bpy.data.objects.new("c", c), None, (0, -7.4, .35)); cam.rotation_euler = (Vector((0, 0, .06)) - cam.location).to_track_quat("-Z", "Y").to_euler(); c.lens = 66; S.camera = cam
    S.render.engine = "CYCLES"; C = S.cycles; C.samples = int(os.environ.get("SPP", 48)); C.use_denoising = True; C.denoiser = "OPENIMAGEDENOISE"; C.max_bounces = 4; C.use_adaptive_sampling = False; S.render.resolution_x = S.render.resolution_y = 1080; S.render.resolution_percentage = int(os.environ.get("SCALE", 100)); S.render.image_settings.file_format = "PNG"; S.view_settings.view_transform = "Standard"; S.view_settings.exposure = -.35; S.render.hair_type = "STRIP"
    os.makedirs(os.path.join(H, "out"), exist_ok=True); S.render.filepath = os.path.join(H, f"out/light-{name}.png"); bpy.ops.render.render(write_still=True); print("готово", name, flush=True)
for n in sys.argv[1:] or ("blanket", "popcorn", "play"): shoot(n)
