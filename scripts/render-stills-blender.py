"""Headless Cycles studio stills of the B7 Core / B8 Screen prototypes.
Usage: Blender -b --python scene.py -- <models dir> <out dir> <shot> [samples]
shots: hero, threeq, detail, screen, cut_hero, cut_threeq, cut_detail
"""
import bpy, bmesh, math, sys, random
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index("--") + 1:]
MODELS, OUT, SHOT = argv[0], argv[1], argv[2]
SAMPLES = int(argv[3]) if len(argv) > 3 else 160
HERE = __file__.rsplit("/", 1)[0]
CUT = SHOT.startswith("cut_")
VIEW = SHOT[4:] if CUT else SHOT
SCREEN = VIEW == "screen"

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
random.seed(7)

def mat(name, color, rough=0.8, sss=0.0, bump=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    if sss:
        b.inputs["Subsurface Weight"].default_value = sss
    if bump:
        bump(nt, b)
    return m

def srgb(h):
    h = h.lstrip("#"); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)

def layer_lines(nt, b):
    tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    w = nt.nodes.new("ShaderNodeMath"); w.operation = "SINE"
    mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = 2 * math.pi / 0.0002
    bm = nt.nodes.new("ShaderNodeBump"); bm.inputs["Strength"].default_value = 0.08; bm.inputs["Distance"].default_value = 0.00004
    nt.links.new(tc.outputs["Object"], sep.inputs[0]); nt.links.new(sep.outputs["Z"], mul.inputs[0])
    nt.links.new(mul.outputs[0], w.inputs[0]); nt.links.new(w.outputs[0], bm.inputs["Height"])
    nt.links.new(bm.outputs["Normal"], b.inputs["Normal"])

def noise_bump(scale, strength):
    def f(nt, b):
        n = nt.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = scale; n.inputs["Detail"].default_value = 8
        bm = nt.nodes.new("ShaderNodeBump"); bm.inputs["Strength"].default_value = strength
        nt.links.new(n.outputs["Fac"], bm.inputs["Height"]); nt.links.new(bm.outputs["Normal"], b.inputs["Normal"])
    return f

PLA = mat("PLA", srgb("#ece3da"), 0.62, bump=layer_lines)
PLA_B = mat("PLA_base", srgb("#e6dcd2"), 0.62, bump=layer_lines)
SOIL = mat("Soil", srgb("#2b1f17"), 0.95, bump=noise_bump(900, 0.6))
LEAF = mat("Leaf", srgb("#2f6a24"), 0.38, sss=0.05)
LEAF2 = mat("Leaf2", srgb("#3d7a2c"), 0.38, sss=0.05)
STEM = mat("Stem", srgb("#5d8a3a"), 0.5)

def imp(f, m):
    bpy.ops.wm.stl_import(filepath=f"{MODELS}/{f}")
    o = bpy.context.selected_objects[0]
    o.data.materials.append(m)
    for p in o.data.polygons: p.use_smooth = False
    return o

pot = imp("pp-pot-b8-lipo.stl" if SCREEN else "pp-pot-b7.stl", PLA)
res = imp("pp-reservoir-b6.stl", PLA_B)
RIM = max(v.co.z for v in pot.data.vertices)
SOIL_Z = RIM - 0.0145

# --- soil: hex slab matching the inner opening (apothem 58.5 mm), slightly mounded
bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.0585 / math.cos(math.pi / 6) - 0.0006, depth=0.012,
                                    location=(0, 0, SOIL_Z - 0.006), rotation=(0, 0, 0))  # vertices on the pot corners (30°, 90°…), flats on the faces
soil = bpy.context.object; soil.data.materials.append(SOIL)
sub = soil.modifiers.new("s", "SUBSURF"); sub.levels = 0; sub.render_levels = 0
bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.mesh.subdivide(number_cuts=24); bpy.ops.object.mode_set(mode="OBJECT")
for v in soil.data.vertices:
    if v.co.z > 0.005:
        r = math.hypot(v.co.x, v.co.y)
        v.co.z += 0.003 * max(0, 1 - r / 0.06) + random.uniform(-0.0007, 0.0007)
# soil crumbs
for i in range(220):
    a = random.uniform(0, 2 * math.pi); r = random.uniform(0, 0.05)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=random.uniform(0.0003, 0.0009),
                                          location=(r * math.cos(a), r * math.sin(a), SOIL_Z + 0.0012 * (1 - r / 0.06) + 0.0004))
    bpy.context.object.data.materials.append(SOIL)

# --- pothos: heart leaves on arching petioles
def leaf_mesh(size):
    bm = bmesh.new(); pts = []
    N = 28
    for i in range(N + 1):
        t = i / N * math.pi  # half outline, tip at t=0 -> base at pi
        x = math.sin(t) * (0.55 + 0.25 * math.sin(t)) ; y = math.cos(t) * 1.0 - 0.15 * math.sin(2 * t)
        pts.append((x, y))
    verts_r = [bm.verts.new((x * size * 0.95, (y + 1) * size, 0)) for x, y in pts]
    verts_l = [verts_r[0]] + [bm.verts.new((-x * size * 0.95, (y + 1) * size, 0)) for x, y in pts[1:-1]] + [verts_r[-1]]
    mid = [bm.verts.new((0, (pts[i][1] + 1) * size, 0)) for i in range(1, N)]
    for i in range(N):
        a = verts_r[i]; b = verts_r[i + 1]
        c = mid[i] if i < N - 1 else verts_r[-1]
        d = mid[i - 1] if i > 0 else verts_r[0]
        if i == 0: bm.faces.new((d, a, b, c)) if False else bm.faces.new((a, b, c))
        elif i == N - 1: bm.faces.new((d, a, b))
        else: bm.faces.new((d, a, b, c))
        a2 = verts_l[i]; b2 = verts_l[i + 1]
        if i == 0: bm.faces.new((a2, c, b2))
        elif i == N - 1: bm.faces.new((d, b2, a2))
        else: bm.faces.new((d, c, b2, a2))
    for v in bm.verts:  # fold along midrib + curl the tip down
        v.co.z = abs(v.co.x) * 0.3 - (v.co.y / (2 * size)) ** 2 * size * 0.35
    me = bpy.data.meshes.new("leaf"); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    return me

leaves = [  # (azimuth deg, height above soil, reach, leaf size, tilt)
    (20, 0.060, 0.020, 0.040, 25), (95, 0.050, 0.028, 0.036, 15), (165, 0.072, 0.014, 0.042, 35),
    (230, 0.042, 0.032, 0.034, 5), (300, 0.064, 0.022, 0.038, 20), (330, 0.030, 0.036, 0.030, -10),
    (60, 0.080, 0.008, 0.032, 45), (200, 0.026, 0.040, 0.028, -15),
]
for k, (az, h, reach, size, tilt) in enumerate(leaves):
    a = math.radians(az); base = Vector((0.004 * math.cos(a + 1), 0.004 * math.sin(a + 1), SOIL_Z))
    tip = Vector((reach * math.cos(a), reach * math.sin(a), SOIL_Z + h))
    cu = bpy.data.curves.new("stem", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.0012; cu.bevel_resolution = 2
    sp = cu.splines.new("BEZIER"); sp.bezier_points.add(1)
    p0, p1 = sp.bezier_points
    p0.co = base; p0.handle_left = base; p0.handle_right = base + Vector((0, 0, h * 0.6))
    p1.co = tip; p1.handle_left = tip - Vector((math.cos(a), math.sin(a), 0.3)) * 0.02; p1.handle_right = tip
    st = bpy.data.objects.new("stem", cu); sc.collection.objects.link(st); cu.materials.append(STEM)
    lf = bpy.data.objects.new("leaf", leaf_mesh(size * 0.62)); sc.collection.objects.link(lf)
    lf.data.materials.append(LEAF if k % 2 else LEAF2)
    lf.location = tip
    lf.rotation_euler = (math.radians(tilt), 0, a - math.pi / 2)
    sd = lf.modifiers.new("t", "SOLIDIFY"); sd.thickness = 0.0005

# --- screen (B8): lit GC9A01 face behind cover glass, centre (−66.2, 0, 63.0) mm
if SCREEN:
    img = bpy.data.images.load(f"{HERE}/render-face.png")
    m = bpy.data.materials.new("LCD"); m.use_nodes = True; nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    tx = nt.nodes.new("ShaderNodeTexImage"); tx.image = img
    nt.links.new(tx.outputs["Color"], b.inputs["Base Color"]); nt.links.new(tx.outputs["Color"], b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = 0.7; b.inputs["Roughness"].default_value = 0.08
    b.inputs["Coat Weight"].default_value = 1.0; b.inputs["Coat Roughness"].default_value = 0.03
    bpy.ops.mesh.primitive_circle_add(vertices=96, radius=0.0164, fill_type="NGON",
                                      location=(-0.0662, 0, 0.063), rotation=(0, -math.pi / 2, 0))
    disp = bpy.context.object; disp.data.materials.append(m)
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.uv.cylinder_project(); bpy.ops.uv.project_from_view if False else None
    bpy.ops.object.mode_set(mode="OBJECT")
    # planar UV from local XY
    uv = disp.data.uv_layers.active or disp.data.uv_layers.new()
    for poly in disp.data.polygons:
        for li in poly.loop_indices:
            co = disp.data.vertices[disp.data.loops[li].vertex_index].co
            uv.data[li].uv = (0.5 - co.y / 0.0328, 0.5 + co.x / 0.0328)
    bk = mat("PCB", (0.01, 0.01, 0.012), 0.5)
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.0185, depth=0.002, location=(-0.0651, 0, 0.063), rotation=(0, math.pi / 2, 0))
    bpy.context.object.data.materials.append(bk)

# --- studio: infinity cove, big softbox upper-front-left, fill, rim
if not CUT:
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0))
    fl = bpy.context.object
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT"); bpy.ops.mesh.subdivide(number_cuts=40); bpy.ops.object.mode_set(mode="OBJECT")
    fm = mat("Floor", srgb("#f0ebe4"), 0.95); fl.data.materials.append(fm)
    nt = fm.node_tree; b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    outn = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (*srgb("#efe9e2"), 1); em.inputs["Strength"].default_value = 2.4
    tc = nt.nodes.new("ShaderNodeTexCoord"); ln = nt.nodes.new("ShaderNodeVectorMath"); ln.operation = "LENGTH"
    mr = nt.nodes.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = 0.45; mr.inputs["From Max"].default_value = 1.6
    mx = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(tc.outputs["Object"], ln.inputs[0]); nt.links.new(ln.outputs["Value"], mr.inputs["Value"])
    nt.links.new(mr.outputs["Result"], mx.inputs[0]); nt.links.new(b.outputs[0], mx.inputs[1])
    nt.links.new(em.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], outn.inputs["Surface"])
else:
    bpy.ops.mesh.primitive_plane_add(size=3, location=(0, 0, 0)); fl = bpy.context.object
    fl.is_shadow_catcher = True
    fl.data.materials.append(mat("Catcher", (0.8, 0.8, 0.8), 1))

def area(name, loc, size, energy, color=(1, 0.97, 0.93)):
    l = bpy.data.lights.new(name, "AREA"); l.size = size; l.energy = energy; l.color = color
    o = bpy.data.objects.new(name, l); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, 0.06)) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()

CAMS = {  # direction from target to eye, distance, target z, lens
    "hero":   ((0.92, 0.18, 0.42), 0.62, 0.085, 70),
    "threeq": ((0.75, 0.62, 0.40), 0.62, 0.085, 70),
    "detail": ((0.55, 0.30, 0.78), 0.34, 0.112, 70),
    "screen": ((-0.95, -0.12, 0.30), 0.60, 0.085, 70),
}
d, dist, tz, lens = CAMS[VIEW]
dv = Vector(d).normalized()
side = Vector((-dv.y, dv.x, 0)).normalized()
area("key", tuple(dv * 0.9 + side * 0.9 + Vector((0, 0, 1.1))), 1.2, 70)
area("fill", tuple(dv * 0.8 - side * 1.1 + Vector((0, 0, 0.4))), 1.5, 14, (0.93, 0.96, 1.0))
area("rim", tuple(-dv * 0.9 + Vector((0, 0, 0.8))), 0.8, 25)
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
w.node_tree.nodes["Background"].inputs["Color"].default_value = (*srgb("#f3eee8"), 1)
w.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.15
# camera rays see a bright cream backdrop; lighting stays dim (no grey horizon)
wn = w.node_tree; lp = wn.nodes.new("ShaderNodeLightPath"); bg2 = wn.nodes.new("ShaderNodeBackground")
bg2.inputs["Color"].default_value = (*srgb("#efe9e2"), 1); bg2.inputs["Strength"].default_value = 2.4
mx = wn.nodes.new("ShaderNodeMixShader"); outn = next(n for n in wn.nodes if n.type == "OUTPUT_WORLD")
wn.links.new(lp.outputs["Is Camera Ray"], mx.inputs[0]); wn.links.new(wn.nodes["Background"].outputs[0], mx.inputs[1])
wn.links.new(bg2.outputs[0], mx.inputs[2]); wn.links.new(mx.outputs[0], outn.inputs["Surface"])

cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam
cam.data.lens = lens
tgt = Vector((0, 0, tz)); cam.location = tgt + dv * dist
cam.rotation_euler = (tgt - cam.location).to_track_quat("-Z", "Y").to_euler()
cam.data.dof.use_dof = VIEW == "detail"; cam.data.dof.focus_distance = dist - 0.03; cam.data.dof.aperture_fstop = 9

sc.render.engine = "CYCLES"
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"; prefs.get_devices()
    for dev in prefs.devices: dev.use = True
    sc.cycles.device = "GPU"
except Exception as e:
    print("GPU off", e)
sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "AgX - Medium High Contrast" if False else "None"
sc.view_settings.exposure = -0.2
sc.render.resolution_x = sc.render.resolution_y = 1024 if not CUT else 1400
sc.render.film_transparent = CUT
sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_mode = "RGBA" if CUT else "RGB"
sc.render.filepath = f"{OUT}/{SHOT}.png"
bpy.ops.render.render(write_still=True)
print("RENDERED", sc.render.filepath)
