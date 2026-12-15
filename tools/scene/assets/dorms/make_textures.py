"""Generate sunlit, human-eye-calibrated textures for Round 2:
East Palm Avenue + Dorms 1/2/3 + Courtyards + Equipment Room + Garbage Shelter + Shop.
All colors are bright, natural daylight tones (no dark muddy shadows or garish saturation).
"""
import os
import math
import random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = os.path.dirname(os.path.abspath(__file__))
os.makedirs(OUT, exist_ok=True)


def get_font(size, bold=True):
    candidates = [
        r"C:\Windows\Fonts\msyhbd.ttc" if bold else r"C:\Windows\Fonts\msyh.ttc",
        r"C:\Windows\Fonts\simhei.ttf",
        r"C:\Windows\Fonts\simsun.ttc",
        r"C:\Windows\Fonts\arialbd.ttf",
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
    img.save(p, "PNG", optimize=True)
    print(f"  wrote {name} ({img.size[0]}x{img.size[1]})")


def make_dorm_white_tile():
    """Crisp sunlit vertical-stack white ceramic tiles (45x95mm style) used on Dorms 1/2/3."""
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (236, 237, 232))
    draw = ImageDraw.Draw(img)
    rng = random.Random(101)
    tw, th = 16, 42
    for row in range(0, H // th + 2):
        y0 = row * th
        for col in range(0, W // tw + 2):
            x0 = col * tw
            dv = rng.randint(-6, 5)
            c = (237 + dv, 238 + dv, 233 + dv)
            draw.rectangle([x0 + 1, y0 + 1, x0 + tw - 1, y0 + th - 1], fill=c)
    # Soft natural light-grey grout lines (not harsh black)
    grout = (196, 198, 192)
    for x in range(0, W, tw):
        draw.line([(x, 0), (x, H)], fill=grout, width=1)
    for y in range(0, H, th):
        draw.line([(0, y), (W, y)], fill=grout, width=2)
    save(img, "dorm_white_tile.png")


def make_dorm_portico_stone():
    """Sunlit warm dusty terracotta stone/ceramic cladding for Dorm 3 curved portico."""
    W, H = 512, 256
    img = Image.new("RGB", (W, H), (176, 124, 108))
    draw = ImageDraw.Draw(img)
    rng = random.Random(102)
    tw, th = 64, 84
    for row in range(0, H // th + 2):
        y0 = row * th
        for col in range(0, W // tw + 2):
            x0 = col * tw
            dr = rng.randint(-9, 9)
            dg = rng.randint(-7, 7)
            c = (176 + dr, 123 + dg, 108 + dg)
            draw.rectangle([x0 + 1, y0 + 1, x0 + tw - 2, y0 + th - 2], fill=c)
            # Subtle stone speckles
            x_hi = min(W - 1, x0 + tw - 3)
            y_hi = min(H - 1, y0 + th - 3)
            if x0 + 3 <= x_hi and y0 + 3 <= y_hi:
                for _ in range(12):
                    sx = rng.randint(x0 + 3, x_hi)
                    sy = rng.randint(y0 + 3, y_hi)
                    draw.point((sx, sy), fill=(192 + dr // 2, 146 + dg // 2, 130 + dg // 2))
    grout = (146, 106, 94)
    for x in range(0, W, tw):
        draw.line([(x, 0), (x, H)], fill=grout, width=2)
    for y in range(0, H, th):
        draw.line([(0, y), (W, y)], fill=grout, width=2)
    save(img, "dorm_portico_stone.png")


def make_dorm_window():
    """Sunlit white-aluminum sliding window with soft sky-green glass and subtle interior."""
    W, H = 256, 256
    img = Image.new("RGB", (W, H), (228, 231, 226))
    draw = ImageDraw.Draw(img)
    # Outer white aluminum frame
    draw.rectangle([4, 4, W - 5, H - 5], fill=(104, 134, 128), outline=(236, 238, 234), width=8)
    # Soft sunlit sky reflection gradient on panes
    for y in range(12, H - 12):
        t = (y - 12) / (H - 24)
        r = int(118 - 22 * t)
        g = int(148 - 22 * t)
        b = int(142 - 18 * t)
        draw.line([(12, y), (W - 13, y)], fill=(r, g, b))
    # Subtle vertical curtain/reflection stripe
    draw.rectangle([28, 16, 76, H - 16], fill=(128, 154, 148))
    draw.rectangle([156, 16, 210, H - 16], fill=(116, 144, 138))
    # Mullions (top transom + 2 sliding sashes)
    frame_c = (234, 236, 232)
    draw.rectangle([4, 72, W - 5, 82], fill=frame_c)
    draw.rectangle([W // 2 - 4, 4, W // 2 + 4, H - 5], fill=frame_c)
    # Subtle window shadow inside frame
    draw.rectangle([12, 12, W - 13, H - 13], outline=(84, 108, 102), width=2)
    save(img, "dorm_window.png")


def make_ac_front():
    """Clean sunlit white Midea outdoor AC unit front face."""
    W, H = 256, 192
    img = Image.new("RGB", (W, H), (235, 234, 228))
    draw = ImageDraw.Draw(img)
    draw.rectangle([4, 4, W - 5, H - 5], fill=(236, 235, 229), outline=(198, 198, 192), width=4)
    # Fan grille circle on left
    cx, cy, r = 92, 96, 66
    draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(108, 114, 118), outline=(176, 178, 174), width=5)
    for rr in (50, 34, 18):
        draw.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], outline=(168, 170, 166), width=2)
    for ang in range(0, 360, 45):
        rad = math.radians(ang)
        draw.line([(cx, cy), (cx + r * math.cos(rad), cy + r * math.sin(rad))], fill=(158, 160, 156), width=2)
    # Subtle blue brand badge on top-right
    draw.rectangle([182, 32, 224, 56], fill=(104, 152, 194))
    # Vent louvres on right
    for y in range(80, 152, 12):
        draw.line([(178, y), (232, y)], fill=(196, 196, 190), width=3)
    save(img, "ac_front.png")


def make_grass_block():
    """Concrete hollow grass-block grid sidewalk pavers (植草砖人行道)."""
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (192, 190, 182))
    draw = ImageDraw.Draw(img)
    rng = random.Random(201)
    cell = 64
    for gy in range(0, H, cell):
        for gx in range(0, W, cell):
            dv = rng.randint(-7, 7)
            c = (194 + dv, 191 + dv, 183 + dv)
            draw.rectangle([gx + 2, gy + 2, gx + cell - 3, gy + cell - 3], fill=c, outline=(164, 162, 154), width=2)
            # 2x2 oval holes with sunlit grass/sand infill
            for hy in (18, 44):
                for hx in (18, 44):
                    if rng.random() < 0.65:
                        hc = (132 + rng.randint(-12, 12), 146 + rng.randint(-10, 10), 104 + rng.randint(-10, 10))
                    else:
                        hc = (162 + rng.randint(-8, 8), 154 + rng.randint(-8, 8), 136 + rng.randint(-8, 8))
                    draw.ellipse([gx + hx - 8, gy + hy - 8, gx + hx + 8, gy + hy + 8], fill=hc)
    save(img, "grass_block_paver.png")


def make_pebble_path():
    """Sunlit warm cobble/pebble stone path (三号楼西侧/体育馆南侧鹅卵石小径)."""
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (186, 178, 164))
    draw = ImageDraw.Draw(img)
    rng = random.Random(202)
    palette = [
        (194, 182, 166), (176, 162, 146), (208, 198, 182),
        (166, 158, 148), (188, 166, 148), (154, 152, 146),
        (202, 186, 162), (178, 174, 164),
    ]
    for _ in range(950):
        px = rng.randint(0, W - 1)
        py = rng.randint(0, H - 1)
        rx = rng.randint(6, 14)
        ry = rng.randint(5, 11)
        c = rng.choice(palette)
        draw.ellipse([px - rx, py - ry, px + rx, py + ry], fill=c, outline=(146, 140, 130), width=1)
    save(img, "pebble_path.png")


def make_yellow_courtyard_tile():
    """Yellow-buff patterned interlocking courtyard tiles (宿舍院内黄色花纹方砖)."""
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (210, 194, 148))
    draw = ImageDraw.Draw(img)
    rng = random.Random(203)
    cell = 64
    for gy in range(0, H, cell):
        for gx in range(0, W, cell):
            dv = rng.randint(-8, 8)
            base = (212 + dv, 195 + dv, 146 + dv)
            line = (182 + dv, 166 + dv, 122 + dv)
            draw.rectangle([gx + 1, gy + 1, gx + cell - 2, gy + cell - 2], fill=base, outline=(168, 156, 118), width=2)
            # Concentric quarter-arc pattern like the real photo
            draw.arc([gx + 6, gy + 6, gx + cell - 6, gy + cell - 6], 0, 360, fill=line, width=2)
            draw.arc([gx + 16, gy + 16, gx + cell - 16, gy + cell - 16], 0, 360, fill=line, width=2)
            draw.line([(gx + cell // 2, gy + 4), (gx + cell // 2, gy + cell - 4)], fill=line, width=1)
            draw.line([(gx + 4, gy + cell // 2), (gx + cell - 4, gy + cell // 2)], fill=line, width=1)
    save(img, "courtyard_yellow_tile.png")


def make_grey_sidewalk_tile():
    """Light grey patterned square sidewalk pavers (南路灰花纹方砖人行道)."""
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (202, 202, 196))
    draw = ImageDraw.Draw(img)
    rng = random.Random(204)
    cell = 64
    for gy in range(0, H, cell):
        for gx in range(0, W, cell):
            dv = rng.randint(-7, 7)
            base = (202 + dv, 202 + dv, 196 + dv)
            line = (176 + dv, 176 + dv, 170 + dv)
            draw.rectangle([gx + 1, gy + 1, gx + cell - 2, gy + cell - 2], fill=base, outline=(166, 166, 160), width=2)
            draw.arc([gx + 8, gy + 8, gx + cell - 8, gy + cell - 8], 0, 360, fill=line, width=2)
            draw.arc([gx + 18, gy + 18, gx + cell - 18, gy + cell - 18], 0, 360, fill=line, width=2)
    save(img, "grey_sidewalk_tile.png")


def make_equip_cream_brick():
    """Warm cream-yellow horizontal brick tile for 球场器械室."""
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (222, 212, 178))
    draw = ImageDraw.Draw(img)
    rng = random.Random(205)
    bw, bh = 48, 20
    for row in range(0, H // bh + 2):
        y0 = row * bh
        off = (bw // 2) if (row % 2) else 0
        for col in range(-1, W // bw + 2):
            x0 = col * bw + off
            dv = rng.randint(-7, 7)
            c = (224 + dv, 214 + dv, 178 + dv)
            draw.rectangle([x0 + 1, y0 + 1, x0 + bw - 1, y0 + bh - 1], fill=c)
    grout = (188, 180, 152)
    for y in range(0, H, bh):
        draw.line([(0, y), (W, y)], fill=grout, width=1)
    save(img, "equip_cream_brick.png")


def make_garbage_stone_tile():
    """Warm sandy-peach textured split-face stone tiles for 垃圾池 exterior walls."""
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (206, 168, 144))
    draw = ImageDraw.Draw(img)
    rng = random.Random(206)
    bw, bh = 64, 32
    for row in range(0, H // bh + 2):
        y0 = row * bh
        off = (bw // 2) if (row % 2) else 0
        for col in range(-1, W // bw + 2):
            x0 = col * bw + off
            dv = rng.randint(-12, 12)
            c = (206 + dv, 168 + dv * 3 // 4, 144 + dv * 2 // 3)
            draw.rectangle([x0 + 1, y0 + 1, x0 + bw - 2, y0 + bh - 2], fill=c, outline=(172, 142, 124), width=1)
            # Subtle split-rock highlight
            draw.line([(x0 + 6, y0 + 8), (x0 + bw - 8, y0 + 16)], fill=(222 + dv // 2, 188 + dv // 2, 166 + dv // 2), width=2)
    save(img, "garbage_stone_tile.png")


def make_speed_sign_15():
    """Circular white traffic sign with sunlit red border and bold '15'."""
    W, H = 256, 256
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    draw.ellipse([8, 8, W - 9, H - 9], fill=(242, 243, 238, 255), outline=(192, 68, 64, 255), width=24)
    f = get_font(118, bold=True)
    bbox = draw.textbbox((0, 0), "15", font=f)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    draw.text(((W - tw) // 2 - bbox[0], (H - th) // 2 - bbox[1] - 4), "15", fill=(58, 62, 66, 255), font=f)
    save(img, "sign_speed_15.png")


def make_dorm_wall_sign(num_str, fname):
    """Transparent-bg 3D-style lettering '学生宿舍 / X 号 楼' for Dorm 3/2/1 west gable walls."""
    W, H = 512, 256
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    f1 = get_font(48, bold=True)
    f2 = get_font(78, bold=True)
    t1 = "学生宿舍"
    t2 = f"{num_str}  号  楼"
    b1 = draw.textbbox((0, 0), t1, font=f1)
    b2 = draw.textbbox((0, 0), t2, font=f2)
    x1 = (W - (b1[2] - b1[0])) // 2 - b1[0]
    x2 = (W - (b2[2] - b2[0])) // 2 - b2[0]
    # Subtle drop shadow + sunlit steel-blue top line, bright off-white bottom line
    draw.text((x1 + 3, 44), t1, fill=(130, 140, 146, 170), font=f1)
    draw.text((x1, 40), t1, fill=(92, 126, 158, 255), font=f1)
    draw.text((x2 + 4, 126), t2, fill=(132, 136, 134, 190), font=f2)
    draw.text((x2, 120), t2, fill=(246, 247, 242, 255), font=f2)
    save(img, fname)


def make_dorm_bulletin_board(title, subtitle, lines, bg_tint, header_col, fname):
    """Clean sunlit campus bulletin board graphic for Dorm 2 west wall & south court wall."""
    W, H = 512, 256
    img = Image.new("RGB", (W, H), bg_tint)
    draw = ImageDraw.Draw(img)
    # Soft border
    draw.rectangle([6, 6, W - 7, H - 7], outline=(168, 176, 168), width=4)
    # Header
    f_title = get_font(34, bold=True)
    f_sub = get_font(20, bold=False)
    tb = draw.textbbox((0, 0), title, font=f_title)
    draw.text(((W - (tb[2] - tb[0])) // 2, 18), title, fill=header_col, font=f_title)
    if subtitle:
        sb = draw.textbbox((0, 0), subtitle, font=f_sub)
        draw.text(((W - (sb[2] - sb[0])) // 2, 64), subtitle, fill=(88, 114, 96), font=f_sub)
    # Neat columns of clean text blocks
    f_body = get_font(16, bold=False)
    y = 98
    for ln in lines:
        draw.text((28, y), ln, fill=(76, 84, 82), font=f_body)
        y += 28
    save(img, fname)


def make_garbage_sign():
    """Red sunlit signboard '请将垃圾倒入斗内' inside 垃圾池."""
    W, H = 512, 192
    img = Image.new("RGB", (W, H), (176, 72, 68))
    draw = ImageDraw.Draw(img)
    draw.rectangle([8, 8, W - 9, H - 9], outline=(232, 224, 214), width=4)
    f = get_font(56, bold=True)
    txt = "请将垃圾倒入斗内"
    b = draw.textbbox((0, 0), txt, font=f)
    draw.text(((W - (b[2] - b[0])) // 2 - b[0], (H - (b[3] - b[1])) // 2 - b[1]), txt, fill=(244, 240, 234), font=f)
    save(img, "garbage_sign.png")


def make_shop_fascia():
    """Sunlit coral-red Coca-Cola campus shop banner '这感觉够爽 · 可口可乐'."""
    W, H = 1024, 192
    img = Image.new("RGB", (W, H), (192, 74, 68))
    draw = ImageDraw.Draw(img)
    # Subtle lighter sunlit band
    draw.rectangle([0, 0, W, 20], fill=(208, 96, 88))
    draw.rectangle([0, H - 14, W, H], fill=(168, 62, 58))
    f_big = get_font(76, bold=True)
    f_sm = get_font(34, bold=True)
    for cx in (220, 770):
        txt = "这感觉 够爽"
        b = draw.textbbox((0, 0), txt, font=f_big)
        draw.text((cx - (b[2] - b[0]) // 2, 52), txt, fill=(248, 244, 238), font=f_big)
    # Center circular emblem
    draw.ellipse([462, 46, 562, 146], fill=(182, 62, 58), outline=(246, 240, 234), width=5)
    t = "可口可乐"
    b = draw.textbbox((0, 0), t, font=f_sm)
    draw.text((512 - (b[2] - b[0]) // 2, 78), t, fill=(248, 244, 238), font=f_sm)
    save(img, "shop_fascia_red.png")


def make_shop_poster():
    """Sunlit warm yellow beverage poster ('美汁源 果粒橙') on Campus Shop bays."""
    W, H = 256, 320
    img = Image.new("RGB", (W, H), (236, 204, 108))
    draw = ImageDraw.Draw(img)
    draw.rectangle([8, 8, W - 9, H - 9], outline=(206, 174, 88), width=4)
    # Green leaf badge
    draw.rounded_rectangle([74, 26, 182, 76], radius=14, fill=(84, 142, 76))
    f1 = get_font(26, bold=True)
    f2 = get_font(22, bold=True)
    draw.text((88, 36), "美汁源", fill=(246, 244, 232), font=f1)
    draw.text((40, 96), "经典果粒橙 校园小卖部", fill=(154, 96, 48), font=f2)
    # Stylized sunlit drink bottles at bottom
    bottle_cols = [(234, 148, 68), (228, 186, 76), (126, 172, 92), (224, 114, 96), (234, 162, 78)]
    for i, bc in enumerate(bottle_cols):
        bx = 34 + i * 40
        draw.rounded_rectangle([bx, 182, bx + 28, 286], radius=8, fill=bc, outline=(248, 244, 234), width=2)
        draw.rectangle([bx + 8, 168, bx + 20, 184], fill=(238, 238, 232))
    save(img, "shop_poster_yellow.png")


def make_shop_shutter():
    """Clean sunlit silver-white rolling shutter texture."""
    W, H = 256, 256
    img = Image.new("RGB", (W, H), (222, 224, 220))
    draw = ImageDraw.Draw(img)
    for y in range(0, H, 10):
        draw.rectangle([0, y, W, y + 6], fill=(228, 230, 226))
        draw.line([(0, y + 8), (W, y + 8)], fill=(184, 188, 186), width=2)
    save(img, "shop_shutter.png")


def make_south_court_banner():
    """Colorful school motto banner on the wall south of Dorm 1 ('遵守纪律 热爱学习')."""
    W, H = 768, 192
    img = Image.new("RGB", (W, H), (178, 214, 222))
    draw = ImageDraw.Draw(img)
    # Soft sunlit green hill at bottom
    draw.ellipse([-80, 118, W + 80, 260], fill=(138, 184, 118))
    f = get_font(74, bold=True)
    txt = "文明礼貌  遵守纪律  热爱学习"
    b = draw.textbbox((0, 0), txt, font=f)
    tx = (W - (b[2] - b[0])) // 2 - b[0]
    draw.text((tx + 3, 52), txt, fill=(246, 246, 242), font=f)
    draw.text((tx, 48), txt, fill=(196, 78, 72), font=f)
    save(img, "dorm1_south_banner.png")


def make_avenue_chalkboard(idx):
    """Fresh varied sunlit chalkboard/notice panels along the east avenue bulletin gallery."""
    W, H = 512, 256
    if idx == 0:
        # Sunlit soft slate-green chalkboard with pastel chalk art
        img = Image.new("RGB", (W, H), (92, 106, 98))
        draw = ImageDraw.Draw(img)
        draw.rectangle([10, 10, W - 11, H - 11], outline=(168, 186, 172), width=3)
        f1 = get_font(42, bold=True)
        f2 = get_font(22, bold=False)
        draw.text((130, 32), "青春向党  强国有我", fill=(242, 226, 168), font=f1)
        draw.text((54, 106), "● 弘扬合师优良传统  共建文明和谐校园", fill=(228, 236, 228), font=f2)
        draw.text((54, 146), "● 勤学笃行  立德树人  争做新时代好青年", fill=(214, 232, 218), font=f2)
        draw.text((54, 186), "● 爱护校园花草树木  保持校道整洁美观", fill=(238, 224, 194), font=f2)
        save(img, "avenue_chalk_a.png")
    elif idx == 1:
        img = Image.new("RGB", (W, H), (96, 108, 104))
        draw = ImageDraw.Draw(img)
        draw.rectangle([10, 10, W - 11, H - 11], outline=(176, 192, 184), width=3)
        f1 = get_font(40, bold=True)
        f2 = get_font(22, bold=False)
        draw.text((112, 34), "学雷锋  树新风  文明校园", fill=(238, 206, 164), font=f1)
        draw.text((58, 108), "团结友爱 · 诚实守信 · 遵纪守法 · 勤俭节约", fill=(232, 238, 232), font=f2)
        draw.text((58, 154), "合浦师范学校 / 合师附中 团委宣传部", fill=(198, 224, 212), font=f2)
        save(img, "avenue_chalk_b.png")
    else:
        # South end eco reminder poster right next to 垃圾池
        img = Image.new("RGB", (W, H), (196, 226, 228))
        draw = ImageDraw.Draw(img)
        draw.rectangle([0, 184, W, H], fill=(122, 174, 114))
        f1 = get_font(34, bold=True)
        f2 = get_font(44, bold=True)
        draw.text((186, 20), "温 馨 提 示", fill=(192, 78, 72), font=f1)
        draw.text((64, 74), "伸出您的双手，", fill=(186, 74, 70), font=f2)
        draw.text((88, 128), "捡起每一片纸屑。", fill=(186, 74, 70), font=f2)
        save(img, "avenue_eco_poster.png")


if __name__ == "__main__":
    print("Generating Round 2 sunlit textures...")
    make_dorm_white_tile()
    make_dorm_portico_stone()
    make_dorm_window()
    make_ac_front()
    make_grass_block()
    make_pebble_path()
    make_yellow_courtyard_tile()
    make_grey_sidewalk_tile()
    make_equip_cream_brick()
    make_garbage_stone_tile()
    make_speed_sign_15()
    make_dorm_wall_sign("3", "sign_dorm_3.png")
    make_dorm_wall_sign("2", "sign_dorm_2.png")
    make_dorm_wall_sign("1", "sign_dorm_1.png")
    make_dorm_bulletin_board(
        "合师附中校园安全与卫生实施细则",
        "从家出发前 → 在路上 → 到大门口 → 教室 → 宿舍",
        [
            "一、严守校门作息制度，按时进出宿舍楼",
            "二、保持宿舍内务整洁，每日开窗通风消毒",
            "三、文明礼貌待人接物，爱护校园公共设施",
            "四、规范停放电动车，严禁私拉电线充电",
        ],
        (224, 232, 220), (178, 74, 68), "dorm2_board_1.png",
    )
    make_dorm_bulletin_board(
        "56 个文明礼貌细节",
        "讲文明 · 懂礼貌 · 守纪律 · 爱校园",
        [
            "1. 对身边的人保持微笑  2. 遇到老师主动问好",
            "3. 与他人沟通真诚耐心  4. 爱护花草与校园环境",
            "5. 宿舍内不大声喧哗    6. 随手关灯节约水电",
            "7. 上下楼梯靠右慢行    8. 垃圾分类投入斗内",
        ],
        (232, 236, 228), (78, 128, 86), "dorm2_board_2.png",
    )
    make_garbage_sign()
    make_shop_fascia()
    make_shop_poster()
    make_shop_shutter()
    make_south_court_banner()
    make_avenue_chalkboard(0)
    make_avenue_chalkboard(1)
    make_avenue_chalkboard(2)
    print("Done!")
