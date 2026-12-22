"""Packs renders for the new site: WebP for pages, JPG / PNG for the press page, and their sizes.
Usage: Blender -b --factory-startup --python scripts/pack-v2-photos.py -- <renders dir>
"""
import bpy, os, shutil, sys
SRC = sys.argv[sys.argv.index("--") + 1]; ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); OUT = f"{ROOT}/public/photos"
os.makedirs(f"{OUT}/press", exist_ok=True); sizes = {}
bpy.context.scene.view_settings.view_transform = "Standard"
for f in sorted(os.listdir(SRC)):
    if not f.endswith(".png"): continue
    n = f[:-4]; im = bpy.data.images.load(f"{SRC}/{f}"); sizes[n] = list(im.size)
    im.file_format = "WEBP"; im.save(filepath=f"{OUT}/{n}.webp", quality=86, save_copy=True)
    if n.endswith("-shadow"): continue
    if n.startswith("cut-"): shutil.copy(f"{SRC}/{f}", f"{OUT}/press/ptit-pousse-{n[4:]}.png")
    else: im.file_format = "JPEG"; im.save(filepath=f"{OUT}/press/ptit-pousse-{n}.jpg", quality=92, save_copy=True)
with open(f"{ROOT}/lib/content/v2-photos.ts", "w") as o:
    o.write("/** Written by scripts/pack-v2-photos.py: width and height of each file in public/photos. */\nexport const photos = {\n" + "".join(f"  '{k}': [{w}, {h}],\n" for k, (w, h) in sizes.items()) + "} as const;\nexport type PhotoName = keyof typeof photos;\n")
print("PACKED", len(sizes))
