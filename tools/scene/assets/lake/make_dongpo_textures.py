# tools/scene/assets/lake/make_dongpo_textures.py
# 生成东坡亭、扁舟亭、东坡石拱桥与周边护岸 15 张晴天高清细节贴图
import os, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = os.path.dirname(os.path.abspath(__file__))
rng = random.Random(20261214)

def font(size, bold=False):
    cands = (
        ["C:/Windows/Fonts/STXINGKA.TTF", "C:/Windows/Fonts/STKAITI.TTF", "C:/Windows/Fonts/simsun.ttc", "C:/Windows/Fonts/msyhbd.ttc"]
        if bold else
        ["C:/Windows/Fonts/msyh.ttc", "C:/Windows/Fonts/simsun.ttc"]
    )
    for p in cands:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()

def save(im, name):
    p = os.path.join(OUT, name)
    im.save(p)
    print("Wrote", name, im.size)

# 1. dongpo_roof_detailed.png (1024x512) — 岭南红灰筒瓦 + 底沿翠绿琉璃瓦当滴水
w, h = 1024, 512
im = Image.new("RGB", (w, h), (138, 128, 120))
dr = ImageDraw.Draw(im)
cols = 28
cw = w / cols
for c in range(cols):
    x0 = int(c * cw)
    x1 = int((c + 1) * cw)
    # 凹槽暖砖红土瓦 + 凸起青灰筒瓦脊
    for yy in range(0, h - 54, 18):
        v = rng.randint(-12, 12)
        dr.rectangle([x0, yy, x1, yy + 17], fill=(166 + v, 118 + v, 102 + v))
        dr.line([(x0, yy + 17), (x1, yy + 17)], fill=(104, 86, 78), width=2)
    # 凸起灰白筒瓦垄
    rw = max(6, int(cw * 0.42))
    rx0 = x0 + int((cw - rw) * 0.5)
    for yy in range(0, h - 54, 24):
        v = rng.randint(-10, 10)
        dr.rectangle([rx0, yy, rx0 + rw, yy + 22], fill=(142 + v, 144 + v, 140 + v))
        dr.rectangle([rx0 + 2, yy, rx0 + rw // 2, yy + 22], fill=(176 + v, 178 + v, 174 + v))
        dr.line([(rx0, yy + 22), (rx0 + rw, yy + 22)], fill=(96, 98, 94), width=2)
    # 底部翠绿琉璃滴水瓦当 (y ∈ [h-54, h])
    dr.rectangle([x0, h - 54, x1, h], fill=(74, 134, 90))
    cx = (x0 + x1) // 2
    dr.ellipse([cx - int(cw * 0.36), h - 48, cx + int(cw * 0.36), h - 8], fill=(96, 166, 110), outline=(52, 98, 64), width=2)
    dr.ellipse([cx - int(cw * 0.16), h - 36, cx + int(cw * 0.16), h - 20], fill=(138, 198, 144))
im = im.filter(ImageFilter.GaussianBlur(0.4))
save(im, "dongpo_roof_detailed.png")

# 2. dongpo_ridge_detailed.png (1024x256) — 岭南白灰塑双龙戏珠博古纹正脊
w, h = 1024, 256
im = Image.new("RGB", (w, h), (228, 226, 220))
dr = ImageDraw.Draw(im)
dr.rectangle([0, 0, w, 24], fill=(208, 206, 198))
dr.rectangle([0, h - 28, w, h], fill=(196, 194, 186))
dr.rectangle([16, 30, w - 16, h - 34], fill=(214, 214, 208), outline=(156, 158, 152), width=5)
# 中央宝珠 + 两侧浮雕云龙卷草纹
dr.ellipse([w // 2 - 44, h // 2 - 44, w // 2 + 44, h // 2 + 44], fill=(244, 238, 214), outline=(146, 144, 136), width=5)
for side in (-1, 1):
    for k in range(5):
        px = w // 2 + side * (110 + k * 78)
        py = h // 2 + (16 if k % 2 == 0 else -16)
        dr.arc([px - 42, py - 34, px + 42, py + 34], 0, 260, fill=(132, 134, 128), width=8)
        dr.arc([px - 36, py - 28, px + 36, py + 28], 20, 240, fill=(244, 244, 238), width=5)
save(im, "dongpo_ridge_detailed.png")

# 3. dongpo_lattice_detailed.png (512x512) — 砖红镂空龟背菱格花窗
im = Image.new("RGB", (512, 512), (48, 40, 36))
dr = ImageDraw.Draw(im)
red = (182, 92, 68)
red_hi = (206, 114, 88)
# 外框
dr.rectangle([0, 0, 511, 511], outline=red, width=28)
dr.rectangle([28, 28, 483, 483], outline=red_hi, width=6)
# 菱形交叉花格
step = 64
for s in range(-512, 1024, step):
    dr.line([(s, 28), (s + 456, 484)], fill=red, width=14)
    dr.line([(s, 484), (s + 456, 28)], fill=red, width=14)
    dr.line([(s, 28), (s + 456, 484)], fill=red_hi, width=4)
for y in range(28, 485, step):
    for x in range(28, 485, step):
        dr.polygon([(x, y - 14), (x + 14, y), (x, y + 14), (x - 14, y)], fill=red_hi)
save(im, "dongpo_lattice_detailed.png")

# 4. dongpo_stele_detailed.png (512x1024) — 清代青石竖排诗词碑刻
im = Image.new("RGB", (512, 1024), (96, 114, 112))
px = im.load()
for y in range(1024):
    for x in range(512):
        v = rng.randint(-7, 7)
        px[x, y] = (96 + v, 114 + v, 112 + v)
dr = ImageDraw.Draw(im)
dr.rectangle([16, 16, 495, 1007], outline=(168, 178, 174), width=8)
dr.rectangle([30, 30, 481, 993], outline=(72, 86, 84), width=4)
# 仿竖排石刻古文笔触
for col in range(11):
    cx = 445 - col * 38
    dr.line([(cx + 18, 54), (cx + 18, 968)], fill=(82, 98, 96), width=1)
    for row in range(28):
        cy = 68 + row * 31
        if rng.random() < 0.08:
            continue
        dr.rectangle([cx - 8, cy - 8, cx + 8, cy + 8], outline=(206, 214, 210), width=2)
        dr.line([(cx - 6, cy), (cx + 6, cy)], fill=(214, 222, 218), width=2)
        dr.line([(cx, cy - 6), (cx, cy + 6)], fill=(198, 208, 204), width=2)
im = im.filter(ImageFilter.GaussianBlur(0.5))
save(im, "dongpo_stele_detailed.png")

# 5. dongpo_portrait_shrine.png (512x1024) — 正殿后墙正中「苏东坡石刻立像」
im = Image.new("RGB", (512, 1024), (82, 86, 84))
dr = ImageDraw.Draw(im)
dr.rectangle([14, 14, 497, 1009], outline=(164, 162, 154), width=10)
ink = (204, 208, 202)
# 线刻东坡先生立像（高东坡巾、长须、宽袍大袖、拱手）
dr.rectangle([226, 155, 286, 255], outline=ink, width=6)  # 东坡巾
dr.ellipse([212, 250, 300, 355], outline=ink, width=6)    # 头部
dr.line([(236, 345), (232, 420)], fill=ink, width=4)      # 长须
dr.line([(256, 350), (256, 438)], fill=ink, width=5)
dr.line([(276, 345), (280, 418)], fill=ink, width=4)
# 宽袖宋袍
dr.polygon([(205, 365), (307, 365), (380, 560), (350, 880), (162, 880), (132, 560)], outline=ink, width=7)
dr.arc([185, 420, 327, 560], 0, 180, fill=ink, width=6)   # 拱手袖纹
dr.line([(215, 550), (195, 865)], fill=ink, width=5)
dr.line([(260, 560), (262, 872)], fill=ink, width=5)
dr.line([(302, 550), (322, 865)], fill=ink, width=5)
# 左上题款竖行
for k in range(8):
    dr.rectangle([72, 110 + k * 28, 86, 124 + k * 28], outline=ink, width=2)
    dr.rectangle([104, 110 + k * 28, 118, 124 + k * 28], outline=ink, width=2)
save(im, "dongpo_portrait_shrine.png")

# 6. dongpo_plaque_detailed.png (1024x384) — 黑底金字「東坡亭」古匾（确保繁体「東」字完整显示！）
im = Image.new("RGB", (1024, 384), (44, 36, 34))
dr = ImageDraw.Draw(im)
dr.rectangle([12, 12, 1011, 371], outline=(196, 158, 82), width=12)
dr.rectangle([30, 30, 993, 353], outline=(138, 108, 56), width=4)
f_big = ImageFont.truetype("C:/Windows/Fonts/STKAITI.TTF", 200) if os.path.exists("C:/Windows/Fonts/STKAITI.TTF") else font(190, bold=True)
txt = "東 坡 亭"
bb = dr.textbbox((0, 0), txt, font=f_big)
tw, th = bb[2] - bb[0], bb[3] - bb[1]
dr.text(((1024 - tw) // 2 - bb[0], (384 - th) // 2 - bb[1]), txt, fill=(242, 208, 118), font=f_big)
save(im, "dongpo_plaque_detailed.png")

# 7. dongpo_edu_stele.png (512x384) — 东坡亭东院黑花岗岩「广西北海市廉政文化教育基地」斜碑
im = Image.new("RGB", (512, 384), (56, 60, 64))
dr = ImageDraw.Draw(im)
dr.rectangle([10, 10, 501, 373], outline=(150, 154, 158), width=4)
f1 = font(34, bold=True)
f2 = font(56, bold=True)
f3 = font(22)
dr.text((54, 42), "广西北海市廉政文化教育基地", fill=(234, 224, 194), font=f1)
dr.text((146, 128), "教 育 点", fill=(244, 232, 198), font=f2)
dr.text((150, 245), "中共合浦县纪律检查委员会", fill=(208, 212, 210), font=f3)
dr.text((178, 280), "合浦县文化广电体育局", fill=(208, 212, 210), font=f3)
save(im, "dongpo_edu_stele.png")

# 8. bianzhou_wall_detailed.png (512x512) — 扁舟亭晴天细腻柔和鹅黄灰泥墙（柔和自然无花斑）
im = Image.new("RGB", (512, 512), (226, 200, 138))
px = im.load()
for y in range(512):
    for x in range(512):
        v = rng.randint(-6, 6)
        px[x, y] = (min(255, 226 + v), min(255, 200 + v), min(255, 138 + v))
dr = ImageDraw.Draw(im)
for _ in range(90):
    rx, ry = rng.randint(0, 500), rng.randint(0, 500)
    rw, rh = rng.randint(24, 68), rng.randint(18, 48)
    c = (232, 208, 150) if rng.random() < 0.55 else (218, 190, 126)
    dr.ellipse([rx, ry, rx + rw, ry + rh], fill=c)
im = im.filter(ImageFilter.GaussianBlur(6.0))
save(im, "bianzhou_wall_detailed.png")

# 9. bianzhou_door_detailed.png (512x512) — 扁舟亭翠绿木质六格双开门 + 铜门环
im = Image.new("RGB", (512, 512), (76, 148, 132))
dr = ImageDraw.Draw(im)
dr.rectangle([0, 0, 511, 511], outline=(56, 114, 102), width=18)
dr.line([(256, 0), (256, 512)], fill=(42, 84, 76), width=8)
for lx in (28, 272):
    # 上中下三格凸面板
    for y0, y1 in [(32, 168), (192, 316), (340, 476)]:
        dr.rectangle([lx, y0, lx + 212, y1], fill=(86, 160, 144), outline=(54, 108, 96), width=6)
        dr.rectangle([lx + 14, y0 + 14, lx + 198, y1 - 14], outline=(112, 184, 168), width=3)
# 门拉手
dr.rectangle([232, 232, 246, 286], fill=(116, 94, 74))
dr.rectangle([266, 232, 280, 286], fill=(116, 94, 74))
save(im, "bianzhou_door_detailed.png")

# 10. bianzhou_plaque_detailed.png (512x256) — 棕底白字「扁舟亭 Pianzhou Pavilion」
im = Image.new("RGB", (512, 256), (94, 58, 48))
dr = ImageDraw.Draw(im)
dr.rectangle([8, 8, 503, 247], outline=(196, 170, 140), width=5)
f_cn = font(118, bold=True)
f_en = font(34)
bb = dr.textbbox((0, 0), "扁舟亭", font=f_cn)
dr.text(((512 - (bb[2] - bb[0])) // 2, 24), "扁舟亭", fill=(246, 242, 232), font=f_cn)
bb2 = dr.textbbox((0, 0), "Pianzhou Pavilion", font=f_en)
dr.text(((512 - (bb2[2] - bb2[0])) // 2, 174), "Pianzhou Pavilion", fill=(238, 232, 222), font=f_en)
save(im, "bianzhou_plaque_detailed.png")

# 11. bianzhou_tourist_sign.png (256x1024) — 枣红竖牌「i 游客中心 Tourist Center」
im = Image.new("RGB", (256, 1024), (104, 44, 46))
dr = ImageDraw.Draw(im)
dr.rectangle([10, 10, 245, 1013], outline=(172, 128, 120), width=5)
dr.rectangle([68, 60, 188, 180], outline=(238, 234, 228), width=5)
dr.text((112, 74), "i", fill=(244, 240, 234), font=font(92, bold=True))
f_v = font(118, bold=True)
for idx, ch in enumerate(["游", "客", "中", "心"]):
    dr.text((70, 240 + idx * 165), ch, fill=(246, 242, 236), font=f_v)
save(im, "bianzhou_tourist_sign.png")

# 12. bianzhou_notice_sign.png (256x384) — 棕色「军人优先 / 东坡亭景区工作时间」牌
im = Image.new("RGB", (256, 384), (102, 66, 56))
dr = ImageDraw.Draw(im)
dr.rectangle([8, 8, 247, 375], outline=(206, 188, 170), width=4)
dr.text((42, 28), "军人优先", fill=(246, 242, 234), font=font(42, bold=True))
dr.line([(20, 94), (236, 94)], fill=(206, 188, 170), width=3)
dr.text((42, 118), "东坡亭景区", fill=(244, 238, 228), font=font(34))
dr.text((54, 168), "工作时间", fill=(238, 232, 222), font=font(32))
dr.text((34, 218), "09:00-18:00", fill=(244, 238, 226), font=font(32))
dr.rectangle([42, 280, 214, 358], fill=(238, 236, 232), outline=(194, 72, 68), width=4)
save(im, "bianzhou_notice_sign.png")

# 13. bridge_rubble_detailed.png (512x512) — 东坡石拱桥晴天毛石卵石垒砌桥身
im = Image.new("RGB", (512, 512), (146, 142, 134))
dr = ImageDraw.Draw(im)
for row in range(9):
    y0 = row * 58
    x = -12 + (row % 2) * 26
    while x < 520:
        sw = rng.randint(52, 86)
        sh = rng.randint(42, 54)
        base = rng.randint(108, 178)
        warm = rng.randint(-12, 16)
        col = (min(255, base + warm), min(255, base + warm // 2), max(60, base - 6))
        dr.rounded_rectangle([x + 3, y0 + 3, x + sw - 3, y0 + sh - 3], radius=12, fill=col, outline=(88, 86, 80), width=3)
        x += sw
im = im.filter(ImageFilter.GaussianBlur(0.5))
save(im, "bridge_rubble_detailed.png")

# 14. bridge_panel_carved.png (512x256) — 东坡石拱桥花岗岩浮雕花板
im = Image.new("RGB", (512, 256), (194, 196, 190))
dr = ImageDraw.Draw(im)
dr.rectangle([10, 10, 501, 245], outline=(144, 146, 140), width=8)
dr.rectangle([28, 28, 483, 227], fill=(184, 186, 180), outline=(218, 220, 214), width=5)
# 中式如意卷云浮雕框
dr.rounded_rectangle([54, 48, 458, 208], radius=28, outline=(136, 138, 132), width=6)
dr.ellipse([210, 82, 302, 174], outline=(132, 134, 128), width=6)
for sx in (128, 384):
    dr.arc([sx - 44, 82, sx + 44, 174], 30, 330, fill=(138, 140, 134), width=6)
save(im, "bridge_panel_carved.png")

# 15. grass_block_white.png (512x512) — 桥东南岸实拍白漆田字植草砖（砖白草绿）
im = Image.new("RGB", (512, 512), (104, 152, 82))
dr = ImageDraw.Draw(im)
# 草地颗粒
for _ in range(900):
    gx, gy = rng.randint(0, 511), rng.randint(0, 511)
    dr.rectangle([gx, gy, gx + 4, gy + 4], fill=(86 + rng.randint(0, 34), 132 + rng.randint(0, 38), 66 + rng.randint(0, 28)))
# 4x4 田字格白水泥植草砖
cell = 128
for r in range(4):
    for c in range(4):
        x0, y0 = c * cell, r * cell
        # 外框白砖
        dr.rectangle([x0, y0, x0 + cell - 2, y0 + cell - 2], outline=(228, 228, 222), width=14)
        # 田字十字白筋
        dr.line([(x0 + cell // 2, y0), (x0 + cell // 2, y0 + cell)], fill=(224, 224, 218), width=12)
        dr.line([(x0, y0 + cell // 2), (x0 + cell, y0 + cell // 2)], fill=(224, 224, 218), width=12)
save(im, "grass_block_white.png")
