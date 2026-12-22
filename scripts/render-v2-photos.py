"""Pictures for the new site (/v2), rendered in Cycles from the real B7 / B8 / B6 models.
Usage: Blender -b --factory-startup --python scripts/render-v2-photos.py -- <out dir> <shot> [samples] [scale %]
Cutouts: cut-core cut-screen cut-lush cut-trio cut-open cut-top cut-duo   (add "+shadow" for a soft contact shadow)
Scenes:  sill desk shelf kitchen bedside family rim
World: X right, -Y towards the viewer, Z up, metres. Pots face the viewer.
"""
import bpy, bmesh, math, os, random, sys
import numpy as np
from mathutils import Matrix, Vector

argv = sys.argv[sys.argv.index("--") + 1:]
OUT, SHOT = argv[0], argv[1]
SAMPLES = int(argv[2]) if len(argv) > 2 else 200
SCALE = int(argv[3]) if len(argv) > 3 else 100
SHADOW = SHOT.endswith("+shadow")
SHOT = SHOT.replace("+shadow", "")
CUT = SHOT.startswith("cut-")
MODELS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "models")
TAU = math.tau
random.seed(11)
R = random.uniform

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene


# ───────── materials ─────────
def srgb(h):
    c = [int(h.lstrip("#")[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + .055) / 1.055) ** 2.4 if x > .04045 else x / 12.92 for x in c)


def mat(name, color, rough=.6, coat=0, bevel=0, layers=False, noise=None, sss=0, emit=0, metal=0):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes["Principled BSDF"]; L = nt.links.new
    b.inputs["Base Color"].default_value = (*srgb(color), 1)
    b.inputs["Roughness"].default_value = rough; b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = .12; b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*srgb(color), 1); b.inputs["Emission Strength"].default_value = emit
    if sss:
        b.inputs["Subsurface Weight"].default_value = sss; b.inputs["Subsurface Radius"].default_value = (.004, .003, .002); b.inputs["Subsurface Scale"].default_value = 1
    normal = None
    if bevel:  # rounds hard CAD edges in shading, so they catch light
        n = nt.nodes.new("ShaderNodeBevel"); n.samples = 6; n.inputs["Radius"].default_value = bevel; normal = n.outputs[0]
    if layers or noise:
        tc = nt.nodes.new("ShaderNodeTexCoord"); bp = nt.nodes.new("ShaderNodeBump")
        if layers:  # 0.2 mm print layers, a little uneven
            w = nt.nodes.new("ShaderNodeTexWave"); w.bands_direction = "Z"; w.inputs["Scale"].default_value = 1 / .0004 / TAU * 2; w.inputs["Distortion"].default_value = .6; w.inputs["Detail"].default_value = 1
            L(tc.outputs["Object"], w.inputs["Vector"]); L(w.outputs["Fac"], bp.inputs["Height"]); bp.inputs["Strength"].default_value = .1; bp.inputs["Distance"].default_value = .00006
        else:
            w = nt.nodes.new("ShaderNodeTexNoise"); w.inputs["Scale"].default_value = noise[0]; w.inputs["Detail"].default_value = 8
            L(tc.outputs["Object"], w.inputs["Vector"]); L(w.outputs["Fac"], bp.inputs["Height"]); bp.inputs["Strength"].default_value = noise[1]; bp.inputs["Distance"].default_value = noise[2]
        if normal: L(normal, bp.inputs["Normal"])
        normal = bp.outputs[0]
    if normal: L(normal, b.inputs["Normal"])
    return m


def leaf_mat(name, rough=.36, through=.38):
    """Colour comes from the mesh; light shines through, as in a real leaf."""
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; L = nt.links.new
    b = nt.nodes["Principled BSDF"]; out = nt.nodes["Material Output"]
    a = nt.nodes.new("ShaderNodeVertexColor"); a.layer_name = "Col"
    inf = nt.nodes.new("ShaderNodeObjectInfo"); hs = nt.nodes.new("ShaderNodeHueSaturation")
    mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["To Min"].default_value = .8; mr.inputs["To Max"].default_value = 1.2
    L(inf.outputs["Random"], mr.inputs["Value"]); L(mr.outputs[0], hs.inputs["Value"]); L(a.outputs["Color"], hs.inputs["Color"])
    L(hs.outputs[0], b.inputs["Base Color"]); b.inputs["Roughness"].default_value = rough; b.inputs["Specular IOR Level"].default_value = .4
    t = nt.nodes.new("ShaderNodeBsdfTranslucent"); g = nt.nodes.new("ShaderNodeMixRGB"); g.blend_type = "MULTIPLY"; g.inputs[0].default_value = 1; g.inputs[2].default_value = (2.2, 2.2, .7, 1)
    L(hs.outputs[0], g.inputs[1]); L(g.outputs[0], t.inputs["Color"])
    mx = nt.nodes.new("ShaderNodeMixShader"); mx.inputs[0].default_value = through; L(b.outputs[0], mx.inputs[1]); L(t.outputs[0], mx.inputs[2]); L(mx.outputs[0], out.inputs["Surface"])
    return m


def glass(name="Glass", color="#ffffff"):
    m = bpy.data.materials.get(name)
    if m: return m
    m = mat(name, color, .0); b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Transmission Weight"].default_value = 1; b.inputs["IOR"].default_value = 1.45 if name == "Glass" else 1.33
    return m


PLA = lambda: mat("PLA", "#f6ead9", .52, bevel=.0009, layers=True, sss=.12)
BASE = lambda: mat("PLA base", "#f1e3cf", .52, bevel=.0009, layers=True, sss=.12)
SOIL = lambda: mat("Soil", "#3a2417", .95, noise=(700, .9, .0012))
STEM = lambda: mat("Stem", "#7cc043", .4, sss=.2)


# ───────── building blocks ─────────
def obj(name, me, m, parent=None, loc=(0, 0, 0), rot=(0, 0, 0), scale=1):
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    if m and not me.materials: me.materials.append(m)
    o.location = loc; o.rotation_euler = rot; o.scale = (scale,) * 3 if isinstance(scale, (int, float)) else scale
    if parent: o.parent = parent
    return o


def grid(name, nu, nv, f, color=None, closed=False):
    """A smooth sheet from f(u, v) -> xyz, with optional colour per point."""
    pts = [f(i / nu, j / nv) for i in range(nu + 1) for j in range(nv + 1)]; w = nv + 1
    faces = [(i * w + j, i * w + j + 1, (i + 1) * w + j + 1, (i + 1) * w + j) for i in range(nu) for j in range(nv)]
    me = bpy.data.meshes.new(name); me.from_pydata(pts, [], faces)
    if color:
        c = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT"); c.data.foreach_set("color", [q for i in range(nu + 1) for j in range(nv + 1) for q in (*color(i / nu, j / nv), 1)])
    if closed:
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); me.update()
    return me


def lathe(name, profile, seg=96, ribs=None):
    """profile: list of (radius, height)"""
    n = len(profile) - 1
    def f(u, v):
        r, z = profile[round(u * n)]; a = v * TAU
        if ribs: r *= 1 + ribs[1] * math.cos(a * ribs[0])
        return (math.cos(a) * r, math.sin(a) * r, z)
    return grid(name, n, seg, f, closed=True)


def tube(name, pts, r, m, parent=None, taper=1.0):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 5; cu.resolution_u = 16; cu.use_fill_caps = True
    sp = cu.splines.new("NURBS"); sp.points.add(len(pts) - 1); sp.order_u = min(4, len(pts)); sp.use_endpoint_u = True
    for i, p in enumerate(pts): sp.points[i].co = (*p, 1); sp.points[i].radius = 1 + (taper - 1) * i / (len(pts) - 1)
    cu.materials.append(m); o = bpy.data.objects.new(name, cu); sc.collection.objects.link(o)
    if parent: o.parent = parent
    return o


def box(size, loc, m, r=.0015, rot=0, parent=None):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if r: bmesh.ops.bevel(bm, geom=bm.edges, offset=r, segments=4, profile=.5, affect="EDGES")
    me = bpy.data.meshes.new("box"); bm.to_mesh(me); bm.free(); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(40))
    return obj("box", me, m, parent, loc, (0, 0, rot))


def stl(name, m):
    if name not in bpy.data.meshes:
        bpy.ops.wm.stl_import(filepath=os.path.join(MODELS, name + ".stl")); o = bpy.context.selected_objects[0]; me = o.data; me.name = name
        bpy.data.objects.remove(o)
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-6); bm.to_mesh(me); bm.free()
        me.transform(Matrix.Rotation(math.radians(90), 4, "Z"))  # model front (-x) to the viewer (-y)
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(32)); me.materials.clear(); me.materials.append(m)
    return bpy.data.meshes[name]


# ───────── plants ─────────
def mixc(a, b, k): return tuple(x + (y - x) * k for x, y in zip(a, b))
def smooth(a, b, v): v = min(1, max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v)


def leaf(name, wide=.46, droop=.36, fold=.32, point=.62, base="#2f8a2b", vein="#a4e34f", edge=None, wave=.012, veins=8, nu=110, nv=60, twist=0.):
    if name in bpy.data.meshes: return bpy.data.meshes[name]
    A, B = srgb(base), srgb(vein); E = srgb(edge) if edge else None
    def lines(u, t):
        a = abs(t); mid = 1 - smooth(.02, .07, a * (1 - u * .6) + u * .012); s = (u - a * .2 - a * a * .06) * veins
        d = abs(s - round(s)); side = (1 - smooth(.03, .13, d)) * smooth(1.02, .7, a) * smooth(.98, .85, u) * smooth(.02, .08, u)
        return mid, side
    def f(u, v):
        t = v * 2 - 1; w = max(0, math.sin(math.pi * min(1, u ** point))) ** .8 * wide + .003; mid, side = lines(u, t)
        x = t * w; z = u * .12 - u * u * droop + abs(t) ** 1.5 * w * fold + wave * math.sin(u * 17 + (3 if t > 0 else 0)) * abs(t) ** 3 - .006 * mid - .003 * side; k = twist * u
        return (x * math.cos(k) - z * math.sin(k) * .4, u, z + x * math.sin(k))
    def color(u, v):
        t = v * 2 - 1; mid, side = lines(u, t); c = mixc(A, B, max(mid * .9, side * .5)); c = mixc(c, B, .1 * abs(t))
        return mixc(c, E, smooth(.72, .8, abs(t))) if E else c
    return grid(name, nu, nv, f, color)


def place_leaf(me, root, at, az, pitch, size, m="Leaf", roll=0.):
    """Leaf grows along +y; az turns it, pitch lifts it."""
    o = obj("leaf", me, leaf_mat(m), root, at, scale=size); o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = (Matrix.Rotation(az, 3, "Z") @ Matrix.Rotation(pitch, 3, "X") @ Matrix.Rotation(roll, 3, "Y")).to_quaternion(); return o


GREENS = [("#2f8a2b", "#a4e34f"), ("#1f6d28", "#86cf47"), ("#58ad33", "#cdf28a")]


def foliage(root, z, n=13, turn=0., size=1., tall=1., clear=2.):  # clear: no leaf toward +x (the fill hole)
    for i in range(n):
        k = i / max(1, n - 1); az = turn + i * 2.39996
        if -math.sin(az) > clear: continue
        reach = (.044 * (1 - k) + .017 * k) * R(.85, 1.15) * size; h = (.034 + .062 * k ** .9) * R(.93, 1.07) * tall
        d = Vector((-math.sin(az), math.cos(az), 0)); o = d * .003 + Vector((0, 0, z)); tip = d * reach + Vector((0, 0, z + h))
        tube("stem", [o - Vector((0, 0, .006)), o + Vector((0, 0, h * .35)), d * reach * .35 + Vector((0, 0, z + h * .85)), tip], .00165, STEM(), root, .75)
        b, v = GREENS[i % 3]; me = leaf(f"leaf{i % 6}", droop=.3 + .05 * (i % 3), fold=.28 + .06 * (i % 2), twist=(.25, -.2, .05, -.3, .15, 0)[i % 6], base=b, vein=v)
        place_leaf(me, root, tip, az, R(.08, .4) - .1 * (1 - k), (.053 - .007 * k) * R(.9, 1.1) * size, roll=R(-.15, .15))


def cactus(root, z):
    m = mat("Cactus", "#3f9e46", .45, sss=.15); spine = mat("Spine", "#fff6dc", .6)
    def body(x, y, zz, r, h, ribs, tilt=0):
        p = [(r * math.sin(a), zz0) for a, zz0 in [(i / 14 * math.pi / 2, r - r * math.cos(i / 14 * math.pi / 2)) for i in range(15)]]; p += [(r, r + h * i / 12) for i in range(1, 13)]; p += [(r * math.cos(i / 14 * math.pi / 2), r + h + r * math.sin(i / 14 * math.pi / 2)) for i in range(1, 15)]
        g = bpy.data.objects.new("c", None); sc.collection.objects.link(g); g.parent = root; g.location = (x, y, zz); g.rotation_euler = (0, tilt, 0)
        obj("cactus", lathe("cactus", p, ribs * 14, (ribs, .085)), m, g)
        dot = bpy.data.meshes.get("tuft") or lathe("tuft", [(0, 0), (.0007, .0002), (.0009, .0009), (0, .0016)], 10)
        for i in range(ribs):
            a = i * TAU / ribs
            for j in range(int((h + r * 1.2) / .0085)):
                hz = r * .55 + j * .0085; rr = r if hz < r + h else math.sqrt(max(0, r * r - (hz - r - h) ** 2)); rr = rr if hz > r else math.sqrt(max(0, r * r - (r - hz) ** 2))
                p0 = Vector((math.cos(a) * rr * 1.08, math.sin(a) * rr * 1.08, hz)); o = obj("tuft", dot, spine, g, p0); o.rotation_euler = (0, math.pi / 2, a)
        return r * 2 + h
    top = body(0, 0, z - .008, .0245, .05, 13); body(.0315, .001, z + .03, .0095, .014, 9, .32); body(-.0305, -.002, z + .021, .0085, .012, 9, -.38)
    pet = leaf("petal", .34, -.1, .5, .75, "#ff5f95", "#ffc2d8", veins=3, nu=30, nv=16)
    for ring, (n, pitch, s) in enumerate([(10, .55, .019), (8, .95, .015), (5, 1.25, .010)]):
        for i in range(n): place_leaf(pet, root, (0, 0, z - .009 + top), i * TAU / n + ring * .3, pitch, s, "Petal")


def tulips(root, z):
    cols = [("#ff5a34", "#ffb08a"), ("#ffc21f", "#fff0a8"), ("#ff6fa2", "#ffd0e0"), ("#ff5a34", "#ffb08a"), ("#ff6fa2", "#ffd0e0")]
    for i, (x, y, h) in enumerate([(-.022, -.006, .078), (.02, -.014, .064), (.001, .012, .098), (.031, .008, .083), (-.008, -.02, .058)]):
        b, v = cols[i]; lean = Vector((x * .35, y * .35, 0)); top = Vector((x, y, z + h)) + lean
        tube("stem", [(x * .5, y * .5, z - .005), (x * .8, y * .8, z + h * .4), top], .0017, STEM(), root)
        def petal(u, w, scale=.0265):
            t = w * 2 - 1; r = .0118 * math.sin(math.pi * min(1, .1 + u * .72)) ** .7; r *= 1 + .09 * u; a = t * .62 * max(0, 1 - u ** 5) ** .6; rr = r * (1 + .1 * t * t)
            return (math.sin(a) * rr, math.cos(a) * rr, u * scale)
        A, B = srgb(b), srgb(v); name = f"tulip{b}"
        me = bpy.data.meshes.get(name) or grid(name, 26, 16, petal, lambda u, w: mixc(A, B, .45 * smooth(.62, 1, u) * abs(w * 2 - 1) ** 1.5 + .35 * (1 - smooth(0, .22, u))))
        for k in range(6): o = obj("petal", me, leaf_mat("Petal", .42, .42), root, top, (0, 0, k * TAU / 6), (.86, .86, .97) if k % 2 else 1)
    long = leaf("tulipleaf", .115, .2, .7, .8, "#4f9f3a", "#8fce62", veins=1, nu=70, nv=20, twist=.7)
    for i in range(7): place_leaf(long, root, (0, 0, z - .003), i * 2.4 + .4, 1.15 + .08 * (i % 3), R(.062, .085))


def snake(root, z):
    for i in range(11):
        me = leaf(f"snake{i % 3}", .085, .03 * (i % 3), .5, .5, "#2c7a45", "#6fbb6a", "#f4e07a", wave=.004, veins=14, nu=120, nv=26, twist=(.5, -.6, .2)[i % 3]); r = .0032 * math.sqrt(i) * 1.6
        place_leaf(me, root, (math.cos(i * 2.4) * r, math.sin(i * 2.4) * r, z - .003), i * 2.4 - 1.57, 1.45 - .035 * i ** .5, R(.1, .15) * (1 - .02 * i))


# ───────── the pot ─────────
def face(root, mood="happy"):
    """The display: lime disc, ink features, glass gloss."""
    X = lambda a, b, off=.0003: (a * .0164 / 172, -.0655 - off, .063 - b * .0164 / 172)
    disc = lathe("lcd", [(0, 0), (.0164, 0)], 96) if "lcd" not in bpy.data.meshes else bpy.data.meshes["lcd"]
    col = {"happy": "#a4e34f", "idle": "#a4e34f", "sleepy": "#c4a8ff", "curious": "#ffcb3a"}[mood]
    o = obj("lcd", disc, None, root, (0, -.0655, .063), (math.pi / 2, 0, 0)); me = o.data.copy(); me.materials.clear(); me.materials.append(mat("lcd " + mood, col, .12, coat=1, emit=.35)); o.data = me
    ink = mat("Ink", "#17290c", .25, coat=1); w = .00068
    def arc(p, k=1): tube("ink", [X(*q) for q in p], w * k, ink, root)
    if mood == "curious":
        for e in (-62, 62): o = obj("eye", lathe("eye", [(0, 0), (.0019, 0), (.0019, .0002), (0, .0002)], 40), ink, root, X(e, -18), (math.pi / 2, 0, 0), (1, 1.3, 1))
        arc([(-24, 44), (0, 56), (24, 44)])
    elif mood == "sleepy":
        for e in (-62, 62): arc([(e - 26, -12), (e, 14), (e + 26, -12)])
        arc([(-20, 48), (0, 54), (20, 48)])
    else:
        for e in (-62, 62): arc([(e - 28, -6), (e, -48), (e + 28, -6)])
        arc([(-40, 40), (0, 96), (40, 40)])


def pot(x=0, y=0, z=0, turn=0., plant="leaf", screen=False, mood="happy", lift=0., base=True, wick=False, soil=True, **kw):
    root = bpy.data.objects.new("pot", None); sc.collection.objects.link(root)
    up = bpy.data.objects.new("upper", None); sc.collection.objects.link(up); up.parent = root; up.location.z = lift
    body = obj("body", stl("pp-pot-b8-lipo" if screen else "pp-pot-b7", PLA()), None, up)
    if base: obj("base", stl("pp-reservoir-b6", BASE()), None, root)
    rim = max(v.co.z for v in body.data.vertices); top = rim - .0085
    if screen: face(up, mood)
    if soil:  # the soil meets the real inside wall
        A, N = 180, 46; bpy.context.view_layer.update(); reach = []
        for i in range(A):
            a = i / A * TAU; best = .062
            for h in (0, .003, -.003):
                ok, p, _, _ = body.ray_cast(Vector((0, 0, top + h)), Vector((math.cos(a), math.sin(a), 0)))
                if ok: best = min(best, math.hypot(p.x, p.y))
            reach.append(best + .0006)
        from mathutils import noise
        def f(u, v):
            i = round(v * A) % A; r = u * reach[i]; a = v * TAU; px, py = math.cos(a) * r, math.sin(a) * r
            n = noise.fractal(Vector((px, py, turn)) * 190, 1, 2, 5); return (px, py, top + .0042 * (1 - u * u) + .0021 * n)
        obj("soil", grid("soil", N * 2, A, f), SOIL(), up)
        crumb = bpy.data.meshes.get("crumb")
        if not crumb:
            bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=1)
            for v in bm.verts: v.co *= R(.7, 1.15)
            crumb = bpy.data.meshes.new("crumb"); bm.to_mesh(crumb); bm.free()
        perl = crumb.copy(); perl.name = "perlite"
        for i in range(330):
            a, u = R(0, TAU), math.sqrt(R(0, .9)); r = u * reach[int(a / TAU * A) % A] * .95; light = i % 9 == 0
            obj("crumb", perl if light else crumb, mat("Perlite", "#f6efe2", .9) if light else SOIL(), up, (math.cos(a) * r, math.sin(a) * r, top + .0042 * (1 - u * u) + .0006), (R(0, 6), R(0, 6), 0), R(.0008, .0017) if light else R(.0007, .0021))
    if wick:
        rope = mat("Cotton", "#fff4df", .9, noise=(900, .6, .0006))
        for s in (-1, 1):
            for k in range(3): tube("rope", [(s * .029 + math.cos(k * TAU / 3 + i * .55) * .0019, math.sin(k * TAU / 3 + i * .55) * .0019, (.082 - i * .0030)) for i in range(39)], .0021, rope, up)
    kinds = {"leaf": foliage, "cactus": cactus, "tulips": tulips, "snake": snake}
    if plant: kinds[plant](up, top + .003, **kw)
    root.location = (x, y, z); root.rotation_euler = (0, 0, turn); return root


NX, NY = 4.505 / 40, 2.602 / 40  # where a neighbour docks


# ───────── light and camera ─────────
def area(loc, size, energy, color="#fff6ea", look=(0, 0, .07), spread=None):
    l = bpy.data.lights.new("area", "AREA"); l.shape = "RECTANGLE"; l.size, l.size_y = size if isinstance(size, tuple) else (size, size); l.energy = energy; l.color = srgb(color)
    if spread: l.spread = math.radians(spread)
    o = bpy.data.objects.new("area", l); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o


def sun(direction, energy, angle=1.2, color="#ffe9c8"):
    l = bpy.data.lights.new("sun", "SUN"); l.energy = energy; l.angle = math.radians(angle); l.color = srgb(color)
    o = bpy.data.objects.new("sun", l); sc.collection.objects.link(o); o.rotation_euler = Vector(direction).to_track_quat("-Z", "Y").to_euler(); return o


def world(color, strength):
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; b = w.node_tree.nodes["Background"]; b.inputs["Color"].default_value = (*srgb(color), 1); b.inputs["Strength"].default_value = strength


def camera(eye, look, lens, res, stop=None, focus=None):
    c = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(c); sc.camera = c; c.location = eye; c.data.lens = lens; c.data.clip_start = .01
    c.rotation_euler = (Vector(look) - Vector(eye)).to_track_quat("-Z", "Y").to_euler()
    if stop: c.data.dof.use_dof = True; c.data.dof.aperture_fstop = stop; c.data.dof.focus_distance = (Vector(focus or look) - Vector(eye)).length
    sc.render.resolution_x, sc.render.resolution_y = res; sc.render.resolution_percentage = SCALE


def cove(color, back=.5, floor=None, rough=.75):
    """Seamless paper: floor curving up into a wall."""
    m = mat("Cove" + color, color, rough); r = .12
    pts = [(-3, 0)] + [(back - r + r * math.sin(a), r - r * math.cos(a)) for a in [i / 20 * math.pi / 2 for i in range(21)]] + [(back, 3)]
    return obj("cove", grid("cove", len(pts) - 1, 1, lambda u, v: ((v - .5) * 8, *pts[round(u * (len(pts) - 1))])), m)


def books(x, y, z, cols, lay=False, rot=0.):
    for i, (c, t, h) in enumerate(cols):
        m = mat("Book" + c, c, .55, noise=(1200, .15, .0002)); page = mat("Page", "#fff6e2", .9)
        if lay: box((.2, .14, t), (x, y, z + t / 2), m, .002, rot + R(-.08, .08)); box((.194, .138, t - .005), (x + .001, y - .0026, z + t / 2), page, .0005, rot); z += t
        else: box((t, .14, h), (x + t / 2, y, z + h / 2), m, .002); x += t + .0012


# ───────── shots ─────────
def studio(k=1.):
    world("#fff8ee", .40 * k)
    area((-.75, -.75, .95), .55, 25 * k); area((.95, -.35, .5), (.4, .9), 3.2 * k, "#eef5ff"); area((.35, .8, .75), (.9, .4), 15 * k, "#fff2dc"); area((0, -1.2, .12), (1, .3), 2.2 * k)


if CUT:
    studio()
    big = (1800, 1800)
    if SHOT == "cut-core": pot(turn=.42, n=12); camera((0, -.95, .42), (0, 0, .102), 121, big)
    if SHOT == "cut-screen": pot(turn=.3, screen=True, n=9); camera((0, -.95, .33), (0, 0, .102), 121, big)
    if SHOT == "cut-lush": pot(turn=.5, n=21, size=1.12, tall=1.22); camera((0, -1.05, .36), (0, 0, .118), 121, big)
    if SHOT == "cut-snake": pot(turn=.5, plant="snake"); camera((0, -1.05, .36), (0, 0, .118), 110, big)
    if SHOT == "cut-trio":
        pot(-NX, -NY, plant="cactus"); pot(0, 0, n=11); pot(NX, -NY, plant="tulips", screen=True); camera((0, -1.45, .74), (0, -.045, .085), 123, (2400, 1700))
    if SHOT == "cut-cores": pot(-NX, -NY, plant="cactus"); pot(0, 0, n=11); pot(NX, -NY, plant="tulips"); camera((0, -1.45, .74), (0, -.045, .085), 123, (2400, 1700))
    if SHOT == "cut-duo": pot(-NX / 2, -NY / 2, plant="snake"); pot(NX / 2, NY / 2, screen=True, n=10); camera((.35, -1.25, .5), (0, 0, .095), 128, (2000, 1700))
    if SHOT == "cut-open": pot(turn=.42, lift=.078, wick=True, n=11); camera((0, -1.15, .30), (0, 0, .135), 112, big)
    if SHOT == "cut-top": pot(turn=.2, n=9, size=.95, tall=.72); camera((0, -.42, .86), (0, .0, .085), 132, big)
    if SHADOW:
        c = obj("catcher", grid("catcher", 1, 1, lambda u, v: ((u - .5) * 4, (v - .5) * 4, 0)), mat("Catch", "#6d6256", 1)); c.is_shadow_catcher = True

elif SHOT == "family":  # everyone together, on cream
    cove("#fff2da", .55); world("#fff8ee", .85); sun((.62, .5, -.72), 3.4, 1.5); area((-.9, -.7, .9), .8, 6)
    pot(-NX, -NY, plant="cactus"); pot(0, 0, n=13); pot(NX, -NY, plant="tulips", screen=True); pot(2 * NX, 0, plant="snake"); camera((.056, -1.4, .5), (.056, -.03, .098), 84, (2000, 1250), 9, (0, -.12, .08))

elif SHOT == "sill":  # morning sun through a window
    world("#cfe8ff", .6); white = mat("Frame", "#ffffff", .4, bevel=.001); wall = mat("Wall sky", "#86c9ff", .85)
    box((3, 1.0, .04), (0, -.3, -.02), white, .004); box((1.1, .08, 2), (-1.05, .18, 1), wall, 0); box((1.1, .08, 2), (1.09, .18, 1), wall, 0)
    for x in (-.49, .02, .53): box((.026, .05, 1.2), (x, .19, .6), white, .003)
    for h in (.012, .40): box((1.05, .05, .026), (.02, .19, h), white, .003)
    sky = obj("sky", grid("sky", 1, 1, lambda u, v: ((u - .5) * 6, 2.4, (v - .3) * 4)), mat("Sky", "#9fd6ff", 1, emit=1.0)); far = [sky]
    hill = lathe("hill", [(1.5 * math.cos(i / 20 * math.pi / 2), 1.5 * math.sin(i / 20 * math.pi / 2)) for i in range(21)], 60)
    far += [obj("hill", hill, mat("Hill", "#6fbf3f", 1, emit=.25), None, (-.9, 2.2, -1.30)), obj("hill", hill.copy(), mat("Hill", "#6fbf3f"), None, (1.0, 2.35, -1.42))]
    for o in far: o.visible_shadow = False
    sun((-.62, -.55, -.55), 7, .8); area((.3, -1.3, .7), 1.1, 15, "#fff4e6")
    pot(-.035, .0, turn=.28, screen=True, n=13, mood="happy"); pot(.2, .02, turn=-.2, plant="tulips"); camera((.075, -1.05, .27), (.075, 0, .112), 70, (2000, 1250), 5.6, (-.03, -.06, .08))

elif SHOT == "desk":
    m = mat("Desk", "#f07b4c", .5); box((3, .75, .04), (0, .05, -.02), m, .004); obj("wall", grid("wall", 1, 1, lambda u, v: ((u - .5) * 6, .42, v * 3 - 1)), mat("Wall sun", "#ffcb3a", .85)); world("#fff3da", .8); sun((.6, .72, -.55), 3.8, 2); area((-1, -.8, .9), .9, 9)
    pot(-.02, .02, turn=.22, screen=True, n=11, mood="idle")
    books(.235, .12, 0, [("#1d4d2a", .03, 0), ("#ffb3cf", .024, 0), ("#fff2da", .034, 0)], True, .12)
    cup = lathe("cup", [(0, .004), (.032, .004), (.033, .006), (.034, .09), (.0365, .09), (.0365, .001), (.035, 0), (0, 0)], 90); obj("cup", cup, mat("Cup", "#86c9ff", .3, coat=.6, bevel=.001), None, (-.215, .11, 0))
    for i, (c, a, b) in enumerate([("#ff6a3d", .22, .3), ("#a4e34f", -.2, 1.6), ("#17290c", .16, 3), ("#ffb3cf", -.1, 4.4)]):
        d = Vector((math.sin(a), .1 * math.cos(b), 1)).normalized(); s = Vector((-.215 - a * .05, .11, .006)); tube("pencil", [s, s + d * .15], .0036, mat("Pencil" + c, c, .35, coat=.5));
        e = s + d * .15; tube("tip", [e, e + d * .011], .0035, mat("Wood", "#f3d3a4", .7), None, .1)
    box((.15, .21, .012), (-.17, -.11, .006), mat("Note", "#c4a8ff", .5), .002, .25); tube("pen", [(-.2, -.16, .017), (-.12, -.06, .017)], .0042, mat("Pen", "#17290c", .3, coat=.8))
    camera((.01, -1.15, .36), (.01, 0, .09), 68, (2000, 1250), 5.6, (-.02, -.06, .08))

elif SHOT == "shelf":
    obj("wall", grid("wall", 1, 1, lambda u, v: ((u - .5) * 6, .15, v * 4 - 2)), mat("Wall pink", "#ffb3cf", .85)); box((1.25, .24, .028), (.02, .03, -.014), mat("Shelf", "#fff2da", .5), .004); box((1.25, .24, .028), (.02, .03, .372), mat("Shelf", "#fff2da", .5), .004)
    world("#fff0f0", .75); sun((.7, .62, -.5), 3.2, 2); area((-.7, -1.2, .5), 1, 9)
    pot(-.2, .015, n=12, turn=.35); pass
    pot(.03, .01, turn=.1, screen=True, plant="snake", mood="idle"); books(.17, .035, 0, [("#1d4d2a", .03, .21), ("#ff6a3d", .022, .19), ("#ffcb3a", .036, .225), ("#86c9ff", .02, .18), ("#fff2da", .028, .205)]); books(-.5, .035, 0, [("#c4a8ff", .034, .2), ("#a4e34f", .02, .185), ("#1d4d2a", .026, .215)])
    camera((-.01, -1.5, .22), (-.01, 0, .118), 80, (2000, 1250), 8, (0, -.06, .08))

elif SHOT == "kitchen":  # base off, filled at the counter
    tile = mat("Tile", "#a4e34f", .18, coat=.8); s = .078
    for i in range(-14, 15):
        for j in range(0, 11): box((s - .003, .012, s - .003), (i * s, .30 + R(-.0004, .0004), j * s + s / 2), tile, .0022)
    obj("grout", grid("grout", 1, 1, lambda u, v: ((u - .5) * 6, .3, v * 3)), mat("Grout", "#dff7bb", .9)); box((3, .8, .04), (0, 0, -.02), mat("Counter", "#fff7ea", .3, coat=.3), .004)
    world("#fbffef", .55); sun((.72, .5, -.62), 3.3, 1.6); area((-.9, -1, .8), .9, 7)
    low = min(v.co.z for v in stl("pp-pot-b7", PLA()).vertices); pot(.095, .05, -low, turn=.3, base=False, n=13); b = obj("base", stl("pp-reservoir-b6", BASE()), None, None, (-.09, -.05, 0), (0, 0, .5))
    obj("water", lathe("water", [(0, 0), (.0475, 0)], 90), mat("Water", "#2f8dff", .05, coat=1), None, (-.09, -.05, .0225))
    jug = [(0, .003), (.043, .003), (.047, .008), (.05, .06), (.046, .11), (.040, .145), (.044, .165), (.0465, .165), (.0425, .145), (.0485, .11), (.0528, .06), (.05, .004), (.045, 0), (0, 0)]
    obj("jug", lathe("jug", jug, 110), mat("Jug", "#ff6a3d", .25, coat=.7), None, (-.27, .1, 0)); tube("handle", [(-.315, .1, .145), (-.365, .1, .15), (-.372, .1, .08), (-.317, .1, .045)], .0062, mat("Jug", "#ff6a3d"))
    camera((-.055, -1.12, .42), (-.055, 0, .092), 60, (2000, 1250), 6.3, (.03, -.03, .06))

elif SHOT == "bedside":  # evening, a lamp and a sleepy face
    obj("wall", grid("wall", 1, 1, lambda u, v: ((u - .5) * 6, .34, v * 3 - 1)), mat("Wall lilac", "#a98bee", .85)); box((2.4, .7, .04), (0, .05, -.02), mat("Table", "#7a55c8", .5), .004)
    world("#a99bff", .6); lamp = lathe("lamp", [(0, 0)] + [(.075 * math.sin(i / 40 * math.pi), .075 - .075 * math.cos(i / 40 * math.pi)) for i in range(1, 40)] + [(0, .15)], 80)
    obj("lamp", lamp, mat("Lamp", "#ffdf9e", .5, emit=6), None, (.215, .1, .028)); obj("foot", lathe("foot", [(0, 0), (.05, 0), (.052, .004), (.05, .03), (.03, .036), (0, .036)], 80), mat("Foot", "#ffcb3a", .3, coat=.6, bevel=.001), None, (.215, .1, 0))
    area((-.8, -1.0, .8), .7, 13, "#e6deff"); area((.5, -.5, .5), .4, 3, "#ffd59a"); pot(-.04, .0, turn=-.12, screen=True, n=12, mood="sleepy"); books(-.27, .06, 0, [("#1d4d2a", .026, 0), ("#ff6a3d", .03, 0)], True, -.2)
    camera((.01, -1.12, .27), (.01, 0, .1), 68, (2000, 1250), 5, (-.04, -.06, .07))

elif SHOT == "rim":  # close on a fill hole
    cove("#86c9ff", .6); world("#eef7ff", .55); sun((.55, .45, -.72), 3.3, 1.5); area((-.7, -.5, .8), .6, 5); pot(turn=-1.02, n=11, size=.95, tall=.8, clear=.55)
    h = Vector((math.cos(-1.02) * .065, math.sin(-1.02) * .065, 0)); wet = mat("Pour", "#2f8dff", .04, coat=1, sss=.3)
    obj("pour", grid("pour", 160, 40, lambda u, v: ((.0052 + .0007 * math.sin(u * 31) + .0004 * math.sin(v * TAU * 2 + u * 40)) * math.cos(v * TAU) + .0012 * math.sin(u * 9), (.0052 + .0007 * math.sin(u * 27 + 1)) * math.sin(v * TAU), .08 + u * .3), closed=True), wet, None, h)
    camera((.10, -.40, .33), (.022, -.03, .121), 66, (2000, 1250), 9, (h.x, h.y, .125))

# ───────── render ─────────
prefs = bpy.context.preferences
if not prefs.addons.get("cycles"): bpy.ops.preferences.addon_enable(module="cycles")
sc.render.engine = "CYCLES"
try:
    p = prefs.addons["cycles"].preferences; p.compute_device_type = "METAL"; p.get_devices()
    for d in p.devices: d.use = d.type != "CPU"
    sc.cycles.device = "GPU"; print("DEVICES", [d.name for d in p.devices if d.use])
except Exception as e: print("CPU only:", e)
sc.cycles.samples = SAMPLES; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .02; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 8
sc.view_settings.view_transform = "Khronos PBR Neutral"; sc.view_settings.exposure = float(os.environ.get("EV", 0))
sc.render.film_transparent = CUT; img = sc.render.image_settings; img.file_format = "PNG"; img.color_mode = "RGBA" if CUT else "RGB"; img.compression = 60
name = SHOT + ("-shadow" if SHADOW else ""); path = os.path.join(OUT, name + ".png"); sc.render.filepath = path
bpy.ops.render.render(write_still=True)

if CUT:  # trim; a shadow must reach zero before the picture ends
    im = bpy.data.images.load(path); w, h = im.size; px = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(px); px = px.reshape(h, w, 4)
    if SHADOW:
        dark = px[..., :3].max(2) < .004; a = px[..., 3]; gx = np.minimum(np.arange(w), np.arange(w)[::-1]) / (w * .12); gy = np.minimum(np.arange(h), np.arange(h)[::-1]) / (h * .12)
        fade = np.clip(np.minimum(gx[None, :], gy[:, None]), 0, 1); fade = fade * fade * (3 - 2 * fade); a[dark] = np.clip((a[dark] - .24) / .76, 0, 1) * .75 * fade[dark]
    ys, xs = np.where(px[..., 3] > .012); pad = int(w * .01); y0, y1, x0, x1 = max(0, ys.min() - pad), min(h, ys.max() + pad), max(0, xs.min() - pad), min(w, xs.max() + pad)
    edge = max(px[0, :, 3].max(), px[-1, :, 3].max(), px[:, 0, 3].max(), px[:, -1, 3].max()); print("EDGE ALPHA", round(float(edge), 3))
    c = px[y0:y1, x0:x1]; o = bpy.data.images.new("t", c.shape[1], c.shape[0], alpha=True); o.pixels.foreach_set(c.ravel()); o.filepath_raw = path; o.file_format = "PNG"; o.save()
print("DONE", path)
