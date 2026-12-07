import json, os, sys, urllib.request
OUT = sys.argv[1]
H = {"User-Agent": "blender-render-script"}
def get(url, path):
    if os.path.exists(path): return
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with urllib.request.urlopen(urllib.request.Request(url, headers=H)) as r, open(path, "wb") as f: f.write(r.read())
def files(a):
    with urllib.request.urlopen(urllib.request.Request(f"https://api.polyhaven.com/files/{a}", headers=H)) as r: return json.load(r)
for a in ["lebombo", "kiara_interior", "cayley_interior", "lythwood_room", "hotel_room", "reading_room"]:
    f = files(a)["hdri"]["4k"]["hdr"]; get(f["url"], f"{OUT}/hdri/{a}.hdr"); print("hdri", a)
for a in ["oak_veneer_01", "marble_01", "fine_grained_wood", "american_walnut_veneer"]:
    f = files(a)
    for m in ["Diffuse", "Rough", "nor_gl"]:
        if m in f: e = f[m]["2k"]["jpg"]; get(e["url"], f"{OUT}/tex/{a}/{m}.jpg")
    print("tex", a)
for a in ["potted_plant_02", "decorative_book_set_01", "wooden_bowl_01", "ceramic_vase_02", "vintage_electric_kettle",
          "wooden_cutting_board", "desk_lamp_arm_01", "standing_picture_frame_01", "binder_notebook", "brass_candleholders"]:
    fa = files(a)
    if "gltf" not in fa: print("skip", a); continue
    g = fa["gltf"]["1k"]["gltf"]
    get(g["url"], f"{OUT}/models/{a}/{a}.gltf")
    for rel, e in g["include"].items(): get(e["url"], f"{OUT}/models/{a}/{rel}")
    print("model", a)
