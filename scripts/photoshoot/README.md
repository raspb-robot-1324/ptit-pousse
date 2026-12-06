# Product photoshoot — regular hexagon (6 sides)

Final assets under `public/images/` and `public/downloads/`:

| File | Shot |
|------|------|
| `ptit-pousse-photoshoot-hero.webp` | Hero — squat hex pot + plant |
| `ptit-pousse-photoshoot-three-quarter.webp` | Three-quarter |
| `ptit-pousse-photoshoot-detail.webp` | Rim / soil / foliage crop |
| `ptit-pousse-photoshoot-screen.webp` | Face-forward screen on front flat |
| `ptit-pousse-b3-lifestyle-*.webp` | Room plates using the same 6-gon pot |
| `downloads/ptit-pousse-b3-cutout-*.png` | Transparent PNG cutouts |

## Method (what shipped)

**Do not use AI image gen for pot geometry.** Models invent 8–10 sides even when given hex references.

Studio stills come from `scripts/photoshoot/render-hex-stills.html` (also copied to `public/render-hex-stills.html`):

- True regular hexagon (`exactly 6 vertices / 6 flats`)
- Flat-forward elevation draws **3 faces** (front + left + right)
- Screen sits proud on the front flat
- Base lip matches body width (no wider faceted skirt)

```bash
# Dev server must serve public/
# Then capture canvas pixels (example: CDP / Playwright):
open "http://127.0.0.1:3456/render-hex-stills.html?shot=screen&size=1600"
# Shots: hero | tq | detail | screen | top
# Metadata: window.__SIDE_COUNT__ === 6, window.__FACE_COUNT__ === 3 (elevation)
```

Encode PNG → WebP (~q96) into `public/images/` and `public/downloads/`. Cutouts: chroma-key the `#f0ebe4` floor to alpha.

## Do not repeat

- AI “photoreal” passes that change side count
- Wider faceted base skirts (read as extra sides in elevation)
- Rails/channels in marketing stills (B3 docking detail is for the live 3D model only)
