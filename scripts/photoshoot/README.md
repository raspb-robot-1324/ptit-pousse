# B3 product photoshoot

Final assets (committed under `public/images/` and `public/downloads/`):

| File | Shot |
|------|------|
| `ptit-pousse-photoshoot-hero.webp` | Hero — assembled Core pot + living plant + soil |
| `ptit-pousse-photoshoot-three-quarter.webp` | Three-quarter / side-oblique |
| `ptit-pousse-photoshoot-detail.webp` | Close crop of rim / soil / foliage |
| `ptit-pousse-photoshoot-screen.webp` | Studio still with round Screen companion face on front |
| `ptit-pousse-b3-lifestyle-*.webp` | Room scenes (windowsill, desk, kitchen, shelf, bedside, living-room) |
| `downloads/ptit-pousse-b3-cutout-*.png` | Transparent PNG cutouts (hero, three-quarter, detail) |
| `downloads/ptit-pousse-b3-photoshoot.zip` | Press pack: studio + lifestyle + cutouts |

Lifestyle webps are duplicated under `public/images/` (site) and `public/downloads/` (press pack paths in `siteConfig.downloads`).

## Method (what actually shipped)

1. **Geometry truth** — Blender 4.x assembles `public/models/PP_draft_B3.stl` the same way as `components/three/PrototypeB3.tsx`:
   - Keep Blender Z-up; split at `Z = -0.108` (equivalent to three.js `SPLIT_Y` after Z-up→Y-up).
   - Mate base under upper with ~`0.01` m screw overlap.
   - Cream matte PLA preview (`#f3efe6` / RGB ~0.91, 0.88, 0.82).
   - Script: `assemble_and_render.py` (shape refs also under `refs/`).

2. **Studio stills** — Cursor `GenerateImage` with:
   - Blender assembled shape renders as **hard geometry references** (octagonal body, vertical docking channels, screw reservoir).
   - Existing lifestyle refs (`ptit-pousse-modular-planter-*.webp`) for **lighting / botanical / editorial** style only.
   - Iterated until hero + three-quarter + detail passed acceptance (real plant + dark soil, cream FDM read, no magenta, full product framing).

3. **Transparent cutouts** — PNG with alpha under `public/downloads/`:
   - **Hero / three-quarter:** rembg (`u2net`) on studio / high-contrast product stills, then connected-component cleanup (drop floating fringe blobs) and light feather. Avoid rembg `alpha_matting` on cream-on-cream studio plates — it eats holes into the pot.
   - **Detail:** regenerate a macro still on solid chroma-key green, then chroma-key + despill in Pillow/NumPy (cream pot ≈ studio BG makes rembg unreliable on the soft detail plate).
   - Upscale with LANCZOS when the source is under ~1400px on the long edge.

4. **Lifestyle scenes** — Cursor `GenerateImage` with studio B3 stills as product references and old modular lifestyle frames as **mood/lighting only** (never copy round/cylindrical modular geometry). Encoded to WebP quality ~96 into both `public/images/` and `public/downloads/`.

5. **Screen variant** — `GenerateImage` of assembled B3 + living plant with round companion face docked in the front channel → `public/images/ptit-pousse-photoshoot-screen.webp` (`plates.screen` / `plates.screenFront`).

6. **ZIP pack** — `public/downloads/ptit-pousse-b3-photoshoot.zip` contains the three studio webps, six lifestyle webps, and three cutout PNGs.

7. **Encode helpers** — `export_webp.py` writes quality ~96 WebP into `public/images/`.

## Reproduce shape refs (optional)

```bash
# Debian/Ubuntu Blender 4.x
sudo apt-get install -y blender

blender -b -P scripts/photoshoot/assemble_and_render.py -- \
  --engine EEVEE --samples 64 --shots shape,hero,three_quarter \
  --out /tmp/photoshoot
```

For a heavier path (not required for the committed finals): add `--plant`, point Cycles at a studio HDRI, and append a free Poly Haven plant (leaves+dirt only; strip their pot; **pack textures** into the `.blend` before append to avoid magenta placeholders).

## Cutout redo (local)

```bash
pip install pillow rembg onnxruntime scipy
# Hero / TQ from studio stills (no alpha_matting):
python - <<'PY'
from rembg import remove, new_session
from PIL import Image
session = new_session('u2net')
im = Image.open('public/images/ptit-pousse-photoshoot-hero.webp').convert('RGBA')
remove(im, session=session, post_process_mask=True).save('/tmp/cutout.png')
PY
```

## Do not repeat

- Local Cycles failures previously showed hollow underside framing and magenta missing-texture plant maps. Always frame the **closed assembled pot + plant** and pack/append textures carefully if using Blender foliage.
- Do not reuse old modular cylindrical twin pots in lifestyle scenes.
- Do not run rembg `alpha_matting=True` on cream-on-cream studio plates.
