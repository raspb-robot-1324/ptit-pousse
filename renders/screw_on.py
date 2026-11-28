import bpy
import math
import os
from mathutils import Vector

STL_PATH = "/Users/othmane-xcode/Downloads/PP_draft_B2 (1).stl"
OUT_DIR = "/Users/othmane-xcode/Documents/P'tit Pousse/website/renders"
OUT_MP4 = os.path.join(OUT_DIR, "PP_draft_B2_screw_on.mp4")

# --- clean scene ---
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
for collection in (bpy.data.meshes, bpy.data.materials, bpy.data.cameras, bpy.data.lights, bpy.data.actions):
    for block in list(collection):
        collection.remove(block)

# --- import & separate loose parts ---
bpy.ops.wm.stl_import(filepath=STL_PATH)
root = bpy.context.selected_objects[0]
bpy.ops.object.origin_set(type="ORIGIN_GEOMETRY", center="BOUNDS")
bpy.ops.mesh.separate(type="LOOSE")

parts = [o for o in bpy.context.scene.objects if o.type == "MESH"]
parts_sorted = sorted(parts, key=lambda p: len(p.data.vertices), reverse=True)
body, bottom = parts_sorted[0], parts_sorted[1]
body.name = "Body"
bottom.name = "Bottom"

for p in (body, bottom):
    bpy.ops.object.select_all(action="DESELECT")
    p.select_set(True)
    bpy.context.view_layer.objects.active = p
    bpy.ops.object.origin_set(type="ORIGIN_GEOMETRY", center="BOUNDS")
    p.rotation_euler = (0, 0, 0)
    p.scale = (1, 1, 1)

# Normalize scale so largest dim ~ 2 units (same feel as prior render)
max_dim = max(max(body.dimensions), max(bottom.dimensions)) or 1.0
scale = 2.0 / max_dim
for p in (body, bottom):
    p.scale = (scale, scale, scale)
    bpy.ops.object.select_all(action="DESELECT")
    p.select_set(True)
    bpy.context.view_layer.objects.active = p
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bpy.ops.object.origin_set(type="ORIGIN_GEOMETRY", center="BOUNDS")

# Place body at origin
body.location = (0, 0, 0)

body_h = body.dimensions.z
bottom_h = bottom.dimensions.z
# Thread engagement: bottom screws partly into body (~half of bottom thickness)
seat_z = -(body_h / 2.0) - (bottom_h * 0.25)
start_z = seat_z - bottom_h * 2.2  # start clearly below

bottom.location = (0, 0, start_z)
bottom.rotation_mode = "XYZ"
bottom.rotation_euler = (0, 0, 0)

# --- materials ---
def make_mat(name, color, roughness=0.4):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    if "Metallic" in bsdf.inputs:
        bsdf.inputs["Metallic"].default_value = 0.05
    return mat

mat_body = make_mat("BodyGrey", (0.58, 0.58, 0.58), 0.42)
mat_bottom = make_mat("BottomGrey", (0.42, 0.42, 0.42), 0.38)  # slightly darker to read as separate part

def assign(obj, mat):
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)

assign(body, mat_body)
assign(bottom, mat_bottom)

# --- camera ---
cam_data = bpy.data.cameras.new("Camera")
cam = bpy.data.objects.new("Camera", cam_data)
bpy.context.scene.collection.objects.link(cam)
bpy.context.scene.camera = cam

# Low three-quarter view so the rising/spinning bottom stays readable
radius = 3.4
cam.location = (radius * 0.95, -radius * 1.15, radius * 0.08)
direction = Vector((0, 0, -0.35)) - cam.location
cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
cam_data.lens = 45

# --- lights ---
def add_light(name, type_, loc, energy, size=2.0):
    data = bpy.data.lights.new(name=name, type=type_)
    data.energy = energy
    if type_ == "AREA":
        data.size = size
    obj = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(obj)
    obj.location = loc
    return obj

add_light("Key", "AREA", (3.2, -2.2, 3.5), 280, 3.0)
add_light("Fill", "AREA", (-3.0, -1.2, 1.8), 90, 4.0)
add_light("Rim", "AREA", (0.5, 3.2, 2.5), 140, 2.5)
# Soft under-light so the bottom stays readable while rising
add_light("Under", "AREA", (0, -1.5, -2.5), 60, 3.0)

# --- grey world ---
world = bpy.data.worlds.new("GreyWorld")
bpy.context.scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
bg.inputs["Color"].default_value = (0.5, 0.5, 0.5, 1.0)
bg.inputs["Strength"].default_value = 1.0

# --- animation (5s @ 24fps) ---
scene = bpy.context.scene
fps = 24
duration = 5
total = fps * duration  # 120
scene.render.fps = fps
scene.frame_start = 1
scene.frame_end = total

# Timing:
# 1–8    : hold start pose
# 8–100  : screw up (3.5 turns while rising)
# 100–120: settle / tiny bounce settle
turns = 3.5
f_hold = 8
f_seat = 100

bottom.location = (0, 0, start_z)
bottom.rotation_euler = (0, 0, 0)
bottom.keyframe_insert("location", frame=1)
bottom.keyframe_insert("rotation_euler", frame=1)
bottom.keyframe_insert("location", frame=f_hold)
bottom.keyframe_insert("rotation_euler", frame=f_hold)

bottom.location = (0, 0, seat_z)
bottom.rotation_euler = (0, 0, math.radians(360 * turns))
bottom.keyframe_insert("location", frame=f_seat)
bottom.keyframe_insert("rotation_euler", frame=f_seat)

# final hold
bottom.keyframe_insert("location", frame=total)
bottom.keyframe_insert("rotation_euler", frame=total)

# Interpolation: ease into seat on Z, linear on rotation (constant screw feel)
action = bottom.animation_data.action
for fcurve in action.fcurves:
    is_rot = "rotation_euler" in fcurve.data_path
    for i, kp in enumerate(fcurve.keyframe_points):
        if is_rot:
            kp.interpolation = "LINEAR"
        else:
            # location: ease-out into seat
            if kp.co.x <= f_hold:
                kp.interpolation = "CONSTANT"
            elif kp.co.x <= f_seat:
                kp.interpolation = "BEZIER"
                kp.handle_left_type = "AUTO_CLAMPED"
                kp.handle_right_type = "AUTO_CLAMPED"
            else:
                kp.interpolation = "CONSTANT"

# Slow push-in + slight rise as the bottom seats
cam.location = (radius * 0.95, -radius * 1.15, radius * 0.08)
cam.keyframe_insert("location", frame=1)
cam.location = (radius * 0.82, -radius * 0.98, radius * 0.18)
cam.keyframe_insert("location", frame=total)
for fcurve in cam.animation_data.action.fcurves:
    for kp in fcurve.keyframe_points:
        kp.interpolation = "BEZIER"

# Keep camera aimed at the joint (body/bottom interface)
for frame, target in ((1, Vector((0, 0, -0.55))), (total, Vector((0, 0, -0.35)))):
    scene.frame_set(frame)
    direction = target - cam.location
    cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    cam.keyframe_insert("rotation_euler", frame=frame)

# --- render ---
try:
    scene.render.engine = "BLENDER_EEVEE_NEXT"
except Exception:
    scene.render.engine = "BLENDER_EEVEE"

scene.render.resolution_x = 1280
scene.render.resolution_y = 720
scene.render.resolution_percentage = 100
scene.render.filepath = OUT_MP4
scene.render.image_settings.file_format = "FFMPEG"
scene.render.ffmpeg.format = "MPEG4"
scene.render.ffmpeg.codec = "H264"
scene.render.ffmpeg.constant_rate_factor = "MEDIUM"
scene.render.ffmpeg.ffmpeg_preset = "GOOD"
scene.render.film_transparent = False

if hasattr(scene, "eevee"):
    try:
        scene.eevee.taa_render_samples = 64
    except Exception:
        pass

print(f"start_z={start_z:.4f} seat_z={seat_z:.4f} body_h={body_h:.4f} bottom_h={bottom_h:.4f}")
print(f"Rendering {total} frames -> {OUT_MP4}")
bpy.ops.render.render(animation=True)
print("DONE")
