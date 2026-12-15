"""
Generate sunlit, physically plausible PBR textures (albedo + normal + roughness)
for campus-wide roads, sidewalks, curbs, brick pavers, grass-block pavers,
terrazzo diamond willow path, and Dongpo/Bianzhou heritage courtyard stone tiles.

All outputs are seamlessly tileable (periodic noise / grid) and calibrated to
natural sunlit human-eye tones (warm light limestone/concrete, never gloomy).
"""
import os
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

BASE = r"D:\code\sfhp\tools\scene\assets"
COR = os.path.join(BASE, "corridor")
DRM = os.path.join(BASE, "dorms")
LAK = os.path.join(BASE, "lake")
SPT = os.path.join(BASE, "sports")


def periodic_fbm(size, octaves, seed=42):
    """Fast seamlessly tileable 2D value-noise FBM in [0, 1]."""
    rng = np.random.default_rng(seed)
    acc = np.zeros((size, size), dtype=np.float32)
    amp_sum = 0.0
    for freq, amp in octaves:
        grid = rng.random((freq, freq), dtype=np.float32)
        im = Image.fromarray((grid * 255).astype(np.uint8), mode="L")
        # Tile 3x3 then crop center after bicubic upsampling for 100% periodic wrap!
        tiled = np.tile(grid, (3, 3))
        t_im = Image.fromarray((tiled * 255).astype(np.uint8), mode="L")
        up = t_im.resize((size * 3, size * 3), Image.Resampling.BICUBIC)
        arr = np.asarray(up, dtype=np.float32)[size:2 * size, size:2 * size] / 255.0
        acc += arr * amp
        amp_sum += amp
    return acc / max(amp_sum, 1e-6)


def height_to_normal(h, strength=2.2):
    """Convert periodic heightmap in [0, 1] to tangent-space RGB normal map."""
    gx = (np.roll(h, -1, axis=1) - np.roll(h, 1, axis=1)) * 0.5 * strength
    gy = (np.roll(h, -1, axis=0) - np.roll(h, 1, axis=0)) * 0.5 * strength
    nz = np.ones_like(h)
    nx = -gx
    ny = -gy
    inv = 1.0 / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-8)
    rgb = np.stack([
        (nx * inv * 0.5 + 0.5),
        (ny * inv * 0.5 + 0.5),
        (nz * inv * 0.5 + 0.5),
    ], axis=-1)
    return Image.fromarray(np.clip(rgb * 255, 0, 255).astype(np.uint8), mode="RGB")


def save_roughness(r_map, path):
    """Save glTF metallicRoughnessTexture (R=255, G=roughness, B=0)."""
    g = np.clip(r_map * 255, 0, 255).astype(np.uint8)
    rgb = np.stack([np.full_like(g, 255), g, np.zeros_like(g)], axis=-1)
    Image.fromarray(rgb, mode="RGB").save(path, quality=86, optimize=True)


def make_campus_concrete(out_albedo, out_norm, out_rough, size=1024, panels=4,
                         base_rgb=(210, 208, 200), wear_strength=1.0, seed=101):
    """Realistic sunlit poured campus concrete road/plaza (matches DJI_0436_f2 & DJI_0300_f1)."""
    rng = np.random.default_rng(seed)

    # Multi-scale concrete variation
    macro = periodic_fbm(size, [(2, 0.45), (4, 0.35), (8, 0.20)], seed=seed)
    mid = periodic_fbm(size, [(12, 0.4), (24, 0.35), (48, 0.25)], seed=seed + 7)
    fine = periodic_fbm(size, [(96, 0.5), (192, 0.5)], seed=seed + 13)
    # Fine sand/pebble aggregate speckle
    speck = rng.normal(0.0, 1.0, (size, size)).astype(np.float32)
    speck = np.clip(speck, -2.5, 2.5) / 2.5

    # Directional broom/trowel micro-streaks (very subtle)
    broom_1d = periodic_fbm(size, [(16, 0.4), (64, 0.6)], seed=seed + 29)
    broom = np.mean(broom_1d, axis=1, keepdims=True) * 0.4 + broom_1d * 0.6

    # Slab-by-slab poured concrete variation (panels x panels)
    step = size // panels
    slab_tint = np.zeros((size, size, 3), dtype=np.float32)
    joint_mask = np.zeros((size, size), dtype=np.float32)
    chamfer = np.zeros((size, size), dtype=np.float32)

    for py in range(panels):
        for px in range(panels):
            y0, y1 = py * step, (py + 1) * step
            x0, x1 = px * step, (px + 1) * step
            dv = rng.uniform(-7.0, 7.0)
            dw = rng.uniform(-2.5, 2.5)
            slab_tint[y0:y1, x0:x1, 0] = dv + dw
            slab_tint[y0:y1, x0:x1, 1] = dv + dw * 0.5
            slab_tint[y0:y1, x0:x1, 2] = dv - dw * 0.6

    # Expansion joints with slight organic edge roughness (not computer-straight 1px black lines!)
    yy, xx = np.mgrid[0:size, 0:size]
    wobble_x = (periodic_fbm(size, [(8, 0.6), (24, 0.4)], seed=seed + 41) - 0.5) * 2.4
    wobble_y = (periodic_fbm(size, [(8, 0.6), (24, 0.4)], seed=seed + 43) - 0.5) * 2.4

    dx = np.minimum((xx + wobble_x) % step, step - ((xx + wobble_x) % step))
    dy = np.minimum((yy + wobble_y) % step, step - ((yy + wobble_y) % step))
    d_joint = np.minimum(dx, dy)

    # Recessed joint groove (width ~3.5px) + soft bevel lip (~7px)
    joint_mask = np.clip(1.0 - d_joint / 2.6, 0.0, 1.0)
    chamfer = np.clip(1.0 - d_joint / 7.5, 0.0, 1.0)
    # Subtle warm dust/moss weathering right along joint edges
    edge_weather = np.clip(1.0 - d_joint / 22.0, 0.0, 1.0) * (0.45 + 0.55 * mid)

    # Subtle weathered drying patches / smooth traffic sheen variation
    patch = np.clip((macro - 0.48) * 2.2, -1.0, 1.0) * wear_strength

    # Assemble sunlit warm concrete albedo
    rgb = np.zeros((size, size, 3), dtype=np.float32)
    for c in range(3):
        rgb[..., c] = (
            base_rgb[c]
            + slab_tint[..., c]
            + patch * (11.0 if c < 2 else 10.0)
            + (mid - 0.5) * 18.0 * wear_strength
            + (fine - 0.5) * 11.0
            + speck * 6.5
            + (broom - 0.5) * 5.0
        )

    # Subtle warm-grey darkening along joints & joint groove
    rgb[..., 0] -= edge_weather * 9.0 * wear_strength + chamfer * 11.0 + joint_mask * 34.0
    rgb[..., 1] -= edge_weather * 8.5 * wear_strength + chamfer * 10.5 + joint_mask * 33.0
    rgb[..., 2] -= edge_weather * 10.0 * wear_strength + chamfer * 10.0 + joint_mask * 31.0

    # Tiny bright quartz & dark mineral aggregate flecks
    bright_flecks = (speck > 0.72).astype(np.float32) * 11.0
    dark_flecks = (speck < -0.74).astype(np.float32) * 13.0
    rgb += bright_flecks[..., None] - dark_flecks[..., None]

    # Occasional very subtle hairline weathering crack on 1-2 slabs (organic realism)
    albedo_im = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8), mode="RGB")
    draw = ImageDraw.Draw(albedo_im, "RGBA")
    if wear_strength >= 0.8:
        for _ in range(3):
            sx = int(rng.integers(40, size - 40))
            sy = int(rng.integers(40, size - 40))
            pts = [(sx, sy)]
            ang = rng.uniform(0, math.pi * 2)
            for _s in range(12):
                ang += rng.uniform(-0.45, 0.45)
                sx = int(sx + math.cos(ang) * rng.uniform(8, 18))
                sy = int(sy + math.sin(ang) * rng.uniform(8, 18))
                pts.append((sx, sy))
            draw.line(pts, fill=(138, 136, 130, 72), width=1)
    albedo_im.save(out_albedo, quality=90, optimize=True)

    # Heightmap -> Normal map (recessed joints + aggregate micro-texture)
    h = (
        0.55
        + (mid - 0.5) * 0.16
        + (fine - 0.5) * 0.14
        + speck * 0.06
        - chamfer * 0.16
        - joint_mask * 0.42
    )
    height_to_normal(h, strength=2.6).save(out_norm, quality=88, optimize=True)

    # Roughness map (traffic-worn smoother centers ~0.76, rougher joints/aggregate ~0.95)
    rough = (
        0.84
        - patch * 0.055
        + (mid - 0.5) * 0.08
        + joint_mask * 0.12
        + edge_weather * 0.04
    )
    save_roughness(np.clip(rough, 0.70, 0.97), out_rough)
    print("Generated concrete PBR:", os.path.basename(out_albedo))


def make_embossed_sidewalk_tile(out_albedo, out_norm, out_rough, size=1024, tiles=8, seed=202):
    """Realistic 8x8 embossed campus grey sidewalk tiles (matches DJI_0436_f1 & #65/#66)."""
    rng = np.random.default_rng(seed)
    step = size // tiles
    macro = periodic_fbm(size, [(3, 0.5), (6, 0.5)], seed=seed)
    fine = periodic_fbm(size, [(48, 0.5), (128, 0.5)], seed=seed + 11)
    speck = np.clip(rng.normal(0, 1, (size, size)).astype(np.float32), -2.5, 2.5) / 2.5

    yy, xx = np.mgrid[0:size, 0:size]
    lx = (xx % step) / float(step)
    ly = (yy % step) / float(step)
    cx = lx - 0.5
    cy = ly - 0.5
    rr = np.sqrt(cx * cx + cy * cy)

    # Tile-by-tile natural concrete shade variation
    tx_idx = xx // step
    ty_idx = yy // step
    tile_var = rng.uniform(-9.0, 9.0, (tiles, tiles)).astype(np.float32)
    tile_warm = rng.uniform(-3.0, 3.0, (tiles, tiles)).astype(np.float32)
    t_dv = tile_var[ty_idx, tx_idx]
    t_dw = tile_warm[ty_idx, tx_idx]

    # Beveled outer border + recessed concentric embossed grooves (matches #65/#66!)
    edge_d = np.minimum(np.minimum(lx, 1.0 - lx), np.minimum(ly, 1.0 - ly))
    grout = np.clip(1.0 - edge_d / 0.032, 0.0, 1.0)
    bevel = np.clip(1.0 - edge_d / 0.085, 0.0, 1.0)

    # Embossed concentric rings + subtle 4-corner diagonal groove (classic Hepu sidewalk tile)
    ring1 = np.exp(-((rr - 0.34) / 0.026) ** 2)
    ring2 = np.exp(-((rr - 0.20) / 0.024) ** 2)
    diag = np.exp(-((np.abs(np.abs(cx) - np.abs(cy))) / 0.022) ** 2) * (rr > 0.34).astype(np.float32)
    emboss = np.clip(ring1 * 0.85 + ring2 * 0.7 + diag * 0.55, 0.0, 1.0)

    # Occasional tiny hint of sunlit mossy dust in mortar joints
    moss = grout * np.clip((macro - 0.58) * 3.0, 0.0, 1.0)

    rgb = np.zeros((size, size, 3), dtype=np.float32)
    base = (206.0, 205.0, 198.0)
    for c in range(3):
        rgb[..., c] = (
            base[c]
            + t_dv
            + (t_dw if c == 0 else (-t_dw * 0.6 if c == 2 else t_dw * 0.3))
            + (macro - 0.5) * 14.0
            + (fine - 0.5) * 12.0
            + speck * 5.0
            - emboss * 16.0
            - bevel * 10.0
            - grout * 46.0
        )
    # Subtle warm-green tint in mossy joints
    rgb[..., 0] -= moss * 14.0
    rgb[..., 1] += moss * 10.0
    rgb[..., 2] -= moss * 18.0

    Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8), mode="RGB").save(out_albedo, quality=90, optimize=True)

    h = 0.65 + (fine - 0.5) * 0.08 + speck * 0.03 - emboss * 0.20 - bevel * 0.14 - grout * 0.48
    height_to_normal(h, strength=3.0).save(out_norm, quality=88, optimize=True)

    rough = 0.82 + (fine - 0.5) * 0.08 + emboss * 0.06 + grout * 0.14
    save_roughness(np.clip(rough, 0.72, 0.97), out_rough)
    print("Generated sidewalk tile PBR:", os.path.basename(out_albedo))


def make_courtyard_stone_tile(out_albedo, out_norm, out_rough, size=1024, tiles=8, seed=303):
    """
    Weathered sunlit heritage courtyard stone tiles for Dongpo Pavilion & Bianzhou Pavilion
    north/west/east courtyards (matches real photos #01, #03, #04, #06, #14).
    Square 4-grid concrete flagstones with subtle warm limestone/sandstone patina and crisp joints.
    """
    rng = np.random.default_rng(seed)
    step = size // tiles
    macro = periodic_fbm(size, [(3, 0.45), (6, 0.35), (12, 0.20)], seed=seed)
    fine = periodic_fbm(size, [(48, 0.5), (128, 0.5)], seed=seed + 17)
    speck = np.clip(rng.normal(0, 1, (size, size)).astype(np.float32), -2.5, 2.5) / 2.5

    yy, xx = np.mgrid[0:size, 0:size]
    lx = (xx % step) / float(step)
    ly = (yy % step) / float(step)
    tx_idx = xx // step
    ty_idx = yy // step

    # Natural stone tile variation (mix of light grey & warm buff-stone tiles like photo #06!)
    tile_v = rng.uniform(-12.0, 12.0, (tiles, tiles)).astype(np.float32)
    tile_buff = (rng.random((tiles, tiles)) < 0.28).astype(np.float32) * rng.uniform(5.0, 13.0, (tiles, tiles)).astype(np.float32)
    dv = tile_v[ty_idx, tx_idx]
    db = tile_buff[ty_idx, tx_idx]

    # Outer tile joint + inner 2x2 sub-grid groove (matches #06 & #14!)
    edge_d = np.minimum(np.minimum(lx, 1.0 - lx), np.minimum(ly, 1.0 - ly))
    sub_d = np.minimum(np.abs(lx - 0.5), np.abs(ly - 0.5))
    grout = np.clip(1.0 - edge_d / 0.036, 0.0, 1.0)
    sub_groove = np.clip(1.0 - sub_d / 0.022, 0.0, 1.0) * 0.65
    bevel = np.clip(1.0 - edge_d / 0.085, 0.0, 1.0)

    # Subtle sunlit grass/moss hint inside occasional tile joints
    moss = np.clip(grout + sub_groove * 0.4, 0, 1) * np.clip((macro - 0.55) * 2.8, 0.0, 1.0)

    base = (204.0, 200.0, 190.0)
    rgb = np.zeros((size, size, 3), dtype=np.float32)
    rgb[..., 0] = base[0] + dv + db * 0.9 + (macro - 0.5) * 16.0 + (fine - 0.5) * 14.0 + speck * 6.0
    rgb[..., 1] = base[1] + dv + db * 0.55 + (macro - 0.5) * 15.0 + (fine - 0.5) * 13.0 + speck * 5.5
    rgb[..., 2] = base[2] + dv - db * 0.55 + (macro - 0.5) * 14.0 + (fine - 0.5) * 12.0 + speck * 5.0

    shade = bevel * 10.0 + sub_groove * 22.0 + grout * 48.0
    rgb -= shade[..., None]
    rgb[..., 0] -= moss * 12.0
    rgb[..., 1] += moss * 12.0
    rgb[..., 2] -= moss * 20.0

    Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8), mode="RGB").save(out_albedo, quality=90, optimize=True)

    h = 0.65 + (fine - 0.5) * 0.10 + speck * 0.04 - bevel * 0.14 - sub_groove * 0.26 - grout * 0.50
    height_to_normal(h, strength=3.2).save(out_norm, quality=88, optimize=True)

    rough = 0.85 + (fine - 0.5) * 0.08 + grout * 0.12
    save_roughness(np.clip(rough, 0.74, 0.97), out_rough)
    print("Generated courtyard stone tile PBR:", os.path.basename(out_albedo))


def make_red_brick_paver(out_albedo, out_norm, out_rough, size=1024, seed=404):
    """Realistic sunlit interlocking terracotta campus brick walkway."""
    rng = np.random.default_rng(seed)
    rows, cols = 16, 8
    rh, cw = size // rows, size // cols
    fine = periodic_fbm(size, [(48, 0.5), (128, 0.5)], seed=seed)
    macro = periodic_fbm(size, [(4, 0.5), (8, 0.5)], seed=seed + 5)
    speck = np.clip(rng.normal(0, 1, (size, size)).astype(np.float32), -2.5, 2.5) / 2.5

    yy, xx = np.mgrid[0:size, 0:size]
    ry = yy // rh
    x_shift = (xx + (ry % 2) * (cw // 2)) % size
    cx_idx = x_shift // cw
    lx = (x_shift % cw) / float(cw)
    ly = (yy % rh) / float(rh)

    brick_var = rng.uniform(-12.0, 12.0, (rows, cols)).astype(np.float32)
    brick_hue = rng.uniform(-7.0, 7.0, (rows, cols)).astype(np.float32)
    bv = brick_var[ry, cx_idx]
    bh = brick_hue[ry, cx_idx]

    edge_x = np.minimum(lx, 1.0 - lx)
    edge_y = np.minimum(ly, 1.0 - ly)
    grout = np.maximum(np.clip(1.0 - edge_x / 0.04, 0, 1), np.clip(1.0 - edge_y / 0.07, 0, 1))
    bevel = np.maximum(np.clip(1.0 - edge_x / 0.09, 0, 1), np.clip(1.0 - edge_y / 0.15, 0, 1))

    # Sunlit warm terracotta (not dark brown!)
    rgb = np.zeros((size, size, 3), dtype=np.float32)
    rgb[..., 0] = 204.0 + bv + bh + (macro - 0.5) * 14.0 + (fine - 0.5) * 12.0 + speck * 5.0
    rgb[..., 1] = 152.0 + bv * 0.8 - bh * 0.3 + (macro - 0.5) * 12.0 + (fine - 0.5) * 10.0 + speck * 4.0
    rgb[..., 2] = 136.0 + bv * 0.7 - bh * 0.5 + (macro - 0.5) * 11.0 + (fine - 0.5) * 9.0 + speck * 4.0

    # Sand mortar in joints
    mortar = np.array([186.0, 182.0, 174.0], dtype=np.float32)
    rgb = rgb * (1.0 - grout[..., None]) + mortar * grout[..., None]
    rgb -= bevel[..., None] * 12.0 * (1.0 - grout[..., None])

    Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8), mode="RGB").save(out_albedo, quality=90, optimize=True)
    h = 0.65 + (fine - 0.5) * 0.08 - bevel * 0.16 - grout * 0.45
    height_to_normal(h, strength=3.0).save(out_norm, quality=88, optimize=True)
    rough = 0.86 + (fine - 0.5) * 0.06 + grout * 0.10
    save_roughness(np.clip(rough, 0.78, 0.97), out_rough)
    print("Generated red brick paver PBR:", os.path.basename(out_albedo))


def make_terrazzo_diamond(out_albedo, out_norm, out_rough, size=1024, seed=505):
    """
    Seamless sunlit two-tone diamond-patterned concrete paving for the Willow Causeway
    (matches real photos #44, #47, #48 — clean light-grey & warm-grey geometric triangles/diamonds
    with authentic broom-finish aggregate and crisp inlaid joints, ZERO seam glitches!).
    """
    rng = np.random.default_rng(seed)
    macro = periodic_fbm(size, [(4, 0.5), (8, 0.5)], seed=seed)
    fine = periodic_fbm(size, [(64, 0.5), (160, 0.5)], seed=seed + 19)
    speck = np.clip(rng.normal(0, 1, (size, size)).astype(np.float32), -2.5, 2.5) / 2.5

    yy, xx = np.mgrid[0:size, 0:size]
    # Periodic 2x2 diamond lattice in [0, 2)
    u = (xx / float(size)) * 2.0
    v = (yy / float(size)) * 2.0
    # Diamond distance from nearest lattice vertex (integer or half-integer)
    du = np.abs((u % 1.0) - 0.5)
    dv = np.abs((v % 1.0) - 0.5)
    d_sum = du + dv  # <= 0.5 is inside center diamond, > 0.5 is outer triangles

    is_diamond = (d_sum < 0.5).astype(np.float32)
    # Distance to the diagonal inlaid strip (d_sum == 0.5) and outer square edge
    d_diag = np.abs(d_sum - 0.5)
    d_sq = np.minimum(np.minimum(u % 1.0, 1.0 - (u % 1.0)), np.minimum(v % 1.0, 1.0 - (v % 1.0)))
    joint = np.maximum(np.clip(1.0 - d_diag / 0.012, 0, 1), np.clip(1.0 - d_sq / 0.010, 0, 1))

    # Light sunlit silver-grey diamonds + slightly warmer stone-grey outer fields (exact #48 look!)
    light_col = np.array([216.0, 215.0, 208.0], dtype=np.float32)
    mid_col = np.array([192.0, 189.0, 182.0], dtype=np.float32)
    rgb = light_col * is_diamond[..., None] + mid_col * (1.0 - is_diamond[..., None])

    rgb += ((macro - 0.5) * 14.0 + (fine - 0.5) * 14.0 + speck * 7.0)[..., None]
    rgb -= joint[..., None] * 36.0

    Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8), mode="RGB").save(out_albedo, quality=90, optimize=True)
    h = 0.60 + (fine - 0.5) * 0.14 + speck * 0.05 - joint * 0.36
    height_to_normal(h, strength=2.6).save(out_norm, quality=88, optimize=True)
    rough = 0.85 + (fine - 0.5) * 0.07 + joint * 0.10
    save_roughness(np.clip(rough, 0.76, 0.96), out_rough)
    print("Generated willow diamond concrete PBR:", os.path.basename(out_albedo))


def make_grass_block_paver(out_albedo, out_norm, size=1024, painted_white=False, seed=606):
    """
    Realistic hollow concrete grass-block pavers (matches #75 white-painted south-shore blocks
    and #02 natural grey grass-block shoulders along Dongpo east path & willow causeway).
    """
    rng = np.random.default_rng(seed)
    cells = 8
    step = size // cells
    macro = periodic_fbm(size, [(4, 0.5), (8, 0.5)], seed=seed)
    fine = periodic_fbm(size, [(64, 0.5), (128, 0.5)], seed=seed + 9)
    speck = np.clip(rng.normal(0, 1, (size, size)).astype(np.float32), -2.5, 2.5) / 2.5

    yy, xx = np.mgrid[0:size, 0:size]
    lx = (xx % step) / float(step)
    ly = (yy % step) / float(step)

    # 2x2 rectangular holes per concrete block (classic 田-shaped paver from photo #75!)
    in_hole_x = ((lx > 0.14) & (lx < 0.43)) | ((lx > 0.57) & (lx < 0.86))
    in_hole_y = ((ly > 0.14) & (ly < 0.43)) | ((ly > 0.57) & (ly < 0.86))
    hole = (in_hole_x & in_hole_y).astype(np.float32)

    # Smooth hole edges slightly for bevel
    hole_im = Image.fromarray((hole * 255).astype(np.uint8), mode="L").filter(ImageFilter.GaussianBlur(3.2))
    hole_s = np.asarray(hole_im, dtype=np.float32) / 255.0

    edge_d = np.minimum(np.minimum(lx, 1.0 - lx), np.minimum(ly, 1.0 - ly))
    grout = np.clip(1.0 - edge_d / 0.03, 0, 1)

    if painted_white:
        stone = np.array([228.0, 228.0, 222.0], dtype=np.float32)
        pocket = np.array([124.0, 146.0, 102.0], dtype=np.float32)
    else:
        stone = np.array([196.0, 194.0, 186.0], dtype=np.float32)
        pocket = np.array([138.0, 148.0, 114.0], dtype=np.float32)

    rgb = stone * (1.0 - hole_s[..., None]) + pocket * hole_s[..., None]
    rgb += ((macro - 0.5) * 16.0 + (fine - 0.5) * 14.0 + speck * 6.5)[..., None]
    rgb -= grout[..., None] * 34.0 * (1.0 - hole_s[..., None])

    Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8), mode="RGB").save(out_albedo, quality=90, optimize=True)
    h = 0.72 * (1.0 - hole_s) + 0.18 * hole_s + (fine - 0.5) * 0.08 - grout * 0.28
    height_to_normal(h, strength=3.4).save(out_norm, quality=88, optimize=True)
    print("Generated grass-block PBR:", os.path.basename(out_albedo))


def make_road_curb(out_albedo, out_norm, size=512, seed=707):
    """Segmented granite/concrete campus road curbstones (matches DJI_0436_f2)."""
    rng = np.random.default_rng(seed)
    fine = periodic_fbm(size, [(32, 0.5), (96, 0.5)], seed=seed)
    speck = np.clip(rng.normal(0, 1, (size, size)).astype(np.float32), -2.5, 2.5) / 2.5
    yy, xx = np.mgrid[0:size, 0:size]
    step = size // 4
    dx = np.minimum(xx % step, step - (xx % step))
    joint = np.clip(1.0 - dx / 3.0, 0, 1)
    seg_var = rng.uniform(-7.0, 7.0, 4).astype(np.float32)[xx // step]

    # Top edge brighter, bottom slightly weathered
    v_grad = (1.0 - yy / float(size)) * 12.0
    base = np.array([196.0, 195.0, 189.0], dtype=np.float32)
    rgb = base + (seg_var + v_grad + (fine - 0.5) * 14.0 + speck * 5.0 - joint * 40.0)[..., None]
    Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8), mode="RGB").save(out_albedo, quality=90, optimize=True)
    h = 0.65 + (fine - 0.5) * 0.10 - joint * 0.45
    height_to_normal(h, strength=3.0).save(out_norm, quality=88, optimize=True)
    print("Generated road curb PBR:", os.path.basename(out_albedo))


if __name__ == "__main__":
    # 1. Core campus concrete road (panels=2 -> 3m x 3m slabs matching real 6m UV repeat across all 9 regions!)
    make_campus_concrete(
        os.path.join(COR, "concrete_slab.jpg"),
        os.path.join(COR, "concrete_slab_normal.jpg"),
        os.path.join(COR, "concrete_slab_roughness.jpg"),
        size=1024, panels=2, base_rgb=(212, 210, 202), wear_strength=1.0, seed=101,
    )
    # 2. Sports plaza clean poured concrete (panels=2)
    make_campus_concrete(
        os.path.join(SPT, "concrete_clean.jpg"),
        os.path.join(SPT, "concrete_clean_normal.jpg"),
        os.path.join(SPT, "concrete_clean_roughness.jpg"),
        size=1024, panels=2, base_rgb=(218, 216, 210), wear_strength=0.72, seed=155,
    )
    # 3. Embossed campus sidewalk tiles (8x8 -> 37cm tiles)
    make_embossed_sidewalk_tile(
        os.path.join(DRM, "grey_sidewalk_tile.jpg"),
        os.path.join(DRM, "grey_sidewalk_tile_normal.jpg"),
        os.path.join(DRM, "grey_sidewalk_tile_roughness.jpg"),
        size=1024, tiles=8, seed=202,
    )
    # 4. Dongpo & Bianzhou heritage courtyard square stone tiles
    make_courtyard_stone_tile(
        os.path.join(LAK, "courtyard_stone_tile.jpg"),
        os.path.join(LAK, "courtyard_stone_tile_normal.jpg"),
        os.path.join(LAK, "courtyard_stone_tile_roughness.jpg"),
        size=1024, tiles=8, seed=303,
    )
    # 5. Sunlit terracotta red brick walkway pavers
    make_red_brick_paver(
        os.path.join(COR, "red_brick_paver.jpg"),
        os.path.join(COR, "red_brick_paver_normal.jpg"),
        os.path.join(COR, "red_brick_paver_roughness.jpg"),
        size=1024, seed=404,
    )
    # 6. Willow causeway two-tone diamond concrete
    make_terrazzo_diamond(
        os.path.join(LAK, "terrazzo_diamond.jpg"),
        os.path.join(LAK, "terrazzo_diamond_normal.jpg"),
        os.path.join(LAK, "terrazzo_diamond_roughness.jpg"),
        size=1024, seed=505,
    )
    # 7. Grass-block pavers (natural stone + white painted south-shore)
    make_grass_block_paver(
        os.path.join(DRM, "grass_block_paver.jpg"),
        os.path.join(DRM, "grass_block_paver_normal.jpg"),
        size=1024, painted_white=False, seed=606,
    )
    make_grass_block_paver(
        os.path.join(LAK, "grass_block_white.jpg"),
        os.path.join(LAK, "grass_block_white_normal.jpg"),
        size=1024, painted_white=True, seed=616,
    )
    # 8. Segmented campus road curbstones
    make_road_curb(
        os.path.join(COR, "road_curb_stone.jpg"),
        os.path.join(COR, "road_curb_stone_normal.jpg"),
        size=512, seed=707,
    )
    # Update compact 512px PNG fallbacks so any legacy reference is also upgraded and lightweight
    for jpg_p in [
        os.path.join(COR, "concrete_slab.jpg"),
        os.path.join(SPT, "concrete_clean.jpg"),
        os.path.join(DRM, "grey_sidewalk_tile.jpg"),
        os.path.join(COR, "red_brick_paver.jpg"),
        os.path.join(LAK, "terrazzo_diamond.jpg"),
        os.path.join(DRM, "grass_block_paver.jpg"),
        os.path.join(LAK, "grass_block_white.jpg"),
    ]:
        Image.open(jpg_p).resize((512, 512), Image.Resampling.LANCZOS).save(
            jpg_p[:-4] + ".png", optimize=True
        )
    print("ALL CAMPUS ROAD PBR TEXTURES GENERATED!")
