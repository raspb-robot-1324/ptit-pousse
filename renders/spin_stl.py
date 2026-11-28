import bpy
import math
import os
from mathutils import Vector

STL_PATH = "/Users/othmane-xcode/Downloads/PP_draft_B2 (1).stl"
OUT_DIR = "/Users/othmane-xcode/Documents/P'tit Pousse/website/renders"
OUT_MP4 = os.path.join(OUT_DIR, "PP_draft_B2_spin.mp4")

# Clean scene
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
for block in bpy.data.meshes:
    bpy.data.meshes.remove(block)
for block in bpy.data.materials:
    bpy.data.materials.remove(block)
for block in bpy.data.cameras:
    bpy.data.cameras.remove(block)
for block in bpy.data.lights:
    bpy.data.lights.remove(block)

# Import STL
bpy.ops.wm.stl_import(filepath=STL_PATH)
obj = bpy.context.selected_objects[0]
obj.name = "PP_draft_B2"

# Center and scale to fit
bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')
obj.location = (0, 0, 0)

# Compute bounding box size
bbox = [obj.matrix_world @ Vector(corner) for corner in obj.bound_box]
min_c = Vector((min(v.x for v in bbox), min(v.y for v in bbox), min(v.z for v in bbox)))
max_c = Vector((max(v.x for v in bbox), max(v.y for v in bbox), max(v.z for v in bbox)))
size = max_c - min_c
max_dim = max(size.x, size.y, size.z) or 1.0
# Scale so largest dim ~ 2 units
scale = 2.0 / max_dim
obj.scale = (scale, scale, scale)
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='BOUNDS')
obj.location = (0, 0, 0)

# Material - simple grey plastic
mat = bpy.data.materials.new(name="GreyPlastic")
mat.use_nodes = True
nodes = mat.node_tree.nodes
bsdf = nodes.get("Principled BSDF")
if bsdf:
    bsdf.inputs["Base Color"].default_value = (0.55, 0.55, 0.55, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.45
    if "Metallic" in bsdf.inputs:
        bsdf.inputs["Metallic"].default_value = 0.05
if obj.data.materials:
    obj.data.materials[0] = mat
else:
    obj.data.materials.append(mat)

# Camera
cam_data = bpy.data.cameras.new("Camera")
cam = bpy.data.objects.new("Camera", cam_data)
bpy.context.scene.collection.objects.link(cam)
bpy.context.scene.camera = cam

# Position camera based on object size after scale
dims = obj.dimensions
radius = max(dims) * 1.8
cam.location = (radius * 0.9, -radius * 1.1, radius * 0.55)
# Point at origin
direction = Vector((0, 0, 0)) - cam.location
rot_quat = direction.to_track_quat('-Z', 'Y')
cam.rotation_euler = rot_quat.to_euler()
cam_data.lens = 50

# Lights
def add_light(name, type_, loc, energy, size=2.0):
    light_data = bpy.data.lights.new(name=name, type=type_)
    light_data.energy = energy
    if type_ == 'AREA':
        light_data.size = size
    light = bpy.data.objects.new(name, light_data)
    bpy.context.scene.collection.objects.link(light)
    light.location = loc
    return light

add_light("Key", 'AREA', (3, -2, 4), 250, 3.0)
add_light("Fill", 'AREA', (-3, -1, 2), 80, 4.0)
add_light("Rim", 'AREA', (0, 3, 3), 120, 2.5)

# World - default grey background
world = bpy.data.worlds.new("GreyWorld")
bpy.context.scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
if bg:
    bg.inputs["Color"].default_value = (0.5, 0.5, 0.5, 1.0)  # mid grey
    bg.inputs["Strength"].default_value = 1.0

# Animation: 5 seconds spin (360 deg)
scene = bpy.context.scene
fps = 24
duration_sec = 5
total_frames = fps * duration_sec
scene.render.fps = fps
scene.frame_start = 1
scene.frame_end = total_frames

obj.rotation_mode = 'XYZ'
obj.rotation_euler = (0, 0, 0)
obj.keyframe_insert(data_path="rotation_euler", frame=1)
obj.rotation_euler = (0, 0, math.radians(360))
obj.keyframe_insert(data_path="rotation_euler", frame=total_frames)

# Linear interpolation for constant spin
for fcurve in obj.animation_data.action.fcurves:
    for kp in fcurve.keyframe_points:
        kp.interpolation = 'LINEAR'

# Render settings
scene.render.engine = 'BLENDER_EEVEE_NEXT' if hasattr(bpy.types, 'EEVEE') or True else 'CYCLES'
# Prefer EEVEE for speed
try:
    scene.render.engine = 'BLENDER_EEVEE_NEXT'
except Exception:
    scene.render.engine = 'BLENDER_EEVEE'

scene.render.resolution_x = 1280
scene.render.resolution_y = 720
scene.render.resolution_percentage = 100
scene.render.filepath = OUT_MP4
scene.render.image_settings.file_format = 'FFMPEG'
scene.render.ffmpeg.format = 'MPEG4'
scene.render.ffmpeg.codec = 'H264'
scene.render.ffmpeg.constant_rate_factor = 'MEDIUM'
scene.render.ffmpeg.ffmpeg_preset = 'GOOD'
scene.render.film_transparent = False

# Soft shadows / nicer look if available
if hasattr(scene, 'eevee'):
    try:
        scene.eevee.taa_render_samples = 64
    except Exception:
        pass

print(f"Rendering {total_frames} frames to {OUT_MP4}...")
bpy.ops.render.render(animation=True)
print("DONE")
