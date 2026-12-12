#!/usr/bin/env python3
"""
Convert a PNG/JPG frame sequence into data/anim.bin for the ESP32 player.

Usage:
  python3 tools/frames_to_rgb565.py tools/frames
  python3 tools/frames_to_rgb565.py tools/frames --fps 12 --size 240

Expects frames named like frame_0001.png, 001.png, or any sortable names.
"""

from __future__ import annotations

import argparse
import struct
import sys
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    print("Install Pillow:  pip3 install pillow")
    sys.exit(1)

MAGIC = b"R565"


def rgb565(r: int, g: int, b: int) -> int:
    return ((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3)


def load_frames(folder: Path) -> list[Path]:
    exts = {".png", ".jpg", ".jpeg", ".bmp", ".webp"}
    frames = sorted(p for p in folder.iterdir() if p.suffix.lower() in exts)
    if not frames:
        raise SystemExit(f"No images found in {folder}")
    return frames


def frame_to_bytes(path: Path, size: int, bg=(0, 0, 0)) -> bytes:
    im = Image.open(path).convert("RGBA")
    # Fit into size×size, letterbox on black (or custom bg)
    im.thumbnail((size, size), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (size, size), (*bg, 255))
    x = (size - im.width) // 2
    y = (size - im.height) // 2
    canvas.paste(im, (x, y), im)
    rgb = canvas.convert("RGB")
    out = bytearray(size * size * 2)
    i = 0
    for r, g, b in rgb.getdata():
        v = rgb565(r, g, b)
        out[i] = v & 0xFF
        out[i + 1] = (v >> 8) & 0xFF
        i += 2
    return bytes(out)


def main() -> None:
    ap = argparse.ArgumentParser(description="PNG sequence → ESP32 anim.bin")
    ap.add_argument("frames_dir", type=Path, help="Folder of PNG/JPG frames")
    ap.add_argument(
        "-o",
        "--output",
        type=Path,
        default=None,
        help="Output file (default: data/anim.bin next to project)",
    )
    ap.add_argument("--size", type=int, default=240, help="Square size (default 240)")
    ap.add_argument("--fps", type=int, default=12, help="Playback FPS metadata")
    ap.add_argument(
        "--bg",
        default="0,0,0",
        help="Letterbox RGB background, e.g. 0,0,0",
    )
    args = ap.parse_args()

    project = Path(__file__).resolve().parents[1]
    out = args.output or (project / "data" / "anim.bin")
    out.parent.mkdir(parents=True, exist_ok=True)

    bg = tuple(int(x) for x in args.bg.split(","))
    if len(bg) != 3:
        raise SystemExit("--bg must be R,G,B")

    frames = load_frames(args.frames_dir)
    print(f"Found {len(frames)} frames → {args.size}x{args.size} @ {args.fps} fps")

    payload = bytearray()
    payload += MAGIC
    payload += struct.pack("<HHHH", args.size, args.size, len(frames), args.fps)

    bytes_per = args.size * args.size * 2
    lit_frames = 0
    for idx, path in enumerate(frames):
        # Quick blank check on source image
        src = Image.open(path).convert("RGB")
        sample = list(src.getdata())
        lit = sum(1 for c in sample[:: max(1, len(sample) // 2000)] if sum(c) > 30)
        if lit > 5:
            lit_frames += 1
        blob = frame_to_bytes(path, args.size, bg)
        assert len(blob) == bytes_per
        payload += blob
        print(f"  [{idx + 1}/{len(frames)}] {path.name}{'  (looks blank!)' if lit <= 5 else ''}")

    if lit_frames == 0:
        raise SystemExit(
            "ERROR: all source frames look black. Re-capture from tools/rive-capture "
            "(preview must show the animation before Capture)."
        )
    if lit_frames < len(frames) // 2:
        print(f"WARNING: only {lit_frames}/{len(frames)} frames look non-black.")

    out.write_bytes(payload)
    mb = len(payload) / (1024 * 1024)
    print(f"Wrote {out} ({len(payload)} bytes, {mb:.2f} MiB)")
    if mb > 2.5:
        print(
            "WARNING: file is large for a 4MB SuperMini. "
            "Use fewer frames, lower --fps export, or --size 180."
        )
    print("Next: pio run -t uploadfs   then   pio run -t upload")


if __name__ == "__main__":
    main()
