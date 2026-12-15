#!/usr/bin/env python3
# tools/scene/assets/gate/make_textures.py
# 生成门楼专用贴图（RGBA PNG）。运行：python tools/scene/assets/gate/make_textures.py
#
# 输入：tools/scene/out/textures/marble.webp（legacy GLB 内嵌真大理石照片，768×768）
# 输出：inscription_gold / signature / plaque_group / plaque_wood / plaque_pier /
#       notice_blue / marble_tile .png

import os, random, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops, ImageEnhance

HERE = os.path.dirname(os.path.abspath(__file__))
SCENE = os.path.dirname(os.path.dirname(HERE))  # tools/scene
OUT = HERE
LEGACY_MARBLE = os.path.join(SCENE, "out", "textures", "marble.webp")

FONT_XING = "C:/Windows/Fonts/STXINGKA.TTF"   # 华文行楷
FONT_KAI = "C:/Windows/Fonts/STKAITI.TTF"     # 华文楷体
FONT_HEI = "C:/Windows/Fonts/msyhbd.ttc"      # 微软雅黑 Bold

GOLD = (214, 176, 104)
GOLD_DARK = (120, 86, 38)
GOLD_LIGHT = (255, 236, 180)
INK = (26, 24, 22)

random.seed(20261213)


def font(path, size):
    return ImageFont.truetype(path, size)


def text_size(draw, text, f):
    bb = draw.textbbox((0, 0), text, font=f)
    return bb[2] - bb[0], bb[3] - bb[1], bb


def gold_text_layer(size, text, f, xy=None, color=GOLD, tracking=0):
    """主文字层：金色渐变 + 浮雕阴影/高光，透明底。"""
    W, H = size
    mask = Image.new("L", size, 0)
    md = ImageDraw.Draw(mask)
    if xy is None:
        bb = md.textbbox((0, 0), text, font=f)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        x = (W - tw) / 2 - bb[0]
        y = (H - th) / 2 - bb[1]
    else:
        x, y = xy
    md.text((x, y), text, font=f, fill=255)

    # 渐变填充（上浅下深）
    grad = Image.new("RGBA", size, (0, 0, 0, 0))
    gp = grad.load()
    for yy in range(H):
        t = yy / max(1, H - 1)
        r = int(GOLD_LIGHT[0] * (1 - t) + GOLD_DARK[0] * t * 0.35 + GOLD[0] * (0.65 - 0.15 * t))
        g = int(GOLD_LIGHT[1] * (1 - t) + GOLD_DARK[1] * t * 0.35 + GOLD[1] * (0.65 - 0.15 * t))
        b = int(GOLD_LIGHT[2] * (1 - t) + GOLD_DARK[2] * t * 0.35 + GOLD[2] * (0.65 - 0.15 * t))
        for xx in range(W):
            gp[xx, yy] = (min(255, r), min(255, g), min(255, b), 255)
    grad.putalpha(mask)

    out = Image.new("RGBA", size, (0, 0, 0, 0))
    # 阴影：右下方，模糊后压低
    sh = Image.new("RGBA", size, (0, 0, 0, 0))
    sh.putalpha(mask.filter(ImageFilter.GaussianBlur(4)))
    shc = Image.new("RGBA", size, GOLD_DARK + (255,))
    shc.putalpha(sh.getchannel("A"))
    out.alpha_composite(shc, (3, 5))
    # 高光：左上方细线
    hl = Image.new("RGBA", size, (0, 0, 0, 0))
    hl.putalpha(mask.filter(ImageFilter.GaussianBlur(1.5)))
    hlc = Image.new("RGBA", size, GOLD_LIGHT + (255,))
    hlc.putalpha(hl.getchannel("A"))
    out.alpha_composite(hlc, (-2, -2))
    # 主层
    out.alpha_composite(grad)
    return out


def vertical_text(draw, W, H, text, f, color, start_y=None, gap=0.12, shadow=False):
    """逐字竖排，返回绘制高度。"""
    bb = draw.textbbox((0, 0), "国", font=f)
    cw, ch = bb[2] - bb[0], bb[3] - bb[1]
    step = ch + int(ch * gap)
    total = step * len(text)
    y = start_y if start_y is not None else (H - total) // 2 - bb[1] + 4
    for ch_ in text:
        bb2 = draw.textbbox((0, 0), ch_, font=f)
        w = bb2[2] - bb2[0]
        x = (W - w) // 2 - bb2[0]
        if shadow:
            draw.text((x + 2, y + 2), ch_, font=f, fill=(0, 0, 0, 90))
        draw.text((x, y), ch_, font=f, fill=color)
        y += step
    return total


# ---------------------------------------------------------------- 大理石底 ----
def marble_base(size):
    src = Image.open(LEGACY_MARBLE).convert("RGB")
    img = src.resize(size, Image.LANCZOS)
    img = ImageEnhance.Brightness(img).enhance(1.06)
    img = ImageEnhance.Contrast(img).enhance(1.18)
    # 叠加低对比矿脉纹理
    veins = Image.new("RGBA", size, (0, 0, 0, 0))
    d = ImageDraw.Draw(veins)
    W, H = size
    for _ in range(9):
        x0, y0 = random.randint(-W // 3, W), random.randint(-H // 3, H)
        pts = [(x0, y0)]
        ang = random.uniform(-0.9, 0.9)
        for _ in range(random.randint(4, 9)):
            ang += random.uniform(-0.5, 0.5)
            x0 += math.cos(ang) * random.randint(20, 70)
            y0 += math.sin(ang) * random.randint(15, 60)
            pts.append((x0, y0))
        alpha = random.randint(10, 26)
        d.line(pts, fill=(120, 122, 124, alpha), width=random.choice([1, 1, 2]))
    veins = veins.filter(ImageFilter.GaussianBlur(3))
    img = Image.alpha_composite(img.convert("RGBA"), veins).convert("RGB")
    # 暖白偏灰
    img = Image.blend(img, Image.new("RGB", size, (226, 222, 212)), 0.22)
    return img


def save_png(img, name):
    path = os.path.join(OUT, name)
    img.save(path, "PNG", optimize=True)
    print(name, img.size, img.mode, (os.path.getsize(path) // 1024), "KB")


# ---------------------------------------------------------------- 各贴图 ----
def make_inscription():
    W, H = 2048, 512
    txt = "合浦师范学校"
    # 找到足够大的字号
    probe = Image.new("L", (1, 1))
    pdraw = ImageDraw.Draw(probe)
    size = 300
    while size < 430:
        f = font(FONT_XING, size)
        tw = pdraw.textbbox((0, 0), txt, font=f)[2]
        if tw > W - 90:
            break
        size += 8
    f = font(FONT_XING, size)
    layer = gold_text_layer((W, H), txt, f)
    save_png(layer, "inscription_gold.png")


def make_signature():
    W, H = 512, 256
    f = font(FONT_KAI, 150)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    bb = d.textbbox((0, 0), "何本昌", font=f)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    d.text(((W - tw) / 2 - bb[0], (H - th) / 2 - bb[1]), "何本昌", font=f, fill=(74, 53, 32, 245))
    layer = layer.rotate(-5, resample=Image.BICUBIC, center=(W // 2, H // 2))
    save_png(layer, "signature.png")


def bronze_plaque(name, text, W=256, H=1600, gold=(226, 188, 112)):
    """深棕铜底 + 金色竖排书法（牌匾）。"""
    base = Image.new("RGB", (W, H), (74, 52, 30))
    d = ImageDraw.Draw(base)
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    for _ in range(900):
        x, y = random.randint(0, W - 1), random.randint(0, H - 1)
        r = random.randint(2, 6)
        col = random.choice([(96, 74, 42, 80), (58, 74, 56, 50), (54, 38, 20, 80)])
        ld.ellipse([x - r, y - r, x + r, y + r], fill=col)
    layer = layer.filter(ImageFilter.GaussianBlur(3))
    base = Image.alpha_composite(base.convert("RGBA"), layer).convert("RGB")
    base = base.filter(ImageFilter.GaussianBlur(0.5))
    d = ImageDraw.Draw(base)
    d.rectangle([5, 5, W - 6, H - 6], outline=(34, 24, 14), width=2)
    base = base.convert("RGBA")
    n = len(text)
    size = int(min(128, (H - 150) / n * 0.86))
    f = font(FONT_XING, size)
    mask = Image.new("L", (W, H), 0)
    md = ImageDraw.Draw(mask)
    vertical_text(md, W, H, text, f, 255, start_y=30 + size // 6, gap=0.1)
    grad = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gp = grad.load()
    for y in range(H):
        t = y / H
        c = (int(gold[0] - 26 * t), int(gold[1] - 40 * t), int(gold[2] - 34 * t), 255)
        for x in range(W):
            gp[x, y] = c
    grad.putalpha(mask)
    base.alpha_composite(grad)
    save_png(base, name)


def make_plaque_group():
    W, H = 320, 1400
    base = marble_base((W, H)).convert("RGBA")
    d = ImageDraw.Draw(base)
    f = font(FONT_KAI, 96)
    vertical_text(d, W, H - 120, "钦州市学前教育\n职业教育集团".replace("\n", ""), f, (24, 24, 24, 255), start_y=40 + 40, gap=0.18)
    save_png(base, "plaque_group.png")


def make_plaque_wood():
    W, H = 320, 1200
    base = Image.new("RGB", (W, H), (126, 84, 52))
    px = base.load()
    for x in range(W):
        base_c = 126 + int(20 * math.sin(x * 0.11) + random.randint(-5, 5))
        for y in range(H):
            n = random.randint(-6, 6) + int(5 * math.sin(y * 0.02 + x * 0.05))
            px[x, y] = (
                max(60, min(190, base_c + n)),
                max(40, min(140, 84 + n)),
                max(20, min(100, 52 + n)),
            )
    d = ImageDraw.Draw(base)
    # 木纹节疤与裂缝（弱化）
    for _ in range(4):
        cx, cy = random.randint(20, W - 20), random.randint(40, H - 40)
        rx, ry = random.randint(5, 12), random.randint(24, 60)
        d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], outline=(78, 50, 26), width=2)
    for _ in range(7):
        x = random.randint(8, W - 8)
        y0 = random.randint(0, H // 2)
        d.line([(x, y0), (x + random.randint(-3, 3), y0 + random.randint(40, 160))], fill=(88, 58, 32), width=1)
    base = base.filter(ImageFilter.GaussianBlur(0.4))
    # 四周压暗
    vign = Image.new("L", (W, H), 0)
    vd = ImageDraw.Draw(vign)
    vd.rectangle([10, 10, W - 10, H - 10], fill=255)
    vign = vign.filter(ImageFilter.GaussianBlur(26))
    black = Image.new("RGB", (W, H), (72, 46, 26))
    base = Image.composite(base, black, vign)
    base = base.convert("RGBA")

    txt = "合浦师范学校"
    f = font(FONT_XING, 120)
    mask = Image.new("L", (W, H), 0)
    md = ImageDraw.Draw(mask)
    vertical_text(md, W, H, txt, f, 255, start_y=70, gap=0.2)
    grad = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gp = grad.load()
    for y in range(H):
        t = y / H
        c = (int(232 - 40 * t), int(196 - 60 * t), int(120 - 50 * t), 255)
        for x in range(W):
            gp[x, y] = c
    grad.putalpha(mask)
    base.alpha_composite(grad)
    save_png(base, "plaque_wood.png")


def make_plaque_pier():
    bronze_plaque("plaque_pier.png", "合浦师范学校")
    bronze_plaque("plaque_s1.png", "广西壮族自治区示范性中等职业学校", H=1760)
    bronze_plaque("plaque_s2.png", "钦州市合浦师范学校附属初中", H=1760)
    bronze_plaque("plaque_n1.png", "钦州幼儿师范高等专科学校合浦校区", H=1760)
    bronze_plaque("plaque_n2.png", "钦州市学前教育职业教育集团", H=1680)


def make_notice_blue():
    W, H = 640, 800
    img = Image.new("RGB", (W, H), (26, 68, 150))
    d = ImageDraw.Draw(img)
    # 边框与底板色差
    d.rectangle([0, 0, W - 1, H - 1], outline=(18, 44, 104), width=8)
    d.rectangle([18, 18, W - 19, H - 19], outline=(150, 186, 235), width=2)
    # 顶部标题条
    d.rectangle([40, 48, W - 40, 120], fill=(18, 52, 122))
    d.rectangle([40, 48, W - 40, 120], outline=(190, 214, 246), width=2)
    d.text((W // 2 - 90, 62), "公 告 栏", font=font(FONT_HEI, 42), fill=(240, 246, 255))
    # 正文白色横线（不写小字）
    y = 170
    lines = [0.82, 0.94, 0.88, 0.7, 0.9, 0.78, 0.94, 0.86, 0.62, 0.9, 0.8, 0.88, 0.72, 0.92, 0.84, 0.6]
    for i, lw in enumerate(lines):
        h = 1 if i % 4 else 2
        d.rectangle([56, y, 56 + int((W - 112) * lw), y + h], fill=(226, 236, 250))
        y += 34 if i % 4 else 46
        if y > H - 60:
            break
    # 底部小栏
    d.rectangle([56, H - 74, W - 56, H - 40], outline=(190, 214, 246), width=2)
    save_png(img.convert("RGBA"), "notice_blue.png")


def make_marble_tile():
    img = marble_base((512, 512))
    save_png(img.convert("RGBA"), "marble_tile.png")


def make_marble_photo_tile():
    """从 lead 的 photo-tex/marble_white.jpg 取干净石材区，提亮后镜像拼成无缝 tile。"""
    src = Image.open(os.path.join(SCENE, "assets", "photo-tex", "marble_white.jpg")).convert("RGB")
    # 避开板缝与底部铜牌：取 x 18..140, y 80..470 的干净区
    crop = src.crop((18, 80, 140, 470)).resize((256, 256), Image.LANCZOS)
    crop = ImageEnhance.Brightness(crop).enhance(1.55)
    crop = ImageEnhance.Contrast(crop).enhance(1.05)
    crop = ImageEnhance.Color(crop).enhance(0.72)  # 去掉场景绿灰偏色
    w, h = crop.size
    quad = Image.new("RGB", (w * 2, h * 2))
    quad.paste(crop, (0, 0))
    quad.paste(crop.transpose(Image.FLIP_LEFT_RIGHT), (w, 0))
    quad.paste(crop.transpose(Image.FLIP_TOP_BOTTOM), (0, h))
    quad.paste(crop.transpose(Image.ROTATE_180), (w, h))
    quad = quad.resize((512, 512), Image.LANCZOS)
    save_png(quad.convert("RGBA"), "marble_photo_tile.png")


if __name__ == "__main__":
    make_inscription()
    make_signature()
    make_plaque_group()
    make_plaque_wood()
    make_plaque_pier()
    make_notice_blue()
    make_marble_tile()
    make_marble_photo_tile()
