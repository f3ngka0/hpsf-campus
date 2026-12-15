#!/usr/bin/env python3
# tools/scene/assets/gate-env/make_textures.py
# 生成校门区环境贴图：题字墙金字（深褐投影）、落款「邹斌 题」、报栏彩色张贴。
# 运行：python tools/scene/assets/gate-env/make_textures.py
import os, random, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

HERE = os.path.dirname(os.path.abspath(__file__))
FONT_XING = "C:/Windows/Fonts/STXINGKA.TTF"   # 华文行楷
FONT_KAI = "C:/Windows/Fonts/STKAITI.TTF"     # 华文楷体
GOLD = (214, 176, 104)
GOLD_DARK = (120, 86, 38)
GOLD_LIGHT = (255, 236, 180)
SHADOW = (58, 36, 19)

random.seed(20261213)


def font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except Exception:
        return ImageFont.truetype("C:/Windows/Fonts/simhei.ttf", size)


def text_mask(size, text, f, tracking_px=0, vertical=False):
    W, H = size
    m = Image.new("L", size, 0)
    d = ImageDraw.Draw(m)
    if vertical:
        bb = d.textbbox((0, 0), "国", font=f)
        ch = bb[3] - bb[1]
        step = ch + tracking_px
        total = step * len(text) - tracking_px
        y = (H - total) // 2 - bb[1]
        for c in text:
            b = d.textbbox((0, 0), c, font=f)
            x = (W - (b[2] - b[0])) // 2 - b[0]
            d.text((x, y), c, font=f, fill=255)
            y += step
        return m
    # 横排逐字
    widths = []
    for c in text:
        b = d.textbbox((0, 0), c, font=f)
        widths.append((b[2] - b[0], b[0]))
    total = sum(w for w, _ in widths) + tracking_px * (len(text) - 1)
    x = (W - total) // 2
    bb0 = d.textbbox((0, 0), "国", font=f)
    y = (H - (bb0[3] - bb0[1])) // 2 - bb0[1]
    for c, (w, bx) in zip(text, widths):
        d.text((x - bx, y), c, font=f, fill=255)
        x += w + tracking_px
    return m


def gold_layer(size, text, f, tracking_px=0, vertical=False):
    W, H = size
    mask = text_mask(size, text, f, tracking_px, vertical)
    # 深褐投影（实拍题字阴刻投影感）
    out = Image.new("RGBA", size, (0, 0, 0, 0))
    sh = Image.new("RGBA", size, SHADOW + (215,))
    sh.putalpha(mask.filter(ImageFilter.GaussianBlur(7)).point(lambda v: int(v * 0.85)))
    out.alpha_composite(sh, (11, 13))
    # 金色渐变（上亮下暗）
    grad = Image.new("RGBA", size, (0, 0, 0, 0))
    gp = grad.load()
    for yy in range(H):
        t = yy / max(1, H - 1)
        r = int(GOLD_LIGHT[0] * (1 - t) + GOLD[0] * 0.55 + GOLD_DARK[0] * t * 0.45)
        g = int(GOLD_LIGHT[1] * (1 - t) + GOLD[1] * 0.55 + GOLD_DARK[1] * t * 0.45)
        b = int(GOLD_LIGHT[2] * (1 - t) + GOLD[2] * 0.55 + GOLD_DARK[2] * t * 0.45)
        for xx in range(W):
            gp[xx, yy] = (min(255, r), min(255, g), min(255, b), 255)
    grad.putalpha(mask)
    out.alpha_composite(grad)
    # 左上细高光
    hi = Image.new("RGBA", size, GOLD_LIGHT + (0,))
    hm = mask.filter(ImageFilter.GaussianBlur(1.2))
    hi.putalpha(hm.point(lambda v: int(v * 0.55)))
    out.alpha_composite(hi, (-2, -2))
    return out


def save(img, name):
    p = os.path.join(HERE, name)
    img.save(p, "PNG", optimize=True)
    print(name, img.size)


# ---- 题字墙：金色行书 7 字 -------------------------------------------------
w = 2048
zhu = gold_layer((w, 300), "珠乡园丁的摇篮", font(FONT_XING, 225), tracking_px=26)
save(zhu, "zhu_text.png")

# ---- 落款「邹斌 题」 -------------------------------------------------------
sig = gold_layer((640, 200), "邹斌 题", font(FONT_XING, 150), tracking_px=10)
save(sig, "zhu_sig.png")

# ---- 报栏彩色张贴（两种随机版） ------------------------------------------
POSTER_COLORS = [(176, 32, 32), (38, 64, 128), (30, 110, 96), (200, 150, 30),
                 (230, 230, 226), (150, 40, 96), (60, 60, 66)]


PAPER_COLORS = [(176, 44, 40), (40, 72, 132), (36, 110, 92), (200, 160, 44),
                (150, 56, 90), (70, 70, 78), (30, 96, 140), (190, 120, 40)]


def poster_sheet(seed):
    """报栏彩色张贴：黑底玻璃内贴多张竖版白纸海报（彩色标题条 + 灰文字 + 小图块）。"""
    rnd = random.Random(seed)
    W, H = 1024, 512
    img = Image.new("RGB", (W, H), (20, 22, 22))
    d = ImageDraw.Draw(img)
    cols, rows = 8, 4
    mw, mh = 6, 8
    pw, ph = (W - mw * (cols + 1)) // cols, (H - mh * (rows + 1)) // rows
    for r in range(rows):
        for c in range(cols):
            x0 = mw + c * (pw + mw)
            y0 = mh + r * (ph + mh)
            d.rectangle([x0, y0, x0 + pw, y0 + ph], fill=(238, 234, 224), outline=(246, 244, 236), width=2)
            ccol = rnd.choice(PAPER_COLORS)
            # 标题条
            d.rectangle([x0 + 3, y0 + 3, x0 + pw - 3, y0 + 16], fill=ccol)
            d.rectangle([x0 + 6, y0 + 7, x0 + pw - 6, y0 + 12], fill=(248, 246, 238))
            # 正文行
            ty = y0 + 22
            for _ in range(4):
                if ty + 4 > y0 + ph - 4:
                    break
                ll = rnd.randint(int(pw * 0.45), pw - 8)
                d.rectangle([x0 + 4, ty, x0 + 4 + ll, ty + 3], fill=(160, 158, 148))
                ty += 7
            # 小图/色块
            if rnd.random() < 0.7:
                iw = rnd.randint(pw // 3, pw - 8)
                ih = rnd.randint(ph // 4, ph // 3)
                ix = x0 + rnd.randint(3, max(3, pw - iw - 3))
                iy = y0 + ph - ih - 3
                d.rectangle([ix, iy, ix + iw, iy + ih], fill=rnd.choice(PAPER_COLORS))
    return img


save(poster_sheet(11), "poster_a.png")
save(poster_sheet(23), "poster_b.png")

# ---- 白方瓷砖（8×8 格；一块贴图 = 2.4m 墙） --------------------------------
W = H = 512
img = Image.new("RGB", (W, H), (233, 230, 222))
d = ImageDraw.Draw(img)
n = 8
step = W // n
for gy in range(n):
    for gx in range(n):
        c = 240 + random.randint(-4, 4)
        d.rectangle([gx * step + 1, gy * step + 1, (gx + 1) * step - 2, (gy + 1) * step - 2], fill=(c, c - 2, c - 7))
        for _ in range(random.randint(0, 2)):
            x = gx * step + random.randint(5, step - 8)
            y = gy * step + random.randint(5, step - 8)
            d.ellipse([x, y, x + random.randint(1, 2), y + random.randint(1, 2)], fill=(224, 220, 212))
# 细缝：1px 浅灰，不形成明显点阵
for k in range(n + 1):
    p = k * step
    d.line([(p, 0), (p, H - 1)], fill=(224, 220, 212), width=1)
    d.line([(0, p), (W - 1, p)], fill=(224, 220, 212), width=1)
save(img, "wall_tile.png")

# ---- 红筒瓦平铺纹理（photo-tex/roof_red_tile.jpg 拼 3 行） -------------------
src = Image.open(os.path.join(os.path.dirname(HERE), "photo-tex", "roof_red_tile.jpg")).convert("RGB")
strip = src.crop((0, 40, src.width, 300)).resize((512, 170), Image.LANCZOS)
out = Image.new("RGB", (512, 512), (120, 52, 40))
for r in range(3):
    row = strip
    if r % 2:
        row = Image.new("RGB", row.size)
        row.paste(strip, (40, 0))
        row.paste(strip, (-472, 0))
    row = ImageEnhance.Brightness(row).enhance(1.0 + r * 0.02)
    out.paste(row, (0, r * 170))
out = ImageEnhance.Color(out).enhance(1.22)
out = ImageEnhance.Brightness(out).enhance(0.84)
out = ImageEnhance.Contrast(out).enhance(1.08)
save(out.filter(ImageFilter.GaussianBlur(0.4)), "roof_tile_rep.png")
