"""Lifestyle stills: P'tit Pousse B7/B8 in Poly Haven rooms (HDRI backdrop + real surface + props).
Usage: Blender -b --python rooms.py -- <models dir> <assets dir> <out dir> <scene> [samples]
"""
import bpy, math, sys, os
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
MODELS, ASSETS, OUT, SCENE = argv[:4]
SAMPLES = int(argv[4]) if len(argv) > 4 else 192
SIGN = float(os.environ.get("HDRI_SIGN", "-1"))
HERE = os.path.dirname(os.path.abspath(__file__))
PRODUCT_SRC = open(os.path.join(HERE, "render-stills-blender.py")).read().split("# --- studio")[0]

S = {
    # props: (asset, fwd behind pot along the view, side (+ = right in frame), size m, yaw)
    "windowsill": dict(hdri="lebombo", u=0.64, k=1.0, tex="paint", back=0.18, pots=[("screen", 0, 0, 0)],
                       props=[("ceramic_vase_02", 0.10, -0.17, 0.16, 0.6)],
                       cam=((-0.86, -0.32, 0.14), 0.80, 0.075, 55)),
    "desk": dict(hdri="kiara_interior", u=0.44, k=1.0, tex="oak_veneer_01", back=0.45, pots=[("screen", 0, 0, 0)],
                 props=[("binder_notebook", -0.02, -0.22, 0.30, 0.3), ("desk_lamp_arm_01", 0.22, 0.20, 0.45, 2.6)],
                 cam=((-0.88, -0.25, 0.14), 0.85, 0.075, 55)),
    "kitchen": dict(hdri="cayley_interior", u=0.47, k=1.0, tex="marble_01", back=0.35, pots=[("core", 0, 0, 0.3)],
                    props=[("wooden_cutting_board", 0.16, 0.12, 0.36, 1.2), ("vintage_electric_kettle", 0.22, -0.26, 0.24, 2.2),
                           ("wooden_bowl_01", -0.05, 0.24, 0.15, 0)],
                    cam=((0.85, -0.42, 0.14), 0.85, 0.075, 55)),
    "bedside": dict(hdri="lythwood_room", u=0.64, k=0.9, tex="american_walnut_veneer", back=0.22, pots=[("screen", 0, 0, 0)],
                    props=[("standing_picture_frame_01", 0.10, 0.17, 0.16, 0.3), ("brass_candleholders", 0.08, -0.18, 0.20, 0)],
                    cam=((-0.90, -0.20, 0.14), 0.80, 0.075, 55)),
    "living-room": dict(hdri="hotel_room", u=0.56, k=1.0, tex="fine_grained_wood", back=0.40,
                        pots=[("core", 0.0, 0.0739, 0), ("screen", 0.0, -0.0739, 0)],
                        props=[("potted_plant_02", 0.30, 0.36, 0.55, 0), ("wooden_bowl_01", 0.0, -0.30, 0.18, 0)],
                        cam=((-0.90, -0.15, 0.14), 1.0, 0.075, 55)),
    "shelf": dict(hdri="reading_room", u=0.47, k=1.0, tex="oak_veneer_01", back=0.16, pots=[("core", 0, 0, 0.5)],
                  props=[("ceramic_vase_02", 0.06, 0.20, 0.22, 0), ("binder_notebook", 0.02, -0.22, 0.28, 0.0)],
                  cam=((0.80, -0.50, 0.14), 0.85, 0.075, 55)),
}[SCENE]

sc = None
def build_pot(variant, first):
    src = PRODUCT_SRC if first else PRODUCT_SRC.replace("bpy.ops.wm.read_factory_settings(use_empty=True)", "")
    before = set(bpy.data.objects)
    g = {"__file__": os.path.join(HERE, "render-stills-blender.py"), "__name__": "product"}
    sys.argv = ["x", "--", MODELS, OUT, "screen" if variant == "screen" else "hero"]
    exec(compile(src, "scene.py", "exec"), g)
    new = [o for o in bpy.data.objects if o not in before]
    root = bpy.data.objects.new(f"pot_{variant}", None); bpy.context.scene.collection.objects.link(root)
    for o in new:
        if o.parent is None: o.parent = root
    return root

for i, (variant, x, y, yaw) in enumerate(S["pots"]):
    r = build_pot(variant, i == 0)
    r.location = (x, y, 0); r.rotation_euler = (0, 0, yaw)
sc = bpy.context.scene

def srgb(h):
    h = h.lstrip("#"); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)

# --- surface
CD = Vector(S["cam"][0]); LOOK = Vector((-CD.x, -CD.y, 0)).normalized(); SIDE = Vector((LOOK.y, -LOOK.x, 0))
L = 1.6
bpy.ops.mesh.primitive_cube_add(size=1, location=tuple(LOOK * (S["back"] - L / 2) + Vector((0, 0, -0.02)))); top = bpy.context.object
top.scale = (L, 2.4, 0.04); top.rotation_euler = (0, 0, math.atan2(LOOK.y, LOOK.x))
m = bpy.data.materials.new("surface"); m.use_nodes = True; nt = m.node_tree
b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
if S["tex"] == "paint":
    b.inputs["Base Color"].default_value = (*srgb("#ece8e1"), 1); b.inputs["Roughness"].default_value = 0.55
else:
    d = f"{ASSETS}/tex/{S['tex']}"
    tc = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (1.2, 1.2, 1.2)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    def tex(fn, non_color=False):
        t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(f"{d}/{fn}.jpg"); t.projection = "BOX"
        if non_color: t.image.colorspace_settings.name = "Non-Color"
        nt.links.new(mp.outputs["Vector"], t.inputs["Vector"]); return t
    nt.links.new(tex("Diffuse").outputs["Color"], b.inputs["Base Color"])
    nt.links.new(tex("Rough", True).outputs["Color"], b.inputs["Roughness"])
    nm = nt.nodes.new("ShaderNodeNormalMap"); nt.links.new(tex("nor_gl", True).outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], b.inputs["Normal"])
top.data.materials.append(m)

# --- props (Poly Haven glTF, real-world scale; last value = yaw)
for name, fwd, side, size, yaw in S["props"]:
    x, y = (LOOK * fwd + SIDE * side)[:2]
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=f"{ASSETS}/models/{name}/{name}.gltf")
    new = [o for o in bpy.data.objects if o not in before]
    root = bpy.data.objects.new(name, None); sc.collection.objects.link(root)
    for o in new:
        if o.parent is None: o.parent = root
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in new if o.type == "MESH" for c in o.bound_box]
    mn = Vector([min(p[i] for p in pts) for i in range(3)]); mx = Vector([max(p[i] for p in pts) for i in range(3)])
    s = size / max(mx - mn)
    root.scale = (s, s, s); root.rotation_euler = (0, 0, yaw)
    cx, cy = (mn.x + mx.x) / 2 * s, (mn.y + mx.y) / 2 * s
    root.location = (x - cx, y - cy, -mn.z * s)

# --- world: HDRI, rotated so the window sits behind the pot
cam_d = Vector(S["cam"][0]).normalized()
look = -cam_d
u0 = math.atan2(look.y, -look.x) / (2 * math.pi) + 0.5
w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True; wn = w.node_tree
env = wn.nodes.new("ShaderNodeTexEnvironment"); env.image = bpy.data.images.load(f"{ASSETS}/hdri/{S['hdri']}.hdr")
tc = wn.nodes.new("ShaderNodeTexCoord"); mp = wn.nodes.new("ShaderNodeMapping")
mp.inputs["Rotation"].default_value[2] = SIGN * 2 * math.pi * (u0 - S["u"])
wn.links.new(tc.outputs["Generated"], mp.inputs["Vector"]); wn.links.new(mp.outputs["Vector"], env.inputs["Vector"])
bg = wn.nodes["Background"]; bg.inputs["Strength"].default_value = S["k"]
wn.links.new(env.outputs["Color"], bg.inputs["Color"])

# --- camera
d, dist, tz, lens = S["cam"]
cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam
cam.data.lens = lens
tgt = Vector((0, 0, tz)); cam.location = tgt + cam_d * dist * 0.82
cam.rotation_euler = (tgt - cam.location).to_track_quat("-Z", "Y").to_euler()
cam.data.dof.use_dof = True; cam.data.dof.focus_distance = dist * 0.82; cam.data.dof.aperture_fstop = 3.2

sc.render.engine = "CYCLES"
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"; prefs.get_devices()
    for dev in prefs.devices: dev.use = True
    sc.cycles.device = "GPU"
except Exception as e:
    print("GPU off", e)
sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.view_settings.view_transform = "AgX"; sc.view_settings.exposure = float(argv[5]) if len(argv) > 5 else 0.0
sc.render.resolution_x, sc.render.resolution_y = [int(v) for v in os.environ.get("RES", "1152x864").split("x")]
sc.render.film_transparent = False
sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_mode = "RGB"
sc.render.filepath = f"{OUT}/room_{SCENE}.png"
bpy.ops.render.render(write_still=True)
print("RENDERED", sc.render.filepath)
