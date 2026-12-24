"""Еда: пельмени, картошка, помидоры, колбаса, лук, укроп, пирожки, блины."""
import random
from kit import *
def golden(p): return mix(hexc("#e79a35"), hexc("#a8521a"), .5 + .5 * math.sin(p.x * 60 + math.cos(p.y * 70) * 2) * math.sin(p.z * 80 + 1))
def meshes():
    M = {}; d = blob([(0, 0, .004, .024, .02, .016)] + [(.024 * math.cos(a), .02 * math.sin(a), 0, .008, .008, .0045) for a in [PI * 2 * i / 14 for i in range(14)]], .0028, 4); M["pel"] = (d, mat("#f3dfba", .35, coat=.4, sss=.1))
    d = blob([(0, 0, 0, .024, .015, .013), (.01, .004, .004, .015, .013, .012)], .003, 3); paint(d, golden); M["pot"] = (d, mat(None, .4, coat=.3))
    M["tom"] = (blob([(0, 0, 0, .019, .019, .017)], .003, 3), mat("#d9240f", .15, coat=.8)); o = lathe([(0, -.004), (.019, -.004), (.021, 0), (.019, .004), (0, .004)], mat("#c9584a", .4, coat=.4)); M["sau"] = (o.data, o.data.materials[0]); bpy.data.objects.remove(o)
    o = torus(.011, .0032, mat("#6fbf3a", .4)); M["oni"] = (o.data, o.data.materials[0]); bpy.data.objects.remove(o); M["dil"] = (blob([(.012 * math.cos(i * 1.3) * (i / 5), .012 * math.sin(i * 1.3) * (i / 5), .003 * i, .009, .0025, .0025, 0, -30, i * 75) for i in range(1, 7)], .0018, 1), mat("#2f8f2a", .6)); return M
class Pan:
    """Сковорода: кольцо еды кружится, по команде взлетает и падает обратно."""
    def __init__(s, root, n=92):
        R = random.Random(4); s.g = empty(root); iron = mat("#17181c", .32, metal=.6, coat=.3); lathe([(0, 0), (.2, 0), (.25, .055), (.262, .06), (.258, .066), (.243, .058), (.195, .012), (0, .012)], iron, s.g); lathe([(0, .02), (.17, .02), (.205, .016)], mat("#e3a03e", .25, coat=.6, bump=.5, scale=45), s.g)
        t = tube(3, .015, mat("#6b3a1c", .5), s.g); bend(t, [(-.25, .06, .055), (-.36, .11, .08), (-.47, .16, .1)]); M = meshes(); s.items = []
        for i in range(n):
            k = R.choices(["pel", "pot", "tom", "sau", "oni", "dil"], [32, 20, 12, 12, 12, 12])[0]; r = .185 * math.sqrt((i + .5) / n); o = obj(*M[k], s.g); o.scale = [1.25 if k in ("pel", "pot", "sau", "tom") else 1.35] * 3
            s.items.append((o, r, R.random() * 2 * PI + i * 2.4, .028 + (.018 if k in ("oni", "dil") else .012) * R.random() + (.014 if k == "oni" or k == "dil" else 0), [R.uniform(-.35, .35) for _ in range(2)], R.uniform(.75, 1.15), [R.uniform(-9, 9) for _ in range(3)], R.uniform(-.55, .55), R.uniform(-.25, .2)))
    def pose(s, t, spin, air=0., hop=0.):   # air 0..1 — путь броска, hop — подпрыгивание
        for o, r, a, z, tilt, v, w, dx, dy in s.items:
            a2 = a + spin * (1.25 - r * 2); j = hop * .05 * max(0, math.sin(t * 14 + a * 5)); up = 4 * air * (1 - air) if 0 < air < 1 else 0
            o.location = (r * math.cos(a2) + dx * up * .75, r * math.sin(a2) + dy * up * .6, z + j + up * 1.2 * v); o.rotation_euler = (tilt[0] + w[0] * air * (air < 1), tilt[1] + w[1] * air * (air < 1), a2 * .7 + w[2] * air * (air < 1))
def feast(root):   # гора еды на столе внука
    R = random.Random(9); pie = blob([(0, 0, 0, .075, .045, .038), (.03, 0, 0, .055, .04, .035), (-.03, 0, 0, .055, .04, .035)], .006, 5); paint(pie, lambda p: mix(hexc("#e8a243"), hexc("#a5501c"), clamp(.35 + p.z * 12 + .25 * math.sin(p.x * 50) * math.sin(p.y * 60)))); pm = mat(None, .35, coat=.45); china = mat("#f3f1ec", .2, coat=.6); blue = mat("#2f62a8", .25, coat=.6); M = meshes()
    def plate(x, y, z, r): lathe([(0, 0), (r * .6, 0), (r, .025), (r * .98, .032), (r * .6, .01), (0, .01)], china, root, (x, y, z)); torus(r * .97, .004, blue, root, (x, y, z + .03))
    plate(0, 0, 0, .3); z = .05
    for lay, (n, rr) in enumerate(((11, .2), (9, .155), (6, .105), (4, .06), (1, 0))):
        for i in range(n): a = 2 * PI * i / n + lay * .5; obj(pie, pm, root, (rr * math.cos(a), rr * math.sin(a), z + lay * .062), (R.uniform(-.2, .2), R.uniform(-.2, .2), a + 1.57 + R.uniform(-.3, .3)))
    plate(-.43, -.02, 0, .2); cake = mat("#e0a04a", .5, bump=.5, scale=30)
    for i in range(17): r = .15 + R.uniform(-.006, .006); lathe([(0, 0), (r, 0), (r + .006, .008), (r, .016), (0, .016)], cake, root, (-.43 + R.uniform(-.008, .008), -.02 + R.uniform(-.008, .008), .015 + i * .0165))
    box((.055, .055, .025), (-.43, -.03, .31), mat("#ffe08a", .3, coat=.5), root, .008, (0, .1, .5)); plate(.43, -.03, 0, .2); lathe([(0, .01), (.1, .012), (.165, .09), (.172, .1), (.16, .098), (0, .085)], china, root, (.43, -.03, .01))
    for i in range(60): r = .14 * math.sqrt(R.random()); a = R.random() * 7; o = obj(*M["pel" if i % 6 else "dil"], root, (.43 + r * math.cos(a), -.03 + r * math.sin(a), .11 + (.14 - r) * .75 + R.random() * .015), (R.uniform(-.5, .5), R.uniform(-.5, .5), a)); o.scale = [1.45] * 3
    lathe([(0, 0), (.07, 0), (.07, .17), (.055, .19), (.055, .2)], mat("#7fa84a", .1, coat=1), root, (-.21, -.3, 0)); lathe([(0, .235), (.06, .235), (.06, .2), (0, .2)], mat("#c9202c", .35), root, (-.21, -.3, 0)); lathe([(0, 0), (.055, .0), (.06, .1), (.055, .1), (.05, .085), (0, .085)], blue, root, (.2, -.31, 0)); lathe([(0, .088), (.052, .088)], mat("#7a3110", .1, coat=1), root, (.2, -.31, 0)); return pie, pm
