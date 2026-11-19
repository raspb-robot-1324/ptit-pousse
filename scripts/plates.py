#!/usr/bin/env python3
"""
Build the specimen plates.

The CAD renders are grey-studio PNGs: a pale cream object on a flat #5A5A5A
ground. On the site's plaster wall that reads as nothing — pale on pale — so
every plate is re-graded here:

  key     alpha from the difference to the studio ground, so the object can be
          placed on any bench colour without a matte edge
  grade   the render is lit flat; contrast and a little warmth put the form
          back, and a soft top-down key is painted over the surface so the
          pot reads as a solid with a lit side and a shadowed side
  bench   composited onto a deep verdigris bench with a radial fall-off, the
          way an object sits inside a vitrine
  export  3:2 webp, object normalised to the same visual weight everywhere

Run:  python3 scripts/plates.py
Source renders are never modified; output goes to public/plates/out/.
"""
from __future__ import annotations

import glob
import os
from dataclasses import dataclass

import numpy as np
from PIL import Image, ImageFilter

SRC = os.path.join(os.path.dirname(__file__), "..", "..", "P'tit Pousse", "design", "renders")
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "plates", "out")

# Bench colours. Deep verdigris reads as a museum lining and makes the cream
# PLA pop; the near-black is reserved for the screen plates.
BENCH = (247, 247, 247)
BENCH_SCREEN = (238, 238, 238)
PLATE_W, PLATE_H = 1500, 1000


@dataclass
class Shot:
    src: str
    out: str
    crop: tuple[float, float, float, float] | None = None  # fractional l/t/r/b
    bench: tuple[int, int, int] = BENCH
    scale: float = 0.88          # share of plate height the object occupies
    dy: float = 0.0              # vertical nudge, fraction of plate height


SHOTS = [
    Shot("A_iso.png", "core-iso", scale=0.86),
    Shot("A_front.png", "core-front", scale=0.80),
    Shot("A_mated.png", "core-mated", scale=0.84),
    Shot("A_section.png", "core-section", scale=0.80),
    Shot("A_top.png", "core-top", scale=0.84, crop=(0.30, 0.02, 1.0, 0.92)),
    Shot("A_lock.png", "core-lock", scale=0.92, crop=(0.22, 0.0, 1.0, 1.0)),
    Shot("B_iso.png", "tower-iso", scale=0.86),
    Shot("B_stack.png", "tower-stack", scale=0.80, crop=(0.30, 0.40, 1.0, 1.0)),
    Shot("B_rim.png", "tower-rim", scale=0.92, crop=(0.05, 0.30, 1.0, 1.0)),
    Shot("B_section.png", "tower-section", scale=0.78),
    Shot("C_iso.png", "screen-iso", scale=0.86, bench=BENCH_SCREEN),
    Shot("C_front.png", "screen-front", scale=0.80, bench=BENCH_SCREEN),
    Shot("C_mated.png", "screen-mated", scale=0.84, bench=BENCH_SCREEN),
    Shot("C_side.png", "screen-side", scale=0.82, bench=BENCH_SCREEN),
    Shot("C_section.png", "screen-section", scale=0.78, bench=BENCH_SCREEN),
    Shot("C_screen.png", "screen-face", scale=0.98, bench=BENCH_SCREEN, crop=(0.02, 0.02, 0.98, 0.98)),
]


def matte(img: np.ndarray) -> np.ndarray:
    """Alpha from distance to the flat studio grey, with a soft floor so the
    contact shadow survives as a very slight darkening rather than a cutout."""
    diff = np.abs(img - 90.0).max(axis=2)
    a = np.clip((diff - 6.0) / 26.0, 0.0, 1.0)
    a = Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    return np.asarray(a).astype(np.float32) / 255.0


def grade(rgb: np.ndarray, alpha: np.ndarray) -> np.ndarray:
    """Put the form back: contrast, a touch of warmth, and a painted key light
    from the upper left so the object has a lit and a shadowed side."""
    h, w, _ = rgb.shape
    x = np.linspace(0, 1, w)[None, :, None]
    y = np.linspace(0, 1, h)[:, None, None]
    # Directional key: brighter toward the top-left of the object's own bbox.
    key = 0.86 + 0.30 * (1.0 - (0.55 * x + 0.65 * y))
    v = rgb / 255.0
    v = (v - 0.5) * 1.22 + 0.5            # contrast
    v = v * key
    v[..., 0] *= 1.035                     # warmth
    v[..., 1] *= 1.012
    v[..., 2] *= 0.982
    v = np.clip(v, 0.0, 1.0)
    return v


def place(obj: Image.Image, shot: Shot) -> Image.Image:
    """Composite the object onto the bench at a consistent visual weight."""
    bench = Image.new("RGB", (PLATE_W, PLATE_H), shot.bench)
    # Radial fall-off, brighter at the top centre — a lit vitrine.
    yy, xx = np.mgrid[0:PLATE_H, 0:PLATE_W]
    cx, cy = PLATE_W * 0.5, PLATE_H * 0.38
    r = np.sqrt(((xx - cx) / (PLATE_W * 0.78)) ** 2 + ((yy - cy) / (PLATE_H * 0.82)) ** 2)
    glow = np.clip(1.22 - 0.55 * r, 0.0, 1.0)[..., None]
    b = np.asarray(bench).astype(np.float32) * (0.55 + 0.75 * glow)
    b = np.clip(b, 0, 255)

    # Object is scaled so its longest side hits `scale` of the plate height.
    ow, oh = obj.size
    target = PLATE_H * shot.scale
    k = target / max(ow, oh)
    obj = obj.resize((max(1, int(ow * k)), max(1, int(oh * k))), Image.LANCZOS)

    ox = int((PLATE_W - obj.size[0]) / 2)
    oy = int((PLATE_H - obj.size[1]) / 2 + shot.dy * PLATE_H)

    canvas = Image.fromarray(b.astype(np.uint8))
    canvas.paste(obj, (ox, oy), obj)

    # Floor shadow: a soft dark ellipse under the object.
    sh = Image.new("L", (PLATE_W, PLATE_H), 0)
    from PIL import ImageDraw
    d = ImageDraw.Draw(sh)
    ex = obj.size[0] * 0.52
    ey = max(20, obj.size[1] * 0.06)
    cy2 = oy + obj.size[1] - ey * 0.35
    d.ellipse([ox + obj.size[0] / 2 - ex, cy2 - ey, ox + obj.size[0] / 2 + ex, cy2 + ey], fill=150)
    sh = sh.filter(ImageFilter.GaussianBlur(26))
    canvas = Image.composite(Image.new("RGB", canvas.size, (214, 214, 214)), canvas, sh.point(lambda v: int(v * 0.6)))

    # Fine grain so the flat bench doesn't band on wide screens.
    rng = np.random.default_rng(7)
    arr = np.asarray(canvas).astype(np.float32)
    arr += rng.normal(0, 1.5, arr.shape)
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))


def build(shot: Shot) -> None:
    path = os.path.join(SRC, shot.src)
    img = Image.open(path).convert("RGB")
    a = matte(np.asarray(img).astype(np.float32))

    ys, xs = np.where(a > 0.35)
    if len(xs) == 0:
        raise SystemExit(f"empty matte: {shot.src}")
    box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    if shot.crop:
        l, t, r, b = shot.crop
        w, h = img.size
        box = (
            max(box[0], int(w * l)),
            max(box[1], int(h * t)),
            min(box[2], int(w * r)),
            min(box[3], int(h * b)),
        )

    pad = 8
    l, t, r, b = box
    l, t = max(0, l - pad), max(0, t - pad)
    r, b = min(img.size[0], r + pad), min(img.size[1], b + pad)

    rgb = np.asarray(img.crop((l, t, r, b))).astype(np.float32)
    alpha = a[t:b, l:r]
    graded = grade(rgb, alpha)

    obj = np.dstack([graded * 255.0, alpha * 255.0]).astype(np.uint8)
    obj_img = Image.fromarray(obj, "RGBA")

    plate = place(obj_img, shot)
    os.makedirs(OUT, exist_ok=True)
    dest = os.path.join(OUT, f"{shot.out}.webp")
    plate.save(dest, "WEBP", quality=88, method=6)
    print(f"{shot.out:16s} {plate.size[0]}x{plate.size[1]}  {os.path.getsize(dest)//1024:3d} KB")


def main() -> None:
    for shot in SHOTS:
        build(shot)


if __name__ == "__main__":
    main()