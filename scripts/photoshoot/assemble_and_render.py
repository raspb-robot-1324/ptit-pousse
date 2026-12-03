"""
Assemble PP_draft_B3.stl the same way as components/three/PrototypeB3.tsx,
but keep Blender's native Z-up so cameras/lights behave.

three.js does rotateX(-π/2): (x,y,z) → (x, z, -y), then splits at Y=-0.108.
Here we split on Z=-0.108 in the original STL frame (Z-up), mate with 0.01m overlap,
cream matte PLA, studio lighting. Optional plant/soil proxies.
"""
from __future__ import annotations

import argparse
import math
import os
import sys

import bpy
import bmesh
from mathutils import Vector

SPLIT_Z = -0.108  # == three.js SPLIT_Y after Z-up→Y-up bake
SCREW = 0.01
CREAM = (0.91, 0.88, 0.82, 1.0)
STL_DEFAULT = "/workspace/public/models/PP_draft_B3.stl"
OUT_DEFAULT = "/tmp/photoshoot"


def look_at(obj: bpy.types.Object, target) -> None:
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def world_bbox(o: bpy.types.Object):
    bpy.context.view_layer.update()
    coords = [o.matrix_world @ Vector(c) for c in o.bound_box]
    xs = [c.x for c in coords]
    ys = [c.y for c in coords]
    zs = [c.z for c in coords]
    return Vector((min(xs), min(ys), min(zs))), Vector((max(xs), max(ys), max(zs)))


def mesh_from_faces(faces, name: str) -> bpy.types.Object:
    bm2 = bmesh.new()
    vmap = {}
    for f in faces:
        verts = []
        for v in f.verts:
            if v.index not in vmap:
                vmap[v.index] = bm2.verts.new(v.co.copy())
            verts.append(vmap[v.index])
        try:
            bm2.faces.new(verts)
        except ValueError:
            pass
    bm2.normal_update()
    m = bpy.data.meshes.new(name)
    bm2.to_mesh(m)
    bm2.free()
    o = bpy.data.objects.new(name, m)
    bpy.context.collection.objects.link(o)
    return o


def make_pla(name: str, color=CREAM, roughness=0.82) -> bpy.types.Material:
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nodes = nt.nodes
    links = nt.links
    nodes.clear()
    out = nodes.new("ShaderNodeOutputMaterial")
    bsdf = nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = 0.02
    # Subtle FDM layer lines via wave texture as bump
    tex = nodes.new("ShaderNodeTexWave")
    tex.wave_type = "BANDS"
    tex.bands_direction = "Z"
    tex.inputs["Scale"].default_value = 120.0
    tex.inputs["Distortion"].default_value = 1.5
    tex.inputs["Detail"].default_value = 3.0
    bump = nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.08
    bump.inputs["Distance"].default_value = 0.002
    links.new(tex.outputs["Fac"], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def add_soil_and_plant(upper: bpy.types.Object):
    """Simple but photogenic soil disc + leafy plant proxy in the pot mouth."""
    umin, umax = world_bbox(upper)
    cx = (umin.x + umax.x) / 2
    cy = (umin.y + umax.y) / 2
    # Mouth near top; inset slightly
    mouth_z = umax.z - 0.008
    radius = min(umax.x - umin.x, umax.y - umin.y) * 0.32

    # Soil
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=64,
        radius=radius,
        depth=0.018,
        location=(cx, cy, mouth_z - 0.006),
    )
    soil = bpy.context.active_object
    soil.name = "soil"
    sm = bpy.data.materials.new("Soil")
    sm.use_nodes = True
    n = sm.node_tree.nodes["Principled BSDF"]
    n.inputs["Base Color"].default_value = (0.08, 0.05, 0.03, 1)
    n.inputs["Roughness"].default_value = 0.95
    soil.data.materials.append(sm)

    # Stem
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=12,
        radius=0.0022,
        depth=0.055,
        location=(cx + 0.004, cy - 0.002, mouth_z + 0.02),
    )
    stem = bpy.context.active_object
    stem.name = "stem"
    leaf_mat = bpy.data.materials.new("Leaf")
    leaf_mat.use_nodes = True
    ln = leaf_mat.node_tree.nodes["Principled BSDF"]
    ln.inputs["Base Color"].default_value = (0.18, 0.42, 0.16, 1)
    ln.inputs["Roughness"].default_value = 0.55
    stem.data.materials.append(leaf_mat)

    # Heart-ish leaves as scaled icospheres flattened
    for i, (dx, dy, dz, sx, sy, rot) in enumerate(
        [
            (0.018, 0.01, 0.055, 0.028, 0.022, 0.4),
            (-0.012, -0.016, 0.048, 0.024, 0.02, -0.55),
            (0.006, -0.02, 0.068, 0.02, 0.016, 0.2),
        ]
    ):
        bpy.ops.mesh.primitive_ico_sphere_add(
            subdivisions=3,
            radius=1.0,
            location=(cx + dx, cy + dy, mouth_z + dz),
        )
        leaf = bpy.context.active_object
        leaf.name = f"leaf_{i}"
        leaf.scale = (sx, sy, 0.004)
        leaf.rotation_euler = (0.9, rot, 0.3 * i)
        leaf.data.materials.append(leaf_mat)

    return soil


def build_scene(stl: str, with_plant: bool):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    bpy.ops.wm.stl_import(filepath=stl)
    obj = bpy.context.selected_objects[0]
    obj.name = "B3_raw"
    obj.data = obj.data.copy()

    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.faces.ensure_lookup_table()
    base_faces, upper_faces = [], []
    for f in bm.faces:
        cz = sum((v.co.z for v in f.verts)) / 3
        (base_faces if cz < SPLIT_Z else upper_faces).append(f)

    base = mesh_from_faces(base_faces, "base")
    upper = mesh_from_faces(upper_faces, "upper")
    bpy.data.objects.remove(obj, do_unlink=True)
    bm.free()

    # Mate XY centers; lift base so it overlaps upper by SCREW along Z
    umin, umax = world_bbox(upper)
    bmin, bmax = world_bbox(base)
    uc = (umin + umax) / 2
    bc = (bmin + bmax) / 2
    base.location.x += uc.x - bc.x
    base.location.y += uc.y - bc.y
    bpy.context.view_layer.update()
    umin, umax = world_bbox(upper)
    bmin, bmax = world_bbox(base)
    base.location.z += (umin.z - bmax.z) + SCREW
    bpy.context.view_layer.update()

    # Ground to Z=0, center XY
    umin, umax = world_bbox(upper)
    bmin, bmax = world_bbox(base)
    zmin = min(umin.z, bmin.z)
    cx = (min(umin.x, bmin.x) + max(umax.x, bmax.x)) / 2
    cy = (min(umin.y, bmin.y) + max(umax.y, bmax.y)) / 2
    for o in (base, upper):
        o.location.x -= cx
        o.location.y -= cy
        o.location.z -= zmin
    bpy.context.view_layer.update()
    umin, umax = world_bbox(upper)
    bmin, bmax = world_bbox(base)
    print("UPPER", tuple(umin), tuple(umax))
    print("BASE", tuple(bmin), tuple(bmax))
    height = max(umax.z, bmax.z) - min(umin.z, bmin.z)
    print("HEIGHT", height)

    pla = make_pla("PLA_cream")
    pla_base = make_pla("PLA_base", color=(0.90, 0.87, 0.81, 1), roughness=0.88)
    for o, m in ((upper, pla), (base, pla_base)):
        o.data.materials.clear()
        o.data.materials.append(m)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.shade_smooth()
        # Auto smooth
        mod = o.modifiers.new("EdgeSplit", "EDGE_SPLIT")
        mod.split_angle = math.radians(30)

    # Ground plane
    bpy.ops.mesh.primitive_plane_add(size=3.0, location=(0, 0, 0))
    ground = bpy.context.active_object
    ground.name = "ground"
    gmat = bpy.data.materials.new("IvoryGround")
    gmat.use_nodes = True
    g = gmat.node_tree.nodes["Principled BSDF"]
    g.inputs["Base Color"].default_value = (0.93, 0.90, 0.84, 1)
    g.inputs["Roughness"].default_value = 0.92
    ground.data.materials.append(gmat)

    if with_plant:
        add_soil_and_plant(upper)

    # World / soft studio
    world = bpy.data.worlds.new("Studio")
    scene.world = world
    world.use_nodes = True
    wn = world.node_tree.nodes
    wl = world.node_tree.links
    wn.clear()
    out = wn.new("ShaderNodeOutputWorld")
    bg = wn.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = (0.88, 0.85, 0.78, 1)
    bg.inputs["Strength"].default_value = 0.55
    wl.new(bg.outputs["Background"], out.inputs["Surface"])

    # Area lights — soft daylight key + fill
    def area(name, loc, energy, size, color=(1, 0.97, 0.92)):
        data = bpy.data.lights.new(name=name, type="AREA")
        data.energy = energy
        data.size = size
        data.color = color
        ob = bpy.data.objects.new(name, data)
        ob.location = loc
        look_at(ob, (0, 0, height * 0.4))
        bpy.context.collection.objects.link(ob)
        return ob

    area("key", (0.55, -0.65, 0.85), 90, 1.4)
    area("fill", (-0.7, -0.2, 0.55), 35, 1.6, (0.85, 0.9, 1.0))
    area("rim", (0.1, 0.9, 0.7), 25, 1.0, (1, 0.95, 0.88))

    # Camera
    cam_data = bpy.data.cameras.new("Cam")
    cam_data.lens = 70
    cam = bpy.data.objects.new("Cam", cam_data)
    bpy.context.collection.objects.link(cam)
    scene.camera = cam

    return scene, cam, height, umin, umax, bmin, bmax


def configure_render(scene, engine: str, samples: int, w: int, h: int):
    scene.render.resolution_x = w
    scene.render.resolution_y = h
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.film_transparent = False
    if engine == "CYCLES":
        scene.render.engine = "CYCLES"
        scene.cycles.samples = samples
        scene.cycles.use_denoising = True
        scene.cycles.device = "CPU"
        try:
            scene.cycles.denoiser = "OPENIMAGEDENOISE"
        except Exception:
            pass
    else:
        scene.render.engine = "BLENDER_EEVEE"
        scene.eevee.taa_render_samples = max(64, samples)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--stl", default=STL_DEFAULT)
    ap.add_argument("--out", default=OUT_DEFAULT)
    ap.add_argument("--engine", default="CYCLES", choices=("CYCLES", "EEVEE"))
    ap.add_argument("--samples", type=int, default=64)
    ap.add_argument("--plant", action="store_true")
    ap.add_argument("--shots", default="shape,hero,three_quarter,detail")
    # Blender may pass unknown args after `--`
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = []
    args = ap.parse_args(argv)

    os.makedirs(args.out, exist_ok=True)
    scene, cam, height, umin, umax, bmin, bmax = build_scene(args.stl, args.plant)
    configure_render(scene, args.engine, args.samples, 1600, 1200)

    target = (0, 0, height * 0.42)
    shots = {
        "shape": ((0.32, -0.38, height * 0.55), 70),
        "hero": ((0.28, -0.36, height * 0.52), 70),
        "three_quarter": ((0.38, -0.22, height * 0.48), 65),
        "detail": ((0.12, -0.18, height * 0.95), 85),
    }
    wanted = [s.strip() for s in args.shots.split(",") if s.strip()]
    for name in wanted:
        loc, lens = shots[name]
        cam.location = loc
        cam.data.lens = lens
        look_at(cam, target if name != "detail" else (0, 0, height * 0.85))
        if name == "detail":
            # tighter crop framing via longer lens / closer
            cam.location = (0.14, -0.16, height * 0.92)
            look_at(cam, (0.0, 0.0, height * 0.88))
        path = os.path.join(args.out, f"blender_{name}.png")
        scene.render.filepath = path
        print("Rendering", name, "->", path)
        bpy.ops.render.render(write_still=True)
    print("ALL_DONE")


if __name__ == "__main__":
    main()
