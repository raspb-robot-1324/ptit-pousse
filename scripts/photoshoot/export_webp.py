#!/usr/bin/env python3
"""Encode photoshoot JPG/PNG sources into public/images/*.webp."""
from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / "public" / "images"

DEFAULT_MAP = {
    "hero": "ptit-pousse-photoshoot-hero.webp",
    "three_quarter": "ptit-pousse-photoshoot-three-quarter.webp",
    "detail": "ptit-pousse-photoshoot-detail.webp",
}


def encode(src: Path, dst: Path, quality: int = 96) -> None:
    im = Image.open(src).convert("RGB")
    dst.parent.mkdir(parents=True, exist_ok=True)
    im.save(dst, "WEBP", quality=quality, method=6)
    print(f"{src.name} -> {dst} ({dst.stat().st_size} bytes, {im.size[0]}x{im.size[1]})")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--hero", type=Path, help="Source for hero webp")
    ap.add_argument("--three-quarter", type=Path, help="Source for three-quarter webp")
    ap.add_argument("--detail", type=Path, help="Source for detail webp")
    ap.add_argument("--quality", type=int, default=96)
    args = ap.parse_args()

    mapping = {
        args.hero: OUT_DIR / DEFAULT_MAP["hero"],
        args.three_quarter: OUT_DIR / DEFAULT_MAP["three_quarter"],
        args.detail: OUT_DIR / DEFAULT_MAP["detail"],
    }
    for src, dst in mapping.items():
        if src is None:
            continue
        if not src.exists():
            raise SystemExit(f"missing source: {src}")
        encode(src, dst, args.quality)


if __name__ == "__main__":
    main()
