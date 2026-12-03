# B3 product photoshoot

Final assets (committed under `public/images/`):

| File | Shot |
|------|------|
| `ptit-pousse-photoshoot-hero.webp` | Hero — assembled Core pot + living plant + soil |
| `ptit-pousse-photoshoot-three-quarter.webp` | Three-quarter / side-oblique |
| `ptit-pousse-photoshoot-detail.webp` | Close crop of rim / soil / foliage |

## Method (what actually shipped)

1. **Geometry truth** — Blender 4.x assembles `public/models/PP_draft_B3.stl` the same way as `components/three/PrototypeB3.tsx`:
   - Keep Blender Z-up; split at `Z = -0.108` (equivalent to three.js `SPLIT_Y` after Z-up→Y-up).
   - Mate base under upper with ~`0.01` m screw overlap.
   - Cream matte PLA preview (`#f3efe6` / RGB ~0.91, 0.88, 0.82).
   - Script: `assemble_and_render.py` (shape refs also under `refs/`).

2. **Final stills** — Cursor `GenerateImage` with:
   - Blender assembled shape renders as **hard geometry references** (octagonal body, vertical docking channels, screw reservoir).
   - Existing lifestyle refs (`ptit-pousse-modular-planter-*.webp`) for **lighting / botanical / editorial** style only.
   - Iterated until hero + three-quarter + detail passed acceptance (real plant + dark soil, cream FDM read, no magenta, full product framing).

3. **Encode** — `export_webp.py` writes quality ~96 WebP into `public/images/`.

## Reproduce shape refs (optional)

```bash
# Debian/Ubuntu Blender 4.x
sudo apt-get install -y blender

blender -b -P scripts/photoshoot/assemble_and_render.py -- \
  --engine EEVEE --samples 64 --shots shape,hero,three_quarter \
  --out /tmp/photoshoot
```

For a heavier path (not required for the committed finals): add `--plant`, point Cycles at a studio HDRI, and append a free Poly Haven plant (leaves+dirt only; strip their pot; **pack textures** into the `.blend` before append to avoid magenta placeholders).

## Do not repeat

Local Cycles failures previously showed hollow underside framing and magenta missing-texture plant maps. Always frame the **closed assembled pot + plant** and pack/append textures carefully if using Blender foliage.
