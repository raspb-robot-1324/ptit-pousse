"""
Build the photoreal pothos + potting-mix maps used by `components/three/Sprout.tsx`.

    python3 scripts/gen-plant-textures.py      # needs numpy, pillow, scipy

Sources are photographic scans in `scripts/plant-src/` (flat leaf scans on
white, top-down soil). Each leaf scan is segmented, its midrib found from the
brightness ridge, and the blade warped row by row into the exact outline the 3D
leaf is built from, so veins, margin and midrib land on the geometry:

    x across (midrib = 0), y along the midrib (sinus ≈ 0.035, tip = 1)
    u = (x - LX0) / (LX1 - LX0) · ½ + variant · ½      (2-leaf atlas)
    v = (y - LY0) / (LY1 - LY0)

`LEAF_OUTLINE` and the frame constants MUST match `components/three/pothos.ts`.
Normal / roughness are derived from the photo's own luminance detail.
"""

import os

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HERE = os.path.dirname(__file__)
SRC = os.path.join(HERE, 'plant-src')
OUT = os.path.join(HERE, '..', 'public', 'textures')

# Right half of a juvenile Epipremnum aureum blade: drip tip → shoulder →
# widest (≈40 %) → rounded lobe → shallow sinus where the petiole joins.
LEAF_OUTLINE = [
    ((0.0, 1.0), (0.008, 0.955), (0.055, 0.86), (0.11, 0.79)),
    ((0.11, 0.79), (0.20, 0.68), (0.29, 0.57), (0.29, 0.41)),
    ((0.29, 0.41), (0.29, 0.19), (0.19, -0.01), (0.08, -0.012)),
    ((0.08, -0.012), (0.035, -0.012), (0.01, 0.012), (0.0, 0.035)),
]
LOBE_Y = -0.012
LX0, LX1, LY0, LY1 = -0.32, 0.32, -0.04, 1.02
LW, LH = 768, 1272  # per atlas cell while processing
OUT_CELL = (512, 848)  # shipped cell size — ≈2.5× a leaf's on-screen size
OUT_SOIL = 768


# ------------------------------------------------------------------ helpers

def bez(p0, p1, p2, p3, t):
    t = np.asarray(t)[:, None]
    p0, p1, p2, p3 = (np.array(p) for p in (p0, p1, p2, p3))
    return (1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3 * p3


def outline_right(n=400):
    return np.concatenate([bez(*seg, np.linspace(0, 1, n)) for seg in LEAF_OUTLINE])


def to_px(xy):
    u = (xy[..., 0] - LX0) / (LX1 - LX0)
    v = (xy[..., 1] - LY0) / (LY1 - LY0)
    return np.stack([u * LW, (1 - v) * LH], -1)


def px_grid():
    u = (np.arange(LW) + 0.5) / LW
    v = 1 - (np.arange(LH) + 0.5) / LH
    uu, vv = np.meshgrid(u, v)
    return LX0 + uu * (LX1 - LX0), LY0 + vv * (LY1 - LY0)


def target_mask():
    r = outline_right()
    full = np.concatenate([r, r[::-1] * np.array([-1, 1])])
    ss = 4
    img = Image.new('L', (LW * ss, LH * ss), 0)
    ImageDraw.Draw(img).polygon([tuple(p * ss) for p in to_px(full)], fill=255)
    return np.asarray(img.resize((LW, LH), Image.LANCZOS)).astype(np.float32) / 255


def target_halfwidth(y):
    """Outer half-width of the target outline at leaf height y."""
    r = outline_right(2000)
    ys = np.linspace(LOBE_Y, 1.0, 1200)
    hw = np.zeros_like(ys)
    for i, yy in enumerate(ys):
        near = np.abs(r[:, 1] - yy) < 0.004
        hw[i] = r[near, 0].max() if near.any() else 0
    hw = np.maximum.accumulate(hw[::-1])[::-1] * 0 + hw  # keep raw profile
    return np.interp(y, ys, np.maximum(hw, 1e-3))


def load(name):
    return np.asarray(Image.open(os.path.join(SRC, name)).convert('RGB')).astype(np.float32) / 255


def save(arr, name, quality=90, size=None):
    path = os.path.join(OUT, name)
    img = Image.fromarray(arr)
    if size:
        img = img.resize(size, Image.LANCZOS)
    img.save(path, quality=quality, optimize=True, progressive=True, subsampling=0)
    print(f'  {name:22s} {img.size[0]}x{img.size[1]}  {os.path.getsize(path) / 1024:7.1f} KB')


def bleed(rgb, mask):
    """Push interior colours outward so the margin / mipmaps never see the background."""
    _, (iy, ix) = ndimage.distance_transform_edt(~mask, return_indices=True)
    return np.where(mask[..., None], rgb, rgb[iy, ix])


def norm_blur(a, mask, s):
    m = mask.astype(np.float32)
    return ndimage.gaussian_filter(a * m, s) / np.maximum(ndimage.gaussian_filter(m, s), 1e-4)


def normal_from_height(h, strength):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * 0.5
    gy = (np.roll(h, 1, 0) - np.roll(h, -1, 0)) * 0.5  # image rows run −v
    n = np.stack([-gx * strength, -gy * strength, np.ones_like(h)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    return ((n * 0.5 + 0.5) * 255).clip(0, 255).astype(np.uint8)


def lum(rgb):
    return rgb @ np.array([0.2126, 0.7152, 0.0722], np.float32)


# ------------------------------------------------------------------ leaf scans

def segment_leaf(img):
    sat = img.max(-1) - img.min(-1)
    m = (sat > 0.07) | (img.mean(-1) < 0.82)
    m = ndimage.binary_opening(m, iterations=2)
    m = ndimage.binary_fill_holes(m)
    lab, n = ndimage.label(m)
    sizes = ndimage.sum(m, lab, range(1, n + 1))
    m = lab == (np.argmax(sizes) + 1)
    rows = np.where(m.any(1))[0]
    cols = np.where(m.any(0))[0]
    cx = (cols.min() + cols.max()) / 2
    max_w = cols.max() - cols.min()
    # Lowest row that still has lobe tissue well off-centre → cut the petiole stub below.
    off = np.abs(np.arange(m.shape[1])[None, :] - cx) > 0.07 * max_w
    lobe_rows = np.where((m & off).any(1))[0]
    r_lobe = lobe_rows.max()
    m[r_lobe + 1:] = False
    r_tip = rows.min()
    return m, r_tip, r_lobe


def midrib_columns(img, m, r_tip, r_lobe):
    """Midrib column per source row: the strongest narrow pale ridge near the centreline."""
    L = lum(img)
    ridge = ndimage.gaussian_filter(L, (6, 1.5)) - ndimage.gaussian_filter(L, (6, 7))
    cols = np.arange(m.shape[1])
    out = np.full(m.shape[0], np.nan)
    for r in range(r_tip, r_lobe + 1):
        c = cols[m[r]]
        if len(c) < 12:
            continue
        lo, hi = c.min(), c.max()
        mid = (lo + hi) / 2
        band = int(max(4, 0.14 * (hi - lo)))
        a, b = int(mid - band), int(mid + band) + 1
        out[r] = a + np.argmax(ridge[r, a:b])
    rr = np.arange(len(out))
    ok = ~np.isnan(out)
    # Robust smooth fit along the blade (the midrib is a gentle curve).
    span = (rr > r_tip + 0.04 * (r_lobe - r_tip)) & (rr < r_lobe - 0.08 * (r_lobe - r_tip)) & ok
    coef = np.polyfit(rr[span], out[span], 3)
    for _ in range(3):
        res = np.abs(np.polyval(coef, rr[span]) - out[span])
        keep = res < max(2.0, np.percentile(res, 75) * 1.5)
        coef = np.polyfit(rr[span][keep], out[span][keep], 3)
    return np.polyval(coef, rr)


def warp_leaf(name, lift_lowfreq=0.55):
    img = load(name)
    m, r_tip, r_lobe = segment_leaf(img)
    mid = midrib_columns(img, m, r_tip, r_lobe)
    core = ndimage.binary_erosion(m, iterations=3)
    img = bleed(img, core)

    # Flatten the scan's broad lighting — per blade half, since the scan's fold
    # lights one half brighter — so the 3D fold and lights own the form.
    L = lum(img)
    cols_all = np.arange(m.shape[1])[None, :]
    right_half = cols_all > mid[:, None]
    ref = np.median(L[core])
    gain = np.ones_like(L)
    for half in (right_half, ~right_half):
        hm = core & half
        low = norm_blur(L, hm, 40)
        gain = np.where(half, (ref / np.maximum(low, 1e-3)) ** lift_lowfreq, gain)
    gain = ndimage.gaussian_filter(gain, 2.0)
    img = np.clip(img * gain[..., None], 0, 1)

    cols = np.arange(m.shape[1])
    right = np.array([cols[m[r]].max() if m[r].any() else np.nan for r in range(m.shape[0])])
    left = np.array([cols[m[r]].min() if m[r].any() else np.nan for r in range(m.shape[0])])

    x, y = px_grid()
    t = (y - LOBE_Y) / (1 - LOBE_Y)
    rs = r_lobe + t * (r_tip - r_lobe)
    rs_c = np.clip(rs, r_tip, r_lobe)
    ri = np.clip(np.round(rs_c).astype(int), r_tip, r_lobe)
    hw_t = target_halfwidth(np.clip(y, LOBE_Y, 1.0))
    c_s = np.interp(rs_c, np.arange(len(mid)), mid)
    r_s = np.where(np.isnan(right[ri]), c_s + 1, right[ri])
    l_s = np.where(np.isnan(left[ri]), c_s - 1, left[ri])
    # Sample slightly inside the source edge so the anti-aliased rim never shows.
    k = x / hw_t * 0.985
    xs = np.where(x >= 0, c_s + k * (r_s - c_s), c_s + k * (c_s - l_s))
    coords = np.stack([rs, xs])
    out = np.stack([ndimage.map_coordinates(img[..., ch], coords, order=3, mode='nearest') for ch in range(3)], -1)
    return np.clip(out, 0, 1)


def grade(rgb, mask, target_mean, sat=1.0):
    """Match the leaf's mean colour (sRGB 0..1) and adjust saturation."""
    g = lum(rgb)
    rgb = g[..., None] + (rgb - g[..., None]) * sat
    mean = rgb[mask].mean(0)
    return np.clip(rgb * (np.array(target_mean) / mean), 0, 1)


def build_leaves():
    print('leaf maps')
    tm = target_mask()
    inside = tm > 0.5
    edge_px = ndimage.distance_transform_edt(inside)

    # Mature leaves: deep satin olive-green like the studio photo; young: fresher.
    mature = grade(warp_leaf('leaf-scan-mature.jpg'), inside, (0.19, 0.3, 0.1), sat=0.95)
    young = grade(warp_leaf('leaf-scan-young.jpg'), inside, (0.235, 0.36, 0.115), sat=0.97)
    back = grade(warp_leaf('leaf-scan-underside.jpg', 0.4), inside, (0.37, 0.47, 0.29), sat=1.12)

    albedos, normals, roughs = [], [], []
    for rgb in (mature, young):
        L = lum(rgb)
        # Veins are paler on the scan; on the real leaf they sit in shallow grooves.
        detail = L - norm_blur(L, inside, 3.0)
        veins = np.clip(detail / (np.percentile(np.abs(detail[inside]), 98) + 1e-6), -1, 1)
        quilt = norm_blur(L, inside, 3.0) - norm_blur(L, inside, 14.0)
        h = -0.9 * ndimage.gaussian_filter(veins, 0.8) - 0.6 * quilt / (np.abs(quilt[inside]).max() + 1e-6)
        h = np.where(inside, h, 0)
        h = ndimage.gaussian_filter(h, 0.6)
        normals.append(normal_from_height(h, strength=2.4))

        r = 0.5 + 0.1 * np.clip(veins, 0, 1) - 0.06 * np.clip(-veins, 0, 1)
        r += 0.06 * (norm_blur(L, inside, 30) - L.mean())
        r += 0.12 * np.exp(-(edge_px / 3.0) ** 2)
        roughs.append((np.clip(r, 0, 1) * 255).astype(np.uint8))

        # Fine pale cuticle line right at the margin (real pothos edge).
        rim = (np.exp(-(edge_px / 1.4) ** 2) * inside)[..., None]
        rgb = rgb * (1 - 0.1 * np.exp(-((edge_px - 4) / 3.0) ** 2))[..., None]
        rgb = rgb + (np.array([0.46, 0.5, 0.25]) - rgb) * rim * 0.45
        albedos.append((bleed(rgb, inside) * 255).astype(np.uint8))

    atlas = (OUT_CELL[0] * 2, OUT_CELL[1])
    save(np.concatenate(albedos, 1), 'leaf-albedo.jpg', 90, atlas)
    save(np.concatenate(normals, 1), 'leaf-normal.jpg', 90, atlas)
    save(np.concatenate(roughs, 1), 'leaf-rough.jpg', 86, atlas)
    save((bleed(back, inside) * 255).astype(np.uint8), 'leaf-back.jpg', 86, OUT_CELL)


# ------------------------------------------------------------------ soil

def build_soil():
    print('soil maps')
    # Mapped once across the pot mouth (no tiling), so the scan stays untouched.
    tile = load('soil-scan.jpg')
    # Gentle de-lighting.
    L = lum(tile)
    low = ndimage.gaussian_filter(L, 60, mode='reflect')
    tile = np.clip(tile * ((L.mean() / np.maximum(low, 1e-3)) ** 0.6)[..., None], 0, 1)
    # Moist mix: slightly deeper and less saturated than the bright scan.
    g = lum(tile)[..., None]
    tile = np.clip((g + (tile - g) * 0.92) * 0.9, 0, 1)
    save((tile * 255).astype(np.uint8), 'soil-albedo.jpg', 90, (OUT_SOIL, OUT_SOIL))

    L = lum(tile)
    # Lighter = drier clod tops = higher; dark gaps are crevices.
    h = ndimage.gaussian_filter(L, 1.2, mode='reflect') - ndimage.gaussian_filter(L, 16, mode='reflect')
    h += 0.5 * (ndimage.gaussian_filter(L, 4, mode='reflect') - ndimage.gaussian_filter(L, 40, mode='reflect'))
    h /= np.abs(h).max()
    save(normal_from_height(h, strength=9.0), 'soil-normal.jpg', 88, (OUT_SOIL, OUT_SOIL))

    Ln = (L - L.min()) / (L.max() - L.min())
    rough = 0.78 + 0.18 * Ln - 0.1 * (1 - ndimage.gaussian_filter(Ln, 25, mode='reflect'))
    save((np.clip(rough, 0, 1) * 255).astype(np.uint8), 'soil-rough.jpg', 85, (OUT_SOIL, OUT_SOIL))


if __name__ == '__main__':
    build_leaves()
    build_soil()
