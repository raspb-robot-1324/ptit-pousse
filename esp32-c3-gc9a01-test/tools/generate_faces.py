#!/usr/bin/env python3
"""
Generate mint-on-black face clips matching the P'tit Pousse Rive style,
then pack them into data/faces.bin for the ESP32 player.

Style notes (from tools/frames/*.png):
  - pure black background
  - mint fill ~#97DD8B with soft lighter rim
  - geometric soft eyes + simple mouth
"""

from __future__ import annotations

import math
import struct
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "tools" / "generated_faces"
OUT_BIN = ROOT / "data" / "faces.bin"

SIZE = 160
FPS = 10
MINT = (151, 221, 139, 255)
MINT_SOFT = (182, 215, 176, 255)
MINT_DIM = (113, 166, 104, 255)
BG = (0, 0, 0, 255)

EXPRESSIONS = [
    "idle",
    "blink",
    "happy",
    "sleepy",
    "talk",
    "surprised",
    "refill",  # reservoir needs refilling
]


def rgb565(r: int, g: int, b: int) -> int:
    return ((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3)


def new_canvas() -> Image.Image:
    return Image.new("RGBA", (SIZE, SIZE), BG)


def soft_paste(base: Image.Image, layer: Image.Image) -> Image.Image:
    blurred = layer.filter(ImageFilter.GaussianBlur(radius=0.6))
    out = base.copy()
    out.alpha_composite(blurred)
    return out


def draw_pill(
    draw: ImageDraw.ImageDraw,
    cx: float,
    cy: float,
    w: float,
    h: float,
    fill=MINT,
):
    x0, y0 = cx - w / 2, cy - h / 2
    draw.rounded_rectangle([x0, y0, x0 + w, y0 + h], radius=h / 2, fill=fill)


def draw_ring_eye(
    draw: ImageDraw.ImageDraw,
    cx: float,
    cy: float,
    r: float,
    thickness: float = 5,
    flat_bottom: bool = True,
):
    bbox = [cx - r, cy - r, cx + r, cy + r]
    draw.ellipse(bbox, outline=MINT, width=int(thickness))
    if flat_bottom:
        # cut lower third like the Rive open-eye
        draw.rectangle([cx - r - 2, cy + r * 0.25, cx + r + 2, cy + r + 2], fill=BG)


def face_geometry(expr: str, t: float) -> Image.Image:
    """t in [0,1) animation phase."""
    layer = new_canvas()
    draw = ImageDraw.Draw(layer)

    cx = SIZE / 2
    cy = SIZE / 2 - 4
    eye_y = cy - 14
    spread = 34
    left = cx - spread
    right = cx + spread
    mouth_y = cy + 34

    if expr == "idle":
        # soft open ovals; blink shut briefly mid-loop
        shut = 0.0
        if 0.55 <= t < 0.62:
            shut = (t - 0.55) / 0.07
        elif 0.62 <= t < 0.70:
            shut = 1.0 - (t - 0.62) / 0.08
        open_amt = 1.0 - shut
        ry = 6 + 16 * open_amt
        draw_pill(draw, left, eye_y, 44, ry * 2)
        draw_pill(draw, right, eye_y, 44, ry * 2)
        # mouth dot breathes slightly
        mr = 7 + 0.8 * math.sin(t * math.tau)
        draw.ellipse([cx - mr, mouth_y - mr, cx + mr, mouth_y + mr], fill=MINT)

    elif expr == "blink":
        # full close / open cycle
        if t < 0.35:
            shut = t / 0.35
        elif t < 0.55:
            shut = 1.0
        else:
            shut = max(0.0, 1.0 - (t - 0.55) / 0.45)
        open_amt = 1.0 - shut
        ry = 4 + 18 * open_amt
        draw_pill(draw, left, eye_y, 46, max(4, ry * 2))
        draw_pill(draw, right, eye_y, 46, max(4, ry * 2))
        draw.ellipse([cx - 7, mouth_y - 7, cx + 7, mouth_y + 7], fill=MINT)

    elif expr == "happy":
        # crescent lids + smile
        bounce = 1.0 + 0.04 * math.sin(t * math.tau)
        draw_pill(draw, left, eye_y + 2, 46 * bounce, 12)
        draw_pill(draw, right, eye_y + 2, 46 * bounce, 12)
        draw_pill(draw, left, eye_y - 8, 32, 5, MINT_SOFT)
        draw_pill(draw, right, eye_y - 8, 32, 5, MINT_SOFT)
        # smile arc
        for i in range(-22, 23):
            y = mouth_y - 0.028 * (i * i) + 2 * math.sin(t * math.tau)
            draw.ellipse([cx + i - 2, y - 2, cx + i + 2, y + 2], fill=MINT)

    elif expr == "sleepy":
        bob = 2 * math.sin(t * math.tau)
        draw_pill(draw, left, eye_y + 8 + bob, 48, 7)
        draw_pill(draw, right, eye_y + 8 + bob, 48, 7)
        # tiny floating zzz bars
        for k, ox in enumerate((38, 48, 56)):
            oy = eye_y - 28 - k * 8 + 2 * math.sin(t * math.tau + k)
            draw_pill(draw, cx + ox, oy, 10 - k, 3, MINT_DIM)
        draw_pill(draw, cx, mouth_y + 6, 18, 5)

    elif expr == "talk":
        draw_pill(draw, left, eye_y, 42, 34)
        draw_pill(draw, right, eye_y, 42, 34)
        # mouth open/close
        open_h = 8 + 16 * abs(math.sin(t * math.tau * 2))
        draw.rounded_rectangle(
            [cx - 12, mouth_y - open_h / 2, cx + 12, mouth_y + open_h / 2],
            radius=8,
            fill=MINT,
        )

    elif expr == "surprised":
        r = 24 + 2 * math.sin(t * math.tau)
        draw_ring_eye(draw, left, eye_y, r, thickness=5)
        draw_ring_eye(draw, right, eye_y, r, thickness=5)
        # O mouth
        orad = 11 + abs(math.sin(t * math.tau))
        draw.ellipse(
            [cx - orad, mouth_y - orad, cx + orad, mouth_y + orad],
            outline=MINT,
            width=4,
        )

    elif expr == "refill":
        # worried brows + downturned mouth + empty droplet badge
        # brows angled down-in (concern)
        for side, sign in ((left, -1), (right, 1)):
            bx = side
            by = eye_y - 22
            draw.line(
                [bx - 16, by - 4 * sign, bx + 16, by + 2 * sign],
                fill=MINT,
                width=5,
            )
        # half-lidded worried eyes
        draw_pill(draw, left, eye_y + 2, 40, 14)
        draw_pill(draw, right, eye_y + 2, 40, 14)
        # sad mouth
        for i in range(-16, 17):
            y = mouth_y + 0.04 * (i * i) - 4
            draw.ellipse([cx + i - 2, y - 2, cx + i + 2, y + 2], fill=MINT)

        # empty water droplet (outline) under face — "reservoir empty"
        dx, dy = cx, cy + 70
        pulse = 0.85 + 0.15 * abs(math.sin(t * math.tau))
        drop = [
            (dx, dy - 18 * pulse),
            (dx + 14 * pulse, dy - 2),
            (dx, dy + 16 * pulse),
            (dx - 14 * pulse, dy - 2),
        ]
        draw.polygon(drop, outline=MINT_DIM)
        # dashed empty fill hint
        draw.arc(
            [dx - 8, dy - 2, dx + 8, dy + 10],
            start=200,
            end=340,
            fill=MINT_DIM,
            width=2,
        )

    else:
        draw_pill(draw, left, eye_y, 44, 28)
        draw_pill(draw, right, eye_y, 44, 28)
        draw.ellipse([cx - 7, mouth_y - 7, cx + 7, mouth_y + 7], fill=MINT)

    return soft_paste(new_canvas(), layer)


def render_clip(expr: str, n_frames: int) -> list[Image.Image]:
    frames = []
    for i in range(n_frames):
        t = i / n_frames
        frames.append(face_geometry(expr, t))
    return frames


def frame_to_rgb565(im: Image.Image) -> bytes:
    rgb = im.convert("RGB")
    out = bytearray(SIZE * SIZE * 2)
    i = 0
    for r, g, b in rgb.getdata():
        v = rgb565(r, g, b)
        out[i] = v & 0xFF
        out[i + 1] = (v >> 8) & 0xFF
        i += 2
    return bytes(out)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    (ROOT / "data").mkdir(parents=True, exist_ok=True)

    # More frames for idle loop; shorter for one-shots
    # Keep pack under ~2MB for LittleFS on 4MB SuperMini
    frame_counts = {
        "idle": 8,
        "blink": 6,
        "happy": 6,
        "sleepy": 6,
        "talk": 8,
        "surprised": 6,
        "refill": 8,
    }

    payload = bytearray()
    payload += b"F565"
    payload += struct.pack("<HHH", SIZE, SIZE, len(EXPRESSIONS))

    total_bytes = 12
    for idx, expr in enumerate(EXPRESSIONS):
        n = frame_counts[expr]
        frames = render_clip(expr, n)
        clip_dir = OUT_DIR / expr
        clip_dir.mkdir(parents=True, exist_ok=True)
        for fi, fr in enumerate(frames):
            fr.save(clip_dir / f"frame_{fi + 1:04d}.png")

        # clip header: exprId, fps, frameCount, reserved
        payload += struct.pack("<BBH", idx, FPS, n)
        for fr in frames:
            blob = frame_to_rgb565(fr)
            assert len(blob) == SIZE * SIZE * 2
            payload += blob
        total_bytes += 4 + n * SIZE * SIZE * 2
        print(f"  {expr}: {n} frames")

    OUT_BIN.write_bytes(payload)
    mb = len(payload) / (1024 * 1024)
    print(f"Wrote {OUT_BIN} ({len(payload)} bytes, {mb:.2f} MiB)")
    if mb > 2.4:
        print("WARNING: may not fit LittleFS — reduce SIZE or frame counts")
    print("Next: pio run -t uploadfs && pio run -t upload")


if __name__ == "__main__":
    main()
