# tools/scene/assets/lake/make_textures.py
# 生成小树林、东坡湖、荷花池、三座亭子、东坡亭、扁舟亭、东坡桥的高清阳光贴图
# 严格遵循阳光人眼自然取色原则（拒绝阴天灰黑/死暗色调）
import os
import math
import random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = os.path.dirname(os.path.abspath(__file__))

def get_font(size, bold=False, serif=False):
    candidates = []
    if serif:
        candidates += [
            "C:/Windows/Fonts/stxingka.ttf",
            "C:/Windows/Fonts/simkai.ttf",
            "C:/Windows/Fonts/simsun.ttc",
            "C:/Windows/Fonts/msyhbd.ttc",
        ]
    elif bold:
        candidates += [
            "C:/Windows/Fonts/msyhbd.ttc",
            "C:/Windows/Fonts/simhei.ttf",
            "C:/Windows/Fonts/msyh.ttc",
        ]
    else:
        candidates += [
            "C:/Windows/Fonts/msyh.ttc",
            "C:/Windows/Fonts/simhei.ttf",
            "C:/Windows/Fonts/simsun.ttc",
        ]
    for p in candidates:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()

def save(img, name):
    p = os.path.join(OUT, name)
    img.convert("RGB").save(p, "PNG", optimize=True)
    print(f"  wrote {name} ({img.width}x{img.height})")

def save_rgba(img, name):
    p = os.path.join(OUT, name)
    img.convert("RGBA").save(p, "PNG", optimize=True)
    print(f"  wrote {name} ({img.width}x{img.height} RGBA)")

def add_noise(img, amount=8, seed=1):
    rng = random.Random(seed)
    px = img.load()
    w, h = img.size
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            d = rng.randint(-amount, amount)
            px[x, y] = (
                max(0, min(255, r + d)),
                max(0, min(255, g + d)),
                max(0, min(255, b + d)),
            )
    return img

# 1. 小树林 & 教学楼西侧林地地面（林荫自然草土斑驳 + 柔和暖土与落叶，1:1 匹配实拍）
def make_grove_earth():
    w, h = 512, 512
    img = Image.new("RGB", (w, h), (168, 162, 134))
    dr = ImageDraw.Draw(img)
    rng = random.Random(101)
    # 大块柔和林下土色与青绿草斑交融（3x3 环绕无缝）
    for _ in range(130):
        cx, cy = rng.randint(0, w - 1), rng.randint(0, h - 1)
        rx, ry = rng.randint(28, 86), rng.randint(22, 68)
        col = rng.choice([
            (132, 162, 100), (144, 172, 108), (118, 150, 88),
            (178, 164, 138), (166, 154, 130), (154, 164, 116),
        ])
        for ox in (-w, 0, w):
            for oy in (-h, 0, h):
                dr.ellipse((cx - rx + ox, cy - ry + oy, cx + rx + ox, cy + ry + oy), fill=col)
    img = img.filter(ImageFilter.GaussianBlur(12))
    dr = ImageDraw.Draw(img)
    # 细碎小草簇与暖黄落叶
    for _ in range(650):
        x, y = rng.randint(0, w - 1), rng.randint(0, h - 1)
        r = rng.randint(2, 5)
        col = rng.choice([
            (116, 152, 82), (138, 170, 96), (168, 142, 102),
            (184, 158, 114), (104, 138, 74), (152, 134, 98),
        ])
        dr.ellipse((x - r, y - max(1, r // 2), x + r, y + max(1, r // 2)), fill=col)
    add_noise(img, 8, 102)
    save(img, "grove_earth.png")

# 1B. 阳光自然林荫草坪（带细碎草丝与柔和斑驳土底，告别纯色塑料绿）
def make_woodland_grass():
    w, h = 512, 512
    img = Image.new("RGB", (w, h), (126, 164, 94))
    dr = ImageDraw.Draw(img)
    rng = random.Random(109)
    for _ in range(110):
        cx, cy = rng.randint(0, w - 1), rng.randint(0, h - 1)
        rx, ry = rng.randint(26, 82), rng.randint(22, 68)
        col = rng.choice([
            (116, 156, 86), (138, 174, 102), (148, 168, 106),
            (122, 160, 90), (156, 156, 114),
        ])
        for ox in (-w, 0, w):
            for oy in (-h, 0, h):
                dr.ellipse((cx - rx + ox, cy - ry + oy, cx + rx + ox, cy + ry + oy), fill=col)
    img = img.filter(ImageFilter.GaussianBlur(10))
    dr = ImageDraw.Draw(img)
    for _ in range(900):
        x, y = rng.randint(0, w - 1), rng.randint(0, h - 1)
        l = rng.randint(4, 9)
        dx = rng.randint(-3, 3)
        col = rng.choice([(106, 148, 78), (144, 180, 104), (130, 168, 96), (158, 162, 106)])
        dr.line((x, y, x + dx, y - l), fill=col, width=1)
    add_noise(img, 7, 110)
    save(img, "woodland_grass.png")

# 1C. 挡土墙暖陶红/红砖压顶石板（楼梯南侧下框林地挡土墙实拍压顶材质！）
def make_retaining_cap_red():
    w, h = 512, 256
    img = Image.new("RGB", (w, h), (186, 116, 100))
    dr = ImageDraw.Draw(img)
    rng = random.Random(115)
    # 沿长度方向分块砖石压顶接缝 + 阳光暖陶微风化纹理
    for x in range(0, w, 64):
        v = rng.randint(-10, 10)
        col = (188 + v, 118 + v // 2, 102 + v // 2)
        dr.rectangle((x + 2, 0, x + 62, h), fill=col)
        dr.line((x, 0, x, h), fill=(142, 92, 82), width=3)
    for _ in range(90):
        cx, cy = rng.randint(0, w - 1), rng.randint(0, h - 1)
        rx, ry = rng.randint(10, 34), rng.randint(6, 20)
        col = rng.choice([(174, 108, 94), (198, 128, 110), (166, 112, 98)])
        dr.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=col)
    img = img.filter(ImageFilter.GaussianBlur(2))
    add_noise(img, 8, 116)
    save(img, "retaining_cap_red.png")

# 2. 小树林鹅卵石小径
def make_pebble_path():
    w, h = 512, 512
    img = Image.new("RGB", (w, h), (162, 161, 154))
    dr = ImageDraw.Draw(img)
    rng = random.Random(201)
    # 密铺圆润鹅卵石
    for gy in range(0, h, 24):
        for gx in range(0, w, 24):
            cx = gx + rng.randint(4, 20)
            cy = gy + rng.randint(4, 20)
            rx = rng.randint(5, 10)
            ry = rng.randint(4, 8)
            col = rng.choice([
                (206, 192, 164), (194, 174, 138), (218, 212, 200),
                (176, 174, 166), (186, 162, 128), (156, 158, 150),
                (212, 198, 174),
            ])
            for ox in (-w, 0, w):
                for oy in (-h, 0, h):
                    dr.ellipse((cx - rx + ox, cy - ry + oy, cx + rx + ox, cy + ry + oy),
                               fill=col, outline=(128, 128, 122), width=1)
    add_noise(img, 6, 202)
    save(img, "pebble_path.png")

# 3. 小树林六角水泥砖（带浅绿苔缝）
def make_hex_pavers():
    w, h = 512, 512
    img = Image.new("RGB", (w, h), (118, 132, 102))
    dr = ImageDraw.Draw(img)
    rng = random.Random(301)
    R = 32
    dx = R * 1.5
    dy = R * math.sqrt(3)
    cols = int(w / dx) + 3
    rows = int(h / dy) + 3
    for r in range(-1, rows):
        for c in range(-1, cols):
            cx = c * dx
            cy = r * dy + (dy / 2 if c % 2 else 0)
            pts = []
            for k in range(6):
                ang = k * math.pi / 3
                pts.append((cx + (R - 2.2) * math.cos(ang), cy + (R - 2.2) * math.sin(ang)))
            v = rng.randint(-10, 10)
            base = (196 + v, 196 + v, 190 + v)
            if rng.random() < 0.06:
                base = (198, 148, 134)  # 偶尔一块红砖，贴合实拍
            dr.polygon(pts, fill=base, outline=(142, 146, 134))
    add_noise(img, 6, 302)
    save(img, "hex_pavers.png")

# 4. 柳堤标志性灰红几何三角/菱形拼花水磨石路面
def make_terrazzo_diamond():
    w, h = 512, 512
    img = Image.new("RGB", (w, h), (186, 184, 178))
    dr = ImageDraw.Draw(img)
    # 大块不规则几何三角形交错（浅灰、暖米灰、淡藕紫灰）
    c_light = (202, 202, 196)
    c_mid   = (176, 174, 168)
    c_mauve = (176, 162, 162)
    # 每 256px 重复一单元
    for oy in (0, 256):
        for ox in (0, 256):
            dr.polygon([(ox, oy), (ox + 180, oy), (ox + 90, oy + 140)], fill=c_light)
            dr.polygon([(ox + 180, oy), (ox + 256, oy), (ox + 256, oy + 128), (ox + 90, oy + 140)], fill=c_mauve)
            dr.polygon([(ox, oy), (ox + 90, oy + 140), (ox, oy + 256)], fill=c_mid)
            dr.polygon([(ox + 90, oy + 140), (ox + 256, oy + 128), (ox + 170, oy + 256), (ox, oy + 256)], fill=c_light)
            dr.polygon([(ox + 256, oy + 128), (ox + 256, oy + 256), (ox + 170, oy + 256)], fill=c_mid)
            # 细铜条分隔缝
            for seg in [
                [(ox, oy), (ox + 90, oy + 140)],
                [(ox + 180, oy), (ox + 90, oy + 140)],
                [(ox + 90, oy + 140), (ox + 256, oy + 128)],
                [(ox + 90, oy + 140), (ox, oy + 256)],
                [(ox + 256, oy + 128), (ox + 170, oy + 256)],
            ]:
                dr.line(seg, fill=(142, 140, 136), width=2)
    add_noise(img, 9, 401)
    save(img, "terrazzo_diamond.png")

# 5. 真实咬合毛石挡土墙（无缝 Voronoi 乱石块 + 暖灰白勾缝，1:1 复刻环湖路东侧毛石挡土墙！）
def make_rubble_wall():
    w, h = 512, 512
    rng = random.Random(505)
    # 8x8 抖动网格生成紧密咬合的自然不规则多边形毛石（暖褐花岗岩、冷灰青石、浅米石混砌）
    nx, ny = 8, 7
    cw, ch = w / nx, h / ny
    seeds = []
    palette = [
        (168, 156, 140), (142, 138, 132), (182, 168, 148),
        (128, 126, 122), (158, 142, 124), (174, 170, 162),
        (146, 134, 118), (162, 158, 150), (134, 130, 124),
        (188, 178, 160),
    ]
    for gy in range(ny):
        for gx in range(nx):
            sx = (gx + 0.18 + rng.random() * 0.64) * cw
            sy = (gy + 0.18 + rng.random() * 0.64) * ch
            col = rng.choice(palette)
            # 每块石头独立的微倾斜明暗梯度，增加立体石面质感
            gx_s = rng.uniform(-0.18, 0.18)
            gy_s = rng.uniform(-0.22, 0.10)
            seeds.append((sx, sy, col, gx_s, gy_s))

    # 在 256x256 上算平滑无缝 Voronoi，再双三次放大并加石面微噪点（极快且超逼真）
    S = 256
    scale = S / w
    s_seeds = [(sx * scale, sy * scale, col, gx_s, gy_s) for (sx, sy, col, gx_s, gy_s) in seeds]
    img_s = Image.new("RGB", (S, S))
    px = img_s.load()
    mortar_col = (188, 186, 178)  # 实拍亮灰水泥勾缝！
    edge_shadow = (106, 104, 98)

    for y in range(S):
        for x in range(S):
            d1 = 1e9
            d2 = 1e9
            best = None
            bdx = bdy = 0.0
            for (sx, sy, col, gx_s, gy_s) in s_seeds:
                dx = x - sx
                if dx > S * 0.5: dx -= S
                elif dx < -S * 0.5: dx += S
                dy = y - sy
                if dy > S * 0.5: dy -= S
                elif dy < -S * 0.5: dy += S
                # 轻微拉扁使石块呈自然横向砌筑比例
                dist = math.hypot(dx * 0.88, dy * 1.12)
                if dist < d1:
                    d2 = d1
                    d1 = dist
                    best = (col, gx_s, gy_s)
                    bdx, bdy = dx, dy
                elif dist < d2:
                    d2 = dist
            gap = d2 - d1
            if gap < 2.1:
                px[x, y] = mortar_col
            elif gap < 3.2:
                # 勾缝边缘柔和阴影勾勒立体感
                t = (gap - 2.1) / 1.1
                r = int(edge_shadow[0] * (1 - t) + best[0][0] * t)
                g = int(edge_shadow[1] * (1 - t) + best[0][1] * t)
                b = int(edge_shadow[2] * (1 - t) + best[0][2] * t)
                px[x, y] = (r, g, b)
            else:
                col, gx_s, gy_s = best
                shade = 1.0 + (bdx * gx_s + bdy * gy_s) * 0.032
                px[x, y] = (
                    max(0, min(255, int(col[0] * shade))),
                    max(0, min(255, int(col[1] * shade))),
                    max(0, min(255, int(col[2] * shade))),
                )

    img = img_s.resize((w, h), Image.Resampling.BICUBIC)
    add_noise(img, 9, 506)
    save(img, "rubble_wall.png")

# 6. 砖石护岸墙（东坡湖砖砌驳岸）
def make_brick_revetment():
    w, h = 512, 512
    img = Image.new("RGB", (w, h), (144, 142, 136))
    dr = ImageDraw.Draw(img)
    rng = random.Random(601)
    bh = 24
    bw = 52
    for row in range(0, h // bh + 2):
        y = row * bh
        off = (bw // 2) if (row % 2) else 0
        for col in range(-1, w // bw + 2):
            x = col * bw + off
            tone = rng.choice([
                (156, 146, 136), (146, 142, 136), (166, 150, 136),
                (138, 136, 132), (162, 144, 130),
            ])
            # 靠近底部（贴水面）略带柔和青苔感
            if y > h * 0.65:
                tone = (int(tone[0] * 0.92), int(tone[1] * 0.98), int(tone[2] * 0.88))
            dr.rectangle((x + 2, y + 2, x + bw - 2, y + bh - 2), fill=tone)
    add_noise(img, 6, 602)
    save(img, "brick_revetment.png")

# 7. 马赛克方形花池柱贴面
def make_mosaic_pier():
    w, h = 256, 256
    img = Image.new("RGB", (w, h), (176, 182, 178))
    dr = ImageDraw.Draw(img)
    rng = random.Random(701)
    s = 16
    for y in range(0, h, s):
        for x in range(0, w, s):
            c = rng.choice([
                (222, 228, 224), (212, 222, 218), (196, 212, 206),
                (228, 232, 228), (186, 206, 198),
            ])
            dr.rectangle((x + 1, y + 1, x + s - 2, y + s - 2), fill=c)
    save(img, "mosaic_pier.png")

# 8. 阳光下的青碧东坡湖水纹（无缝细水波，彻底消除拼接网格感）
def make_dongpo_water():
    w, h = 512, 512
    img = Image.new("RGB", (w, h), (96, 152, 124))
    dr = ImageDraw.Draw(img)
    rng = random.Random(808)
    # 柔和无缝横向水波光影（全部 3x3 环绕绘制保证四边完全无缝）
    for _ in range(260):
        cx = rng.randint(0, w - 1)
        cy = rng.randint(0, h - 1)
        rx = rng.randint(24, 78)
        ry = rng.randint(4, 11)
        c = rng.choice([
            (92, 148, 120), (102, 158, 130), (94, 150, 123),
            (105, 162, 134), (90, 146, 118),
        ])
        for ox in (-w, 0, w):
            for oy in (-h, 0, h):
                dr.ellipse((cx - rx + ox, cy - ry + oy, cx + rx + ox, cy + ry + oy), fill=c)
    img = img.filter(ImageFilter.GaussianBlur(7))
    # 细腻阳光微粼横纹（低对比度，远看碧波粼粼、绝不显格子）
    dr = ImageDraw.Draw(img)
    for _ in range(180):
        x = rng.randint(0, w - 1)
        y = rng.randint(0, h - 1)
        ln = rng.randint(14, 42)
        c = rng.choice([(112, 168, 140), (88, 144, 116)])
        for ox in (-w, 0, w):
            dr.line([(x + ox, y), (x + ln + ox, y)], fill=c, width=1)
    img = img.filter(ImageFilter.GaussianBlur(1.4))
    save(img, "dongpo_water.png")

# 9. 沙坑细沙
def make_sand_pit():
    w, h = 512, 512
    img = Image.new("RGB", (w, h), (214, 200, 172))
    dr = ImageDraw.Draw(img)
    rng = random.Random(901)
    for _ in range(70):
        cx, cy = rng.randint(0, w), rng.randint(0, h)
        r = rng.randint(25, 65)
        c = rng.choice([(206, 192, 162), (222, 208, 180), (198, 188, 158)])
        dr.ellipse((cx - r, cy - r, cx + r, cy + r), fill=c)
    img = img.filter(ImageFilter.GaussianBlur(12))
    dr = ImageDraw.Draw(img)
    for _ in range(180):
        x, y = rng.randint(0, w - 1), rng.randint(0, h - 1)
        dr.ellipse((x - 3, y - 2, x + 3, y + 2), fill=rng.choice([(176, 156, 114), (144, 154, 108)]))
    add_noise(img, 7, 902)
    save(img, "sand_pit.png")

# 10. 同心圆黄/粉广场砖
def make_plaza_concentric_tile():
    w, h = 256, 256
    img = Image.new("RGB", (w, h), (216, 198, 150))
    dr = ImageDraw.Draw(img)
    s = 64
    for gy in range(0, h, s):
        for gx in range(0, w, s):
            dr.rectangle((gx + 1, gy + 1, gx + s - 2, gy + s - 2), fill=(218, 202, 156), outline=(168, 156, 126))
            cx, cy = gx + s // 2, gy + s // 2
            for rad in (24, 16, 8):
                dr.ellipse((cx - rad, cy - rad, cx + rad, cy + rad), outline=(188, 174, 134), width=2)
    save(img, "plaza_concentric_tile.png")

# 11. 东坡亭青灰筒瓦 + 底部绿琉璃瓦当檐边
def make_dongpo_roof_tile():
    w, h = 512, 512
    img = Image.new("RGB", (w, h), (138, 136, 132))
    dr = ImageDraw.Draw(img)
    cols = 16
    cw = w // cols
    for i in range(cols):
        x0 = i * cw
        # 瓦垄渐变（凸脊亮、凹槽略深，暖青灰带一点赤陶底韵）
        for dx in range(cw):
            t = math.sin(dx / cw * math.pi)
            r = int(116 + t * 52)
            g = int(112 + t * 44)
            b = int(108 + t * 38)
            dr.line([(x0 + dx, 0), (x0 + dx, h - 42)], fill=(r, g, b))
        # 横向瓦片搭接纹
        for y in range(28, h - 42, 32):
            dr.line([(x0, y), (x0 + cw, y)], fill=(96, 94, 90), width=2)
        # 底部翠绿琉璃瓦当/滴水
        dr.rectangle((x0, h - 42, x0 + cw, h), fill=(72, 142, 102))
        dr.ellipse((x0 + 3, h - 36, x0 + cw - 3, h - 6), fill=(88, 166, 118), outline=(56, 114, 82), width=2)
    add_noise(img, 5, 1101)
    save(img, "dongpo_roof_tile.png")

# 12. 东坡亭白色灰塑双龙戏珠正脊
def make_dongpo_ridge_relief():
    w, h = 1024, 160
    img = Image.new("RGB", (w, h), (222, 224, 222))
    dr = ImageDraw.Draw(img)
    # 上下灰塑线脚框
    dr.rectangle((8, 16, w - 8, h - 12), fill=(214, 218, 216), outline=(168, 174, 172), width=4)
    dr.rectangle((24, 34, w - 24, h - 26), fill=(202, 206, 206), outline=(156, 162, 162), width=3)
    # 中心宝珠
    cx, cy = w // 2, h // 2
    dr.ellipse((cx - 26, cy - 26, cx + 26, cy + 26), fill=(238, 240, 236), outline=(146, 152, 150), width=3)
    # 左右对称灰塑卷草游龙纹
    for side in (-1, 1):
        for k in range(6):
            x = cx + side * (62 + k * 70)
            y = cy + (10 if k % 2 == 0 else -10)
            dr.arc((x - 36, y - 28, x + 36, y + 28), 0, 270, fill=(242, 244, 242), width=8)
            dr.arc((x - 32, y - 24, x + 32, y + 24), 20, 250, fill=(166, 172, 170), width=3)
    # 两端翘尾卷草
    for ex in (48, w - 48):
        dr.ellipse((ex - 28, 10, ex + 28, 72), fill=(232, 234, 232), outline=(156, 162, 160), width=3)
    save(img, "dongpo_ridge_relief.png")

# 13. 东坡亭砖红镂空龟背花窗
def make_dongpo_lattice_win():
    w, h = 512, 512
    img = Image.new("RGB", (w, h), (84, 78, 72))
    dr = ImageDraw.Draw(img)
    red = (182, 110, 86)
    hi  = (204, 134, 108)
    dr.rectangle((0, 0, w - 1, h - 1), outline=red, width=22)
    step = 64
    for y in range(32, h, step):
        for x in range(32, w, step):
            # 镂空菱格与四叶海棠纹
            dr.polygon([(x, y - 26), (x + 26, y), (x, y + 26), (x - 26, y)], outline=red, width=8)
            dr.ellipse((x - 14, y - 14, x + 14, y + 14), outline=hi, width=5)
            dr.line([(x - 32, y), (x + 32, y)], fill=red, width=5)
            dr.line([(x, y - 32), (x, y + 32)], fill=red, width=5)
    save(img, "dongpo_lattice_win.png")

# 14. 东坡亭清代石碑
def make_dongpo_stele():
    w, h = 256, 512
    img = Image.new("RGB", (w, h), (138, 150, 146))
    dr = ImageDraw.Draw(img)
    dr.rectangle((8, 8, w - 8, h - 8), outline=(108, 118, 114), width=4)
    f = get_font(16, serif=True)
    cols = [
        "东坡亭碑记合浦古郡",
        "苏文忠公昔年迁谪廉州",
        "寓居清乐轩讲学赋诗",
        "后人仰其风节建亭纪念",
        "荷风拂柳碧水环绕书声",
        "历代重修古韵长存绵延",
    ]
    for ci, txt in enumerate(cols):
        x = w - 34 - ci * 36
        for ri, ch in enumerate(txt):
            dr.text((x, 28 + ri * 38), ch, fill=(198, 208, 202), font=f)
    add_noise(img, 6, 1401)
    save(img, "dongpo_stele.png")

# 15. 东坡亭匾额
def make_dongpo_plaque():
    w, h = 512, 220
    img = Image.new("RGB", (w, h), (68, 62, 58))
    dr = ImageDraw.Draw(img)
    dr.rectangle((10, 10, w - 10, h - 10), outline=(198, 162, 92), width=6)
    dr.rectangle((22, 22, w - 22, h - 22), outline=(168, 134, 72), width=2)
    f = get_font(104, serif=True)
    dr.text((92, 48), "東坡亭", fill=(236, 198, 108), font=f)
    save(img, "dongpo_plaque.png")

# 16. 扁舟亭暖鹅黄复古墙面 & 灰瓦屋顶 & 匾额 & 绿木门窗
def make_bianzhou_textures():
    w, h = 512, 512
    img = Image.new("RGB", (w, h), (228, 208, 146))
    dr = ImageDraw.Draw(img)
    rng = random.Random(1601)
    # 柔和无缝暖鹅黄灰泥质感（避免过重斑驳色块）
    for _ in range(70):
        cx, cy = rng.randint(0, w), rng.randint(0, h)
        r = rng.randint(36, 96)
        c = rng.choice([(224, 204, 140), (232, 213, 154), (221, 201, 138)])
        for ox in (-w, 0, w):
            for oy in (-h, 0, h):
                dr.ellipse((cx - r + ox, cy - r + oy, cx + r + ox, cy + r + oy), fill=c)
    img = img.filter(ImageFilter.GaussianBlur(22))
    add_noise(img, 4, 1602)
    save(img, "bianzhou_wall.png")

    # 扁舟亭浅青灰瓦楞屋顶
    rf = Image.new("RGB", (512, 512), (168, 172, 174))
    dr = ImageDraw.Draw(rf)
    cols = 18
    cw = w // cols
    for i in range(cols):
        x0 = i * cw
        for dx in range(cw):
            t = math.sin(dx / cw * math.pi)
            v = int(148 + t * 38)
            dr.line([(x0 + dx, 0), (x0 + dx, h)], fill=(v, v + 3, v + 5))
        for y in range(44, h, 48):
            dr.line([(x0, y), (x0 + cw, y)], fill=(134, 138, 140), width=2)
    add_noise(rf, 4, 1603)
    save(rf, "bianzhou_roof_tile.png")

    # 匾额
    p = Image.new("RGB", (512, 200), (66, 62, 58))
    dr = ImageDraw.Draw(p)
    dr.rectangle((10, 10, 502, 190), outline=(218, 184, 104), width=5)
    f = get_font(96, serif=True)
    dr.text((104, 42), "扁舟亭", fill=(242, 212, 128), font=f)
    save(p, "bianzhou_plaque.png")

    # 绿木格双开门/窗
    d = Image.new("RGB", (512, 512), (62, 132, 104))
    dr = ImageDraw.Draw(d)
    dr.rectangle((8, 8, 504, 504), outline=(48, 104, 82), width=12)
    dr.line([(256, 8), (256, 504)], fill=(44, 96, 76), width=10)
    for side in (28, 274):
        # 上半玻璃格子
        for gy in range(36, 260, 56):
            for gx in range(side, side + 190, 64):
                dr.rectangle((gx + 4, gy + 4, gx + 58, gy + 50), fill=(96, 140, 132), outline=(52, 112, 88), width=4)
        # 下半门板框
        dr.rectangle((side + 8, 288, side + 196, 476), fill=(72, 146, 116), outline=(48, 104, 82), width=6)
    save(d, "bianzhou_green_door.png")

# 17. 三座亭子专属瓦面：荷风拂柳亭（暖橘红瓦）、田汉亭（金黄琉璃瓦）、音乐亭（青灰绿扇贝瓦）
def make_pavilion_roof_tiles():
    # 荷风拂柳亭暖赭黄琉璃筒瓦 + 翠绿檐口（严格对照实拍荷风拂柳亭）
    w, h = 512, 512
    img = Image.new("RGB", (w, h), (196, 158, 102))
    dr = ImageDraw.Draw(img)
    cw = 32
    for i in range(w // cw):
        x0 = i * cw
        for dx in range(cw):
            t = math.sin(dx / cw * math.pi)
            dr.line([(x0 + dx, 0), (x0 + dx, h - 42)],
                    fill=(int(156 + t * 56), int(128 + t * 48), int(84 + t * 34)))
        for y in range(28, h - 42, 30):
            dr.line([(x0, y), (x0 + cw, y)], fill=(128, 104, 70), width=2)
        # 底部翠绿琉璃檐口
        dr.rectangle((x0, h - 42, x0 + cw, h), fill=(62, 138, 102))
        dr.ellipse((x0 + 3, h - 36, x0 + cw - 3, h - 4), fill=(82, 166, 124), outline=(48, 108, 80), width=2)
    save(img, "hefeng_roof_tile.png")

    # 田汉亭金黄琉璃瓦
    img2 = Image.new("RGB", (w, h), (222, 162, 58))
    dr = ImageDraw.Draw(img2)
    for i in range(w // cw):
        x0 = i * cw
        for dx in range(cw):
            t = math.sin(dx / cw * math.pi)
            dr.line([(x0 + dx, 0), (x0 + dx, h)],
                    fill=(int(196 + t * 50), int(134 + t * 56), int(44 + t * 34)))
        for y in range(28, h, 30):
            dr.line([(x0, y), (x0 + cw, y)], fill=(166, 106, 36), width=2)
    save(img2, "tianhan_roof_tile.png")

    # 音乐亭青灰绿圆锥瓦
    img3 = Image.new("RGB", (w, h), (156, 174, 158))
    dr = ImageDraw.Draw(img3)
    for i in range(w // cw):
        x0 = i * cw
        for dx in range(cw):
            t = math.sin(dx / cw * math.pi)
            dr.line([(x0 + dx, 0), (x0 + dx, h)],
                    fill=(int(134 + t * 44), int(154 + t * 42), int(138 + t * 38)))
        for y in range(26, h, 28):
            dr.line([(x0, y), (x0 + cw, y)], fill=(116, 134, 120), width=2)
    save(img3, "music_roof_tile.png")

    # 音乐亭方形马赛克桌面
    m = Image.new("RGB", (512, 512), (206, 206, 198))
    dr = ImageDraw.Draw(m)
    rng = random.Random(1701)
    s = 24
    for y in range(0, 512, s):
        for x in range(0, 512, s):
            c = rng.choice([(218, 222, 214), (206, 214, 204), (222, 206, 198), (196, 206, 196)])
            dr.rectangle((x + 1, y + 1, x + s - 2, y + s - 2), fill=c)
    save(m, "music_mosaic_table.png")

# 18. 田汉亭匾额 & 田汉纪念碑
def make_tianhan_signs():
    img = Image.new("RGB", (512, 180), (112, 74, 62))
    dr = ImageDraw.Draw(img)
    dr.rounded_rectangle((12, 12, 500, 168), radius=18, fill=(104, 66, 56), outline=(182, 132, 86), width=5)
    f1 = get_font(76, bold=True)
    f2 = get_font(28, bold=False)
    dr.text((136, 26), "田汉亭", fill=(244, 238, 228), font=f1)
    dr.text((148, 118), "Tianhan Pavilion", fill=(232, 224, 212), font=f2)
    save(img, "tianhan_plaque.png")

    # 田汉石碑（浅灰石面竖排题字）
    st = Image.new("RGB", (512, 640), (188, 186, 180))
    dr = ImageDraw.Draw(st)
    dr.rectangle((16, 16, 496, 624), outline=(146, 144, 138), width=4)
    f_big = get_font(56, serif=True)
    f_sm  = get_font(26, serif=True)
    for i, ch in enumerate("一九六二年夏著名戏剧家"):
        dr.text((406, 42 + i * 44), ch, fill=(102, 100, 96), font=f_sm)
    for i, ch in enumerate("田汉到我校视察称誉我校为"):
        dr.text((356, 42 + i * 44), ch, fill=(102, 100, 96), font=f_sm)
    for i, ch in enumerate("青年读书求学的"):
        dr.text((240, 56 + i * 74), ch, fill=(76, 76, 74), font=f_big)
    for i, ch in enumerate("好去处"):
        dr.text((140, 56 + i * 78), ch, fill=(72, 72, 70), font=f_big)
    for i, ch in enumerate("一九九二年元月建"):
        dr.text((82, 240 + i * 40), ch, fill=(108, 106, 102), font=f_sm)
    add_noise(st, 6, 1801)
    save(st, "tianhan_stele.png")

# 19. 荷风拂柳亭匾额 & 两块绿色平安校园标牌 & 湖边警示牌
def make_hefeng_signs():
    img = Image.new("RGB", (512, 160), (76, 138, 96))
    dr = ImageDraw.Draw(img)
    dr.rectangle((8, 8, 504, 152), outline=(228, 240, 232), width=4)
    f1 = get_font(62, bold=True)
    f2 = get_font(24, bold=False)
    dr.text((92, 24), "荷风拂柳亭", fill=(242, 248, 242), font=f1)
    dr.text((132, 106), "Hefeng Fuliu Pavilion", fill=(228, 240, 230), font=f2)
    save(img, "hefeng_plaque.png")

    # 绿色安全标牌正面
    s1 = Image.new("RGB", (512, 640), (88, 134, 106))
    dr = ImageDraw.Draw(s1)
    dr.rectangle((14, 14, 498, 626), outline=(218, 234, 224), width=4)
    fb = get_font(64, bold=True)
    fs = get_font(30, bold=False)
    dr.text((64, 118), "加强安全教育", fill=(244, 248, 244), font=fb)
    dr.text((64, 224), "建设平安校园", fill=(244, 248, 244), font=fb)
    dr.text((68, 372), "Strengthen safety education", fill=(230, 240, 234), font=fs)
    dr.text((88, 424), "Building a Safe Campus", fill=(230, 240, 234), font=fs)
    save(s1, "hefeng_safety_sign.png")

    # 背面六不准
    s2 = Image.new("RGB", (512, 640), (76, 118, 92))
    dr = ImageDraw.Draw(s2)
    dr.rectangle((14, 14, 498, 626), outline=(204, 224, 212), width=4)
    dr.text((178, 54), "六不准", fill=(244, 248, 244), font=get_font(52, bold=True))
    lines = [
        "1. 不准私自下水游泳；",
        "2. 不准擅自与他人结伴游泳；",
        "3. 不准在无家长或老师带领下游泳；",
        "4. 不准到无安全设施水域游泳；",
        "5. 不准到不熟悉的水域游泳；",
        "6. 不准不熟悉水性擅自下水施救。",
    ]
    fm = get_font(26)
    for i, ln in enumerate(lines):
        dr.text((38, 152 + i * 62), ln, fill=(234, 242, 236), font=fm)
    save(s2, "hefeng_six_no.png")

    # 湖岸花池警示小牌
    w = Image.new("RGB", (512, 280), (68, 72, 74))
    dr = ImageDraw.Draw(w)
    dr.rectangle((10, 10, 502, 270), outline=(228, 226, 218), width=4)
    # 黄色警示三角
    dr.polygon([(82, 58), (38, 142), (126, 142)], fill=(238, 206, 72), outline=(60, 60, 60))
    dr.text((74, 82), "!", fill=(58, 56, 52), font=get_font(48, bold=True))
    dr.text((152, 54), "水深勿近，", fill=(246, 246, 242), font=get_font(48, bold=True))
    dr.text((152, 120), "保持安全距离！", fill=(246, 246, 242), font=get_font(46, bold=True))
    dr.text((52, 204), "文明观赏，勿在池边嬉闹  合师附中", fill=(214, 218, 214), font=get_font(26))
    save(w, "lake_warn_sign.png")

# 20. 东坡亭/苏轼木牌 + 自治区文保碑 + 文化长廊画卷 + 南岸红色主题雕塑底座 + 蓝导览牌
def make_dongpo_boards():
    # 东坡亭中英文简介牌
    b1 = Image.new("RGB", (512, 360), (118, 82, 72))
    dr = ImageDraw.Draw(b1)
    dr.rectangle((12, 12, 500, 348), outline=(232, 224, 214), width=4)
    dr.text((186, 28), "东坡亭", fill=(248, 244, 236), font=get_font(44, bold=True))
    dr.text((168, 80), "DONGPO PAVILION", fill=(232, 224, 216), font=get_font(22))
    body = [
        "东坡亭为区级文物保护单位，始建于北宋元符三年",
        "（公元1100年），大文豪苏东坡曾在此讲学赋诗。",
        "合浦人民为纪念他，在清乐轩旧址筑亭，名东坡亭。",
        "亭分前后两进，重檐歇山，内嵌历代诗碑，古韵悠然。",
    ]
    for i, ln in enumerate(body):
        dr.text((34, 126 + i * 38), ln, fill=(238, 232, 224), font=get_font(21))
    save(b1, "dongpo_info_board.png")

    # 苏轼简介牌
    b2 = Image.new("RGB", (512, 360), (122, 84, 72))
    dr = ImageDraw.Draw(b2)
    dr.rectangle((12, 12, 500, 348), outline=(232, 224, 214), width=4)
    dr.text((206, 30), "苏 轼", fill=(248, 244, 236), font=get_font(44, bold=True))
    body2 = [
        "苏轼（1037—1101），字子瞻，号东坡居士，",
        "北宋著名文学家、书法家、画家。元符三年夏",
        "北归途经廉州（今合浦），留居两月，吟咏廉州",
        "风物，开启合浦千年文风。",
    ]
    for i, ln in enumerate(body2):
        dr.text((34, 114 + i * 42), ln, fill=(238, 232, 224), font=get_font(22))
    save(b2, "sushi_info_board.png")

    # 自治区文保石碑
    st = Image.new("RGB", (512, 360), (144, 152, 154))
    dr = ImageDraw.Draw(st)
    dr.rectangle((14, 14, 498, 346), outline=(118, 126, 128), width=4)
    dr.text((54, 44), "广西壮族自治区文物保护单位", fill=(234, 238, 240), font=get_font(32, bold=True))
    dr.text((138, 128), "东 坡 亭", fill=(246, 248, 248), font=get_font(62, serif=True))
    dr.text((112, 248), "广西壮族自治区人民政府公布", fill=(224, 228, 230), font=get_font(22))
    dr.text((178, 286), "合浦县人民政府立", fill=(224, 228, 230), font=get_font(22))
    save(st, "dongpo_heritage_stele.png")

    # 荷花池东南岸白墙水墨诗词长廊画卷
    cw = Image.new("RGB", (1024, 256), (236, 238, 234))
    dr = ImageDraw.Draw(cw)
    rng = random.Random(2001)
    for panel in range(4):
        x0 = panel * 256
        dr.rectangle((x0 + 12, 14, x0 + 244, 242), fill=(242, 244, 240), outline=(124, 128, 126), width=4)
        # 淡墨远山与竹荷意象
        dr.polygon([(x0 + 24, 220), (x0 + 96, 126), (x0 + 168, 184), (x0 + 234, 220)], fill=(208, 214, 210))
        dr.polygon([(x0 + 70, 220), (x0 + 150, 144), (x0 + 232, 220)], fill=(184, 192, 188))
        # 竖排淡墨东坡诗词
        f = get_font(22, serif=True)
        poems = ["东坡廉州吟", "碧海生明月", "荷风拂柳青", "书声绕古亭"]
        for ci, ch in enumerate(poems[panel]):
            dr.text((x0 + 194, 34 + ci * 32), ch, fill=(88, 92, 90), font=f)
        # 红印章
        dr.rectangle((x0 + 198, 198, x0 + 216, 216), fill=(196, 78, 72))
    save(cw, "culture_wall_scroll.png")

    # 南岸大红雕塑底座文字 + 顶部「不忘初心 牢记使命」横幅
    rs = Image.new("RGB", (1024, 256), (206, 56, 54))
    dr = ImageDraw.Draw(rs)
    dr.text((132, 38), "举全县之力  集全县之智  争创自治区文明城市", fill=(248, 236, 186), font=get_font(36, bold=True))
    dr.text((112, 118), "文明是幸福之源  诚信是立德之本", fill=(252, 226, 108), font=get_font(54, bold=True))
    dr.text((488, 200), "合浦县文体广电旅游局  宣", fill=(246, 230, 224), font=get_font(22))
    save(rs, "red_sculpture_base.png")

    rt = Image.new("RGB", (1024, 160), (208, 54, 52))
    dr = ImageDraw.Draw(rt)
    dr.rectangle((10, 10, 1014, 150), outline=(248, 218, 108), width=5)
    dr.text((92, 34), "不 忘 初 心     牢 记 使 命", fill=(254, 230, 118), font=get_font(76, bold=True))
    save(rt, "red_sculpture_top.png")

    # 蓝色校园导览牌
    bm = Image.new("RGB", (256, 512), (58, 134, 196))
    dr = ImageDraw.Draw(bm)
    dr.rectangle((14, 14, 242, 498), fill=(238, 246, 252), outline=(44, 108, 168), width=8)
    dr.rectangle((14, 14, 242, 86), fill=(52, 126, 188))
    dr.text((44, 34), "校园导览图", fill=(252, 252, 252), font=get_font(34, bold=True))
    # 简笔画地图块（湖、路、楼）
    dr.ellipse((46, 140, 178, 300), fill=(136, 196, 172))
    dr.rectangle((148, 120, 220, 236), fill=(166, 206, 142))
    dr.rectangle((56, 330, 210, 440), fill=(214, 222, 228))
    save(bm, "campus_map_blue.png")

# 21. 柳堤经典椭圆凹槽花岗岩低石墙 + 透明镂空垂柳叶帘 + 水岸羽毛灌木枝叶（彻底告别死板绿球）
def make_willow_botanical_textures():
    # A) 柳堤椭圆凹槽花岗岩矮石护墙（实拍柳堤两侧 40cm 矮墙）
    w, h = 512, 128
    cw = Image.new("RGB", (w, h), (192, 188, 180))
    dr = ImageDraw.Draw(cw)
    # 顶部光面压顶石
    dr.rectangle((0, 0, w, 26), fill=(208, 204, 196))
    dr.line([(0, 26), (w, 26)], fill=(142, 138, 132), width=3)
    # 4 块连续椭圆长凹槽浮雕
    for i in range(4):
        x0 = i * 128 + 10
        dr.rounded_rectangle((x0, 38, x0 + 108, 106), radius=26, fill=(166, 164, 156), outline=(126, 124, 118), width=4)
        dr.rounded_rectangle((x0 + 8, 46, x0 + 100, 98), radius=20, fill=(182, 178, 170), outline=(146, 142, 136), width=2)
        dr.line([(i * 128, 0), (i * 128, h)], fill=(138, 134, 128), width=2)
    add_noise(cw, 6, 2101)
    save(cw, "willow_curb.png")

    # B) 透明镂空垂柳丝叶帘（RGBA，几十条随风微摆的纤细柳枝 + 数百片细长披针形柳叶）
    W, H = 512, 512
    wf = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dr = ImageDraw.Draw(wf)
    rng = random.Random(2102)
    # 上半部茂密连绵、下半部自然垂散成轻盈流苏
    for s in range(26):
        x = 22 + s * 18.5 + rng.uniform(-7, 7)
        y0 = rng.randint(0, 26)
        length = rng.randint(250, 485)
        sway = rng.uniform(-22, 22)
        twig_col = rng.choice([(106, 136, 72, 240), (118, 146, 78, 240), (92, 124, 66, 240)])
        pts = []
        steps = 16
        for k in range(steps + 1):
            t = k / steps
            px = x + math.sin(t * 2.6 + s * 0.7) * 10 + sway * t * t
            py = y0 + length * t
            pts.append((px, py))
        dr.line(pts, fill=twig_col, width=3)
        # 沿每条柳枝两侧密布细长披针形柳叶
        n_leaves = int(length / 10)
        for li in range(n_leaves):
            t = (li + 0.4) / n_leaves
            bx = x + math.sin(t * 2.6 + s * 0.7) * 10 + sway * t * t
            by = y0 + length * t
            side = -1 if (li % 2 == 0) else 1
            ang = math.pi * 0.5 + side * rng.uniform(0.32, 0.72)
            ll = rng.uniform(16, 28) * (1.12 - 0.35 * t)
            lw = rng.uniform(3.8, 6.2)
            ex = bx + math.cos(ang) * ll
            ey = by + math.sin(ang) * ll
            nx = -math.sin(ang) * lw
            ny = math.cos(ang) * lw
            mx = (bx + ex) * 0.5
            my = (by + ey) * 0.5
            lcol = rng.choice([
                (118, 166, 76, 255), (132, 180, 84, 255), (104, 152, 68, 255),
                (144, 188, 92, 255), (96, 142, 64, 255), (126, 174, 80, 255),
            ])
            dr.polygon([(bx, by), (mx + nx, my + ny), (ex, ey), (mx - nx, my - ny)], fill=lcol)
    save_rgba(wf, "willow_frond_alpha.png")

    # C) 透明镂空水岸垂枝灌木/红千层羽状叶簇（用于桥头和绿荫长堤水岸灌木）
    sb = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    dr = ImageDraw.Draw(sb)
    rng = random.Random(2103)
    cx, cy = W // 2, H - 24
    for b in range(28):
        ang = -math.pi * 0.5 + rng.uniform(-1.15, 1.15)
        dist = rng.uniform(170, 420)
        # 放射拱形细枝
        pts = []
        for k in range(12):
            t = k / 11
            px = cx + math.cos(ang) * dist * t
            py = cy + math.sin(ang) * dist * t + (t * t) * 75  # 梢部自然下垂弧度
            pts.append((px, py))
        dr.line(pts, fill=(94, 128, 64, 240), width=3)
        for li in range(18):
            t = 0.16 + 0.84 * (li / 17)
            bx = cx + math.cos(ang) * dist * t
            by = cy + math.sin(ang) * dist * t + (t * t) * 75
            side = -1 if (li % 2 == 0) else 1
            la = ang + side * rng.uniform(0.4, 0.95)
            ll = rng.uniform(18, 30)
            lw = rng.uniform(4.5, 7.5)
            ex = bx + math.cos(la) * ll
            ey = by + math.sin(la) * ll
            nx = -math.sin(la) * lw
            ny = math.cos(la) * lw
            mx, my = (bx + ex) * 0.5, (by + ey) * 0.5
            lcol = rng.choice([
                (108, 162, 72, 255), (124, 178, 82, 255), (92, 146, 64, 255),
                (138, 186, 88, 255), (86, 136, 58, 255),
            ])
            dr.polygon([(bx, by), (mx + nx, my + ny), (ex, ey), (mx - nx, my - ny)], fill=lcol)
    save_rgba(sb, "shrub_spray_alpha.png")

if __name__ == "__main__":
    print("Generating lake & grove sunlit textures...")
    make_grove_earth()
    make_woodland_grass()
    make_retaining_cap_red()
    make_pebble_path()
    make_hex_pavers()
    make_terrazzo_diamond()
    make_rubble_wall()
    make_brick_revetment()
    make_mosaic_pier()
    make_dongpo_water()
    make_sand_pit()
    make_plaza_concentric_tile()
    make_dongpo_roof_tile()
    make_dongpo_ridge_relief()
    make_dongpo_lattice_win()
    make_dongpo_stele()
    make_dongpo_plaque()
    make_bianzhou_textures()
    make_pavilion_roof_tiles()
    make_tianhan_signs()
    make_hefeng_signs()
    make_dongpo_boards()
    make_willow_botanical_textures()
    print("Done!")
