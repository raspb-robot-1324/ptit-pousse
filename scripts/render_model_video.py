"""
Render a 5s product turntable of PP_draft_B2.stl with Blender.

Run:
  Blender -b --python scripts/render_model_video.py
"""
from __future__ import annotations

import math
import os
import sys

import bpy
from mathutils import Euler, Vector

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
STL = os.path.join(ROOT, "public", "video", "PP_draft_B2.stl")
OUT_MP4 = os.path.join(ROOT, "public", "video", "ptit-pousse-model-5s.mp4")
OUT_STILL = os.path.join(ROOT, "public", "video", "ptit-pousse-model-still.png")

FPS = 24
DURATION = 5
RES_X, RES_Y = 1920, 1080


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def import_model() -> bpy.types.Object:
    bpy.ops.wm.stl_import(filepath=STL)
    obj = bpy.context.selected_objects[0]
    obj.name = "PtitPousse"

    # Smooth the print look without destroying edges.
    bpy.ops.object.shade_smooth()
    mod = obj.modifiers.new("Weld", "WELD")
    mod.merge_threshold = 1e-5
    bpy.ops.object.modifier_apply(modifier=mod.name)

    # Sit on the ground, centered in XY.
    bpy.ops.object.origin_set(type="ORIGIN_GEOMETRY", center="BOUNDS")
    bbox = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
    z_min = min(v.z for v in bbox)
    cx = sum(v.x for v in bbox) / 8
    cy = sum(v.y for v in bbox) / 8
    obj.location = (-cx, -cy, -z_min)

    # Gentle upright tilt correction if CAD export was flat — keep as-is;
    # a slight yaw start angle reads better on camera.
    obj.rotation_euler = Euler((0.0, 0.0, math.radians(18.0)), "XYZ")
    bpy.context.view_layer.update()
    return obj


def cream_pla() -> bpy.types.Material:
    mat = bpy.data.materials.new("CreamPLA")
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()

    out = nodes.new("ShaderNodeOutputMaterial")
    out.location = (400, 0)
    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (0, 0)
    # Warm cream PLA — matches brand plates.
    bsdf.inputs["Base Color"].default_value = (0.92, 0.90, 0.86, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.48
    bsdf.inputs["Specular IOR Level"].default_value = 0.42
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = 0.08
        bsdf.inputs["Coat Roughness"].default_value = 0.35
    links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def ground_mat() -> bpy.types.Material:
    mat = bpy.data.materials.new("StudioGround")
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    nodes.clear()
    out = nodes.new("ShaderNodeOutputMaterial")
    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0.93, 0.93, 0.92, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.92
    bsdf.inputs["Specular IOR Level"].default_value = 0.15
    links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def build_set(obj: bpy.types.Object) -> tuple[bpy.types.Object, bpy.types.Object]:
    obj.data.materials.clear()
    obj.data.materials.append(cream_pla())

    bpy.ops.mesh.primitive_plane_add(size=4.0, location=(0, 0, 0))
    ground = bpy.context.active_object
    ground.name = "Ground"
    ground.data.materials.append(ground_mat())

    # Soft cyclorama back wall.
    bpy.ops.mesh.primitive_plane_add(size=4.0, location=(0, 1.6, 1.2))
    back = bpy.context.active_object
    back.name = "Backdrop"
    back.rotation_euler = Euler((math.radians(90), 0, 0), "XYZ")
    back.data.materials.append(ground_mat())

    # Empty at object center for orbit / turntable.
    bpy.ops.object.empty_add(type="PLAIN_AXES", location=obj.location)
    pivot = bpy.context.active_object
    pivot.name = "Turntable"
    # Lift pivot to visual center of the pot.
    bbox = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
    zc = (min(v.z for v in bbox) + max(v.z for v in bbox)) * 0.5
    pivot.location = (0.0, 0.0, zc)

    obj.parent = pivot
    obj.matrix_parent_inverse = pivot.matrix_world.inverted()
    return pivot, ground


def build_lights() -> None:
    # Key — soft upper-left.
    bpy.ops.object.light_add(type="AREA", location=(0.55, -0.75, 1.05))
    key = bpy.context.active_object
    key.name = "Key"
    key.data.energy = 85
    key.data.size = 0.85
    key.data.color = (1.0, 0.98, 0.94)
    key.rotation_euler = Euler((math.radians(55), math.radians(5), math.radians(35)), "XYZ")

    # Fill — cooler, dimmer opposite.
    bpy.ops.object.light_add(type="AREA", location=(-0.7, -0.35, 0.55))
    fill = bpy.context.active_object
    fill.name = "Fill"
    fill.data.energy = 28
    fill.data.size = 1.1
    fill.data.color = (0.92, 0.95, 1.0)
    fill.rotation_euler = Euler((math.radians(70), 0, math.radians(-50)), "XYZ")

    # Rim — separates pot from backdrop.
    bpy.ops.object.light_add(type="AREA", location=(-0.2, 0.9, 0.75))
    rim = bpy.context.active_object
    rim.name = "Rim"
    rim.data.energy = 40
    rim.data.size = 0.55
    rim.data.color = (1.0, 0.97, 0.92)
    rim.rotation_euler = Euler((math.radians(-25), math.radians(15), math.radians(180)), "XYZ")

    # Soft bounce from below-front.
    bpy.ops.object.light_add(type="AREA", location=(0.0, -0.6, 0.05))
    bounce = bpy.context.active_object
    bounce.name = "Bounce"
    bounce.data.energy = 12
    bounce.data.size = 1.4
    bounce.data.color = (1.0, 0.99, 0.97)
    bounce.rotation_euler = Euler((math.radians(-90), 0, 0), "XYZ")

    world = bpy.data.worlds.new("StudioWorld")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (0.88, 0.88, 0.87, 1.0)
    bg.inputs["Strength"].default_value = 0.35


def build_camera(pivot: bpy.types.Object) -> bpy.types.Object:
    bpy.ops.object.camera_add()
    cam = bpy.context.active_object
    cam.name = "HeroCam"
    cam.data.lens = 70
    cam.data.dof.use_dof = True
    cam.data.dof.aperture_fstop = 5.6
    cam.data.clip_start = 0.01
    cam.data.clip_end = 20

    # Track the pot center.
    track = cam.constraints.new(type="TRACK_TO")
    track.target = pivot
    track.track_axis = "TRACK_NEGATIVE_Z"
    track.up_axis = "UP_Y"

    bpy.context.scene.camera = cam
    return cam


def animate(pivot: bpy.types.Object, cam: bpy.types.Object) -> None:
    scene = bpy.context.scene
    scene.frame_start = 1
    scene.frame_end = FPS * DURATION
    scene.render.fps = FPS

    # Ease helpers (smoothstep-ish via bezier handles).
    def key(obj, data_path, frame, value, handle="AUTO_CLAMPED"):
        obj.keyframe_insert(data_path=data_path, frame=frame)
        action = obj.animation_data.action
        for fc in action.fcurves:
            if fc.data_path != data_path:
                continue
            for kp in fc.keyframe_points:
                if int(kp.co.x) == frame:
                    kp.interpolation = "BEZIER"
                    kp.handle_left_type = handle
                    kp.handle_right_type = handle

    # --- Turntable: full elegant 360° with ease-in/out ---
    pivot.rotation_euler = (0, 0, 0)
    key(pivot, "rotation_euler", 1, None)
    # Set explicit Z values
    pivot.rotation_euler.z = 0
    pivot.keyframe_insert("rotation_euler", frame=1)
    pivot.rotation_euler.z = math.radians(360)
    pivot.keyframe_insert("rotation_euler", frame=scene.frame_end)

    for fc in pivot.animation_data.action.fcurves:
        if fc.data_path == "rotation_euler" and fc.array_index == 2:
            for kp in fc.keyframe_points:
                kp.interpolation = "BEZIER"
                kp.handle_left_type = "AUTO_CLAMPED"
                kp.handle_right_type = "AUTO_CLAMPED"

    # --- Camera path: tighter hero framing, gentle arc + push-in ---
    cam.location = (0.18, -0.28, 0.16)
    cam.keyframe_insert("location", frame=1)
    cam.data.lens = 85
    cam.data.keyframe_insert("lens", frame=1)
    cam.data.dof.focus_distance = 0.32
    cam.data.dof.keyframe_insert("focus_distance", frame=1)

    cam.location = (0.20, -0.24, 0.18)
    cam.keyframe_insert("location", frame=scene.frame_end // 2)
    cam.data.lens = 90
    cam.data.keyframe_insert("lens", frame=scene.frame_end // 2)
    cam.data.dof.focus_distance = 0.28
    cam.data.dof.keyframe_insert("focus_distance", frame=scene.frame_end // 2)

    cam.location = (0.14, -0.20, 0.19)
    cam.keyframe_insert("location", frame=scene.frame_end)
    cam.data.lens = 95
    cam.data.keyframe_insert("lens", frame=scene.frame_end)
    cam.data.dof.focus_distance = 0.24
    cam.data.dof.keyframe_insert("focus_distance", frame=scene.frame_end)

    for obj in (cam,):
        if not obj.animation_data or not obj.animation_data.action:
            continue
        for fc in obj.animation_data.action.fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = "BEZIER"
                kp.handle_left_type = "AUTO_CLAMPED"
                kp.handle_right_type = "AUTO_CLAMPED"


def configure_render() -> None:
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE_NEXT"
    scene.render.resolution_x = RES_X
    scene.render.resolution_y = RES_Y
    scene.render.resolution_percentage = 100
    scene.render.fps = FPS
    scene.render.image_settings.file_format = "FFMPEG"
    scene.render.ffmpeg.format = "MPEG4"
    scene.render.ffmpeg.codec = "H264"
    scene.render.ffmpeg.constant_rate_factor = "HIGH"
    scene.render.ffmpeg.ffmpeg_preset = "GOOD"
    scene.render.ffmpeg.audio_codec = "NONE"
    scene.render.filepath = OUT_MP4

    # EEVEE quality — fast enough for a 5s turntable without killing the machine.
    eevee = scene.eevee
    eevee.taa_render_samples = 16
    if hasattr(eevee, "use_shadows"):
        eevee.use_shadows = True
    if hasattr(eevee, "use_raytracing"):
        eevee.use_raytracing = False
    if hasattr(eevee, "use_volumetric_shadows"):
        eevee.use_volumetric_shadows = False

    # Soft color management — filmic-ish look without crushing creams.
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = 0.15


def render_still_preview(cam: bpy.types.Object) -> None:
    """Quick still at a flattering mid-angle for QA."""
    scene = bpy.context.scene
    prev = scene.render.filepath
    prev_fmt = scene.render.image_settings.file_format
    scene.frame_set(scene.frame_end // 3)
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = OUT_STILL
    bpy.ops.render.render(write_still=True)
    scene.render.filepath = prev
    scene.render.image_settings.file_format = prev_fmt


def main() -> None:
    if not os.path.isfile(STL):
        print(f"Missing STL: {STL}", file=sys.stderr)
        sys.exit(1)

    clear_scene()
    obj = import_model()
    pivot, _ground = build_set(obj)
    build_lights()
    cam = build_camera(pivot)
    animate(pivot, cam)
    configure_render()

    os.makedirs(os.path.dirname(OUT_MP4), exist_ok=True)
    print("Rendering still preview…")
    render_still_preview(cam)
    print(f"Wrote still: {OUT_STILL}")

    print(f"Rendering {FPS * DURATION} frames → {OUT_MP4}")
    bpy.ops.render.render(animation=True)
    print("Done.")


if __name__ == "__main__":
    main()
