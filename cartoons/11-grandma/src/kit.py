"""Инструменты: материалы, сглаженные «пластилиновые» формы, трубки, ящики."""
import bpy, bmesh, math
from mathutils import Vector, Matrix, Euler, Quaternion
from mathutils.bvhtree import BVHTree
PI = math.pi
def hexc(h, k=1.):
    v = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; return tuple((c / 12.92 if c < .04045 else ((c + .055) / 1.055) ** 2.4) * k for c in v)
def mix(a, b, k): k = max(0., min(1., k)); return tuple(x + (y - x) * k for x, y in zip(a, b))
def clamp(x, a=0., b=1.): return max(a, min(b, x))
def ease(t, a, b): k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k)
def lerp(a, b, k): return a + (b - a) * k
MATS = {}
def mat(color, rough=.5, emit=0., metal=0., coat=0., sss=0., bump=0., scale=90., glass=0.):
    """color: '#hex' или None — тогда цвет берётся из раскраски вершин."""
    key = (color, rough, emit, metal, coat, sss, bump, scale, glass)
    if key in MATS: return MATS[key]
    m = bpy.data.materials.new(str(len(MATS))); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; b = N["Principled BSDF"]
    b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal; b.inputs["Coat Weight"].default_value = coat; b.inputs["Transmission Weight"].default_value = glass
    if color: c = (*hexc(color), 1); b.inputs["Base Color"].default_value = c
    else: a = N.new("ShaderNodeVertexColor"); a.layer_name = "Col"; L.new(a.outputs[0], b.inputs["Base Color"])
    if emit: b.inputs["Emission Color"].default_value = c; b.inputs["Emission Strength"].default_value = emit
    if sss: b.inputs["Subsurface Weight"].default_value = sss; b.inputs["Subsurface Radius"].default_value = (.03, .012, .008); b.inputs["Subsurface Scale"].default_value = 1
    if bump:
        n = N.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale; t = N.new("ShaderNodeTexCoord"); L.new(t.outputs["Object"], n.inputs["Vector"])
        u = N.new("ShaderNodeBump"); u.inputs["Strength"].default_value = bump; u.inputs["Distance"].default_value = .01; L.new(n.outputs[0], u.inputs["Height"]); L.new(u.outputs[0], b.inputs["Normal"])
    m.cycles.emission_sampling = "NONE"; MATS[key] = m; return m
def link(o, parent=None, loc=None, rot=None, m=None):
    bpy.context.scene.collection.objects.link(o)
    if parent: o.parent = parent
    if loc: o.location = loc
    if rot: o.rotation_euler = rot
    if m: o.data.materials.clear(); o.data.materials.append(m)
    return o
def empty(parent=None, loc=(0, 0, 0)): return link(bpy.data.objects.new("e", None), parent, loc)
def paint(me, fn):
    a = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
    for v in me.vertices: a.data[v.index].color = (*fn(v.co), 1)
def from_bm(bm, smooth=True):
    me = bpy.data.meshes.new("m"); bm.to_mesh(me); bm.free()
    if smooth: me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    return me
def ell(bm, p, sub=4):   # p = x y z rx ry rz [поворот x y z в градусах]
    r = Euler([math.radians(a) for a in p[6:9]]).to_matrix().to_4x4() if len(p) > 6 else Matrix()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1, matrix=Matrix.Translation(p[:3]) @ r @ Matrix.Diagonal((*p[3:6], 1)))
def baked(me, mods):
    o = bpy.data.objects.new("t", me); bpy.context.scene.collection.objects.link(o)
    for kind, kw in mods:
        q = o.modifiers.new(kind, kind)
        for k, v in kw.items(): setattr(q, k, v)
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); out = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bpy.data.objects.remove(o); out.polygons.foreach_set("use_smooth", [True] * len(out.polygons)); return out
def blob(parts, voxel=.012, soft=10):
    bm = bmesh.new(); [ell(bm, p) for p in parts]
    return baked(from_bm(bm), [("REMESH", dict(mode="VOXEL", voxel_size=voxel)), ("SMOOTH", dict(factor=.5, iterations=soft))])
def obj(me, m, parent=None, loc=None, rot=None): return link(bpy.data.objects.new("o", me), parent, loc, rot, m)
def box(size, loc, m, parent=None, r=.012, rot=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Diagonal((*size, 1)))
    if r: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(r, min(size) * .45), segments=3, profile=.5, affect="EDGES")
    return obj(from_bm(bm, False), m, parent, loc, rot)
def lathe(profile, m, parent=None, loc=None, n=48, rot=None):   # профиль [(радиус, высота)]
    bm = bmesh.new(); rings = [[bm.verts.new((r * math.cos(2 * PI * i / n), r * math.sin(2 * PI * i / n), z)) for i in range(n)] for r, z in profile]
    for a, b in zip(rings, rings[1:]):
        for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); return obj(from_bm(bm), m, parent, loc, rot)
def torus(R, r, m, parent=None, loc=None, rot=None):
    return lathe([(R + r * math.cos(a), r * math.sin(a)) for a in [2 * PI * i / 12 for i in range(13)]], m, parent, loc, rot=rot)
def tube(n, r, m, parent=None):   # гибкая трубка: точки ставит bend()
    c = bpy.data.curves.new("c", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 5; c.use_fill_caps = True; s = c.splines.new("NURBS"); s.points.add(n - 1); s.use_endpoint_u = True; s.order_u = min(4, n); s.resolution_u = 8
    return link(bpy.data.objects.new("c", c), parent, m=m)
def bend(o, pts, rad=None):
    for i, (p, q) in enumerate(zip(o.data.splines[0].points, pts)): p.co = (*q, 1); p.radius = rad[i] if rad else 1
    o.data.update_tag()
def surface(me):   # y поверхности лица в точке (x, z)
    b = BVHTree.FromPolygons([v.co for v in me.vertices], [p.vertices for p in me.polygons]); return lambda x, z: b.ray_cast(Vector((x, -2, z)), Vector((0, 1, 0)))[0]
def show(o, on):
    for q in [o, *o.children_recursive]: q.hide_render = not on
