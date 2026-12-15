"""Generate sunlit, human-eye-calibrated textures for Round 3:
Office Building, Teaching 1 & 2, Central Courts, Dongpo Well,
Fuzhong Teaching Building, Comprehensive Building (blush-pink rotunda),
South Dorm 5 (kiosk + bike shed + values board), and South Dorm 4.
"""
import os
import math
import random
from PIL import Image, ImageDraw, ImageFont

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


def make_office_mosaic():
    """Crisp sunlit white-grey speckled ceramic mosaic tile for Office Building."""
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (226, 230, 226))
    draw = ImageDraw.Draw(img)
    rng = random.Random(301)
    cell = 8
    for y in range(0, H, cell):
        for x in range(0, W, cell):
            r = rng.random()
            if r < 0.22:
                c = (182 + rng.randint(-8, 8), 192 + rng.randint(-8, 8), 186 + rng.randint(-8, 8))
            elif r < 0.45:
                c = (212 + rng.randint(-6, 6), 218 + rng.randint(-6, 6), 214 + rng.randint(-6, 6))
            else:
                c = (236 + rng.randint(-6, 6), 238 + rng.randint(-6, 6), 234 + rng.randint(-6, 6))
            draw.rectangle([x, y, x + cell - 2, y + cell - 2], fill=c)
    save(img, "office_mosaic.png")


def make_office_lattice():
    """Decorative hollow concrete floral lattice block for Office NW stairwell tower."""
    W, H = 256, 512
    img = Image.new("RGB", (W, H), (108, 114, 112))
    draw = ImageDraw.Draw(img)
    cell = 64
    stone = (210, 212, 206)
    for y in range(0, H, cell):
        for x in range(0, W, cell):
            draw.rectangle([x, y, x + cell - 1, y + cell - 1], outline=stone, width=7)
            draw.ellipse([x + 10, y + 10, x + cell - 10, y + cell - 10], outline=stone, width=5)
            draw.line([(x + cell // 2, y + 4), (x + cell // 2, y + cell - 4)], fill=stone, width=4)
            draw.line([(x + 4, y + cell // 2), (x + cell - 4, y + cell // 2)], fill=stone, width=4)
    save(img, "office_lattice.png")


def make_office_led_screen():
    """Sunlit dark-slate campus LED display mounted over Office south portico."""
    W, H = 512, 320
    img = Image.new("RGB", (W, H), (66, 72, 76))
    draw = ImageDraw.Draw(img)
    draw.rectangle([6, 6, W - 7, H - 7], outline=(218, 222, 220), width=10)
    draw.rectangle([18, 18, W - 19, H - 19], fill=(74, 80, 84))
    f1 = get_font(44, bold=True)
    f2 = get_font(32, bold=True)
    t1 = "合 浦 师 范 学 校"
    t2 = "学高为师  ·  身正为范"
    b1 = draw.textbbox((0, 0), t1, font=f1)
    b2 = draw.textbbox((0, 0), t2, font=f2)
    draw.text(((W - (b1[2] - b1[0])) // 2, 92), t1, fill=(238, 134, 114), font=f1)
    draw.text(((W - (b2[2] - b2[0])) // 2, 178), t2, fill=(236, 208, 148), font=f2)
    save(img, "office_led_screen.png")


def make_office_boards():
    """3-panel study-tips bulletin boards on Office west gable wall (exact real titles)."""
    W, H = 1024, 320
    img = Image.new("RGB", (W, H), (236, 238, 234))
    draw = ImageDraw.Draw(img)
    panels = [
        (12, 336, "语文提分技巧", (184, 78, 74), (236, 240, 246)),
        (348, 676, "初三数学的学习方法及技巧", (74, 146, 84), (238, 244, 236)),
        (688, 1012, "中考英语复习重点及方法指导", (188, 86, 68), (246, 238, 234)),
    ]
    ft = get_font(22, bold=True)
    for x0, x1, title, hc, bg in panels:
        draw.rectangle([x0, 10, x1, H - 10], fill=bg, outline=(154, 160, 156), width=4)
        draw.rectangle([x0 + 4, 14, x1 - 4, 58], fill=hc)
        b = draw.textbbox((0, 0), title, font=ft)
        tw = b[2] - b[0]
        draw.text((x0 + (x1 - x0 - tw) // 2, 24), title, fill=(248, 248, 244), font=ft)
        for col in range(2):
            cx = x0 + 16 + col * ((x1 - x0 - 36) // 2)
            cw = (x1 - x0 - 44) // 2
            draw.rectangle([cx, 68, cx + cw, 84], fill=(142, 162, 178))
            for row in range(7):
                y = 94 + row * 28
                draw.rectangle([cx, y, cx + cw, y + 12], fill=(186, 194, 190))
    save(img, "office_boards.png")


def make_office_win_bronze():
    """Crisp sunlit bronze-framed multi-pane window for Office Building south facade."""
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (118, 96, 84))
    draw = ImageDraw.Draw(img)
    # Outer bronze frame
    draw.rectangle([0, 0, W - 1, H - 1], fill=(104, 86, 76), outline=(146, 128, 114), width=8)
    # Sunlit warm-tinted reflective glass interior
    for y in range(14, H - 14):
        t = (y - 14) / (H - 28)
        c = (int(116 - 28 * t), int(108 - 26 * t), int(102 - 22 * t))
        draw.line([(14, y), (W - 15, y)], fill=c)
    # Soft diagonal sky highlight
    draw.polygon([(20, 20), (220, 20), (110, 240), (20, 240)], fill=(134, 126, 118))
    # Crisp bronze mullions (top transom + vertical center)
    fc = (96, 78, 68)
    draw.rectangle([10, 152, W - 11, 166], fill=fc)
    draw.rectangle([W // 2 - 7, 10, W // 2 + 7, H - 11], fill=fc)
    draw.rectangle([10, 10, W - 11, 22], fill=fc)
    draw.rectangle([10, H - 22, W - 11, H - 10], fill=fc)
    save(img, "office_win_bronze.png")


def make_office_wood_win():
    """Warm sunlit wooden 4-pane corridor window for Office Building north facade."""
    W, H = 256, 256
    img = Image.new("RGB", (W, H), (124, 92, 74))
    draw = ImageDraw.Draw(img)
    draw.rectangle([0, 0, W - 1, H - 1], fill=(124, 92, 74))
    draw.rectangle([14, 14, W - 15, H - 15], fill=(92, 98, 96))
    draw.rectangle([10, 86, W - 11, 98], fill=(124, 92, 74))
    draw.rectangle([W // 2 - 6, 10, W // 2 + 6, H - 11], fill=(124, 92, 74))
    save(img, "office_wood_win.png")


def make_office_safety_easel():
    """Sunlit pale-green '安全教育知识宣传专栏' easel display board flanking Office south portico."""
    W, H = 512, 320
    img = Image.new("RGB", (W, H), (236, 244, 228))
    draw = ImageDraw.Draw(img)
    draw.rectangle([6, 6, W - 7, H - 7], outline=(124, 168, 106), width=6)
    draw.rectangle([10, 10, W - 11, 64], fill=(142, 192, 118))
    f = get_font(32, bold=True)
    t = "安全教育知识宣传专栏"
    b = draw.textbbox((0, 0), t, font=f)
    draw.text(((W - (b[2] - b[0])) // 2, 18), t, fill=(248, 250, 244), font=f)
    for col in range(3):
        cx = 22 + col * 160
        draw.rectangle([cx, 80, cx + 144, 100], fill=(116, 164, 98))
        for r in range(7):
            draw.rectangle([cx, 110 + r * 26, cx + 144, 124 + r * 26], fill=(184, 198, 174))
    save(img, "office_safety_easel.png")


def make_office_corridor_board():
    """'党务政务公开栏' board inside Office north breezeway."""
    W, H = 512, 256
    img = Image.new("RGB", (W, H), (222, 224, 218))
    draw = ImageDraw.Draw(img)
    draw.rectangle([8, 8, W - 9, H - 9], fill=(236, 238, 232), outline=(128, 132, 128), width=6)
    f = get_font(36, bold=True)
    t = "党 务 政 务 公 开 栏"
    b = draw.textbbox((0, 0), t, font=f)
    draw.text(((W - (b[2] - b[0])) // 2, 18), t, fill=(176, 68, 62), font=f)
    draw.rectangle([28, 78, W - 29, H - 24], fill=(118, 128, 122), outline=(172, 176, 170), width=4)
    for i in range(4):
        x0 = 44 + i * 108
        draw.rectangle([x0, 96, x0 + 88, H - 40], fill=(232, 234, 226))
    save(img, "office_corridor_board.png")


def make_mosaic_stone_path():
    """Colorful broken-stone flagstone courtyard path in front of Office Building."""
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (206, 202, 194))
    draw = ImageDraw.Draw(img)
    rng = random.Random(302)
    colors = [
        (206, 154, 148), (222, 198, 186), (176, 176, 170),
        (194, 142, 138), (218, 214, 204), (168, 178, 172),
    ]
    step = 48
    for gy in range(0, H, step):
        for gx in range(0, W, step):
            pts = [
                (gx + rng.randint(2, 12), gy + rng.randint(2, 12)),
                (gx + step - rng.randint(2, 12), gy + rng.randint(2, 10)),
                (gx + step - rng.randint(2, 10), gy + step - rng.randint(2, 12)),
                (gx + rng.randint(2, 12), gy + step - rng.randint(2, 10)),
            ]
            draw.polygon(pts, fill=rng.choice(colors), outline=(188, 184, 178))
    save(img, "office_mosaic_path.png")


def make_t12_vertical_tile():
    """Crisp sunlit vertical-strip white ceramic tiles (6.5cm x 25cm real ratio) for T1 & T2."""
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (210, 214, 212))
    draw = ImageDraw.Draw(img)
    rng = random.Random(311)
    tw, th = 16, 64  # exact 1:4 vertical tile proportion!
    for y in range(0, H, th):
        for x in range(0, W, tw):
            dv = rng.randint(-5, 5)
            c = (240 + dv, 242 + dv, 238 + dv)
            draw.rectangle([x + 1, y + 1, x + tw - 2, y + th - 2], fill=c)
    save(img, "t12_vertical_tile.png")


def make_t1_windows():
    """Ultra-crisp sunlit aluminum-frame classroom & stairwell windows for Teaching Building 1."""
    # 1) Tripartite wide classroom window [2-pane][4-pane][2-pane] with top transom
    W, H = 1024, 384
    img = Image.new("RGB", (W, H), (232, 234, 230))
    draw = ImageDraw.Draw(img)
    # Outer white/silver frame + pale grey-green tinted glass
    draw.rectangle([0, 0, W - 1, H - 1], fill=(224, 228, 226))
    for y in range(12, H - 12):
        t = (y - 12) / (H - 24)
        c = (int(116 - 24 * t), int(134 - 22 * t), int(128 - 20 * t))
        draw.line([(12, y), (W - 13, y)], fill=c)
    # Subtle soft interior curtains / ceiling bands for depth
    for rx0, rx1 in [(28, 110), (320, 440), (770, 880)]:
        draw.rectangle([rx0, 120, rx1, H - 16], fill=(104, 122, 118))
    # Top transom bar + mullions (3 distinct sub-windows separated by wider plaster piers!)
    fc = (232, 236, 234)
    pier = (238, 240, 236)
    draw.rectangle([0, 104, W - 1, 116], fill=fc)
    # Major vertical structural mullions dividing [2-pane] | [4-pane] | [2-pane]
    draw.rectangle([266, 0, 294, H - 1], fill=pier)
    draw.rectangle([730, 0, 758, H - 1], fill=pier)
    # Inner aluminum sash bars
    for sx in (134, 404, 512, 620, 888):
        draw.rectangle([sx - 4, 8, sx + 4, H - 9], fill=fc)
    # Outer crisp frame border
    draw.rectangle([0, 0, W - 1, 12], fill=fc)
    draw.rectangle([0, H - 14, W - 1, H - 1], fill=fc)
    draw.rectangle([0, 0, 12, H - 1], fill=fc)
    draw.rectangle([W - 13, 0, W - 1, H - 1], fill=fc)
    save(img, "t1_win_tripartite.png")

    # 2) Double-pane crisp classroom window (T1 5F west annex & single bays)
    W2, H2 = 512, 384
    img2 = Image.new("RGB", (W2, H2), (226, 230, 228))
    draw2 = ImageDraw.Draw(img2)
    for y in range(12, H2 - 12):
        t = (y - 12) / (H2 - 24)
        c = (int(108 - 22 * t), int(134 - 20 * t), int(126 - 18 * t))
        draw2.line([(12, y), (W2 - 13, y)], fill=c)
    draw2.rectangle([0, 108, W2 - 1, 120], fill=fc)
    for sx in (170, 342):
        draw2.rectangle([sx - 5, 8, sx + 5, H2 - 9], fill=fc)
    draw2.rectangle([0, 0, W2 - 1, 12], fill=fc)
    draw2.rectangle([0, H2 - 14, W2 - 1, H2 - 1], fill=fc)
    draw2.rectangle([0, 0, 12, H2 - 1], fill=fc)
    draw2.rectangle([W2 - 13, 0, W2 - 1, H2 - 1], fill=fc)
    save(img2, "t1_win_double.png")

    # 3) Full-height 4-story vertical stairwell window (1024px tall — ZERO blur!)
    W3, H3 = 256, 1024
    img3 = Image.new("RGB", (W3, H3), (156, 174, 188))  # grey-blue plaster border frame
    draw3 = ImageDraw.Draw(img3)
    draw3.rectangle([12, 12, W3 - 13, H3 - 13], fill=(228, 232, 230))
    tier_h = (H3 - 36) // 4
    for fl in range(4):
        y0 = 18 + fl * tier_h
        y1 = y0 + tier_h - 14
        # Glass pane gradient (slight bright sky reflection on upper flights)
        for y in range(y0 + 6, y1 - 6):
            t = (y - y0) / max(1, (y1 - y0))
            base = 172 if fl == 0 else (152 if fl == 1 else 138)
            c = (int(base - 24 * t), int(base + 10 - 22 * t), int(base + 6 - 18 * t))
            draw3.line([(18, y), (W3 - 19, y)], fill=c)
        # Grid mullions inside each floor flight
        draw3.rectangle([W3 // 2 - 4, y0, W3 // 2 + 4, y1], fill=fc)
        for frac in (0.33, 0.66):
            my = int(y0 + (y1 - y0) * frac)
            draw3.rectangle([16, my - 3, W3 - 17, my + 3], fill=fc)
        # Floor landing spandrel divider
        draw3.rectangle([14, y1, W3 - 15, y1 + 14], fill=(208, 214, 214))
    save(img3, "t1_stair_window.png")


def make_t1_east_boards():
    """Exact 2 posters on Teaching 1 east gable: 《道德与法治》与历史 + 初中化学和物理的学习方法."""
    W, H = 1024, 320
    img = Image.new("RGB", (W, H), (236, 238, 234))
    draw = ImageDraw.Draw(img)
    # Left board: 《道德与法治》和历史的学习方法总结
    draw.rectangle([10, 10, 502, H - 10], fill=(240, 244, 238), outline=(124, 178, 122), width=6)
    draw.rectangle([18, 18, 494, 58], fill=(226, 238, 224))
    f_t = get_font(23, bold=True)
    t1 = "《道德与法治》和历史的学习方法总结"
    b1 = draw.textbbox((0, 0), t1, font=f_t)
    draw.text((18 + (476 - (b1[2] - b1[0])) // 2, 24), t1, fill=(186, 68, 66), font=f_t)
    for col, hdr in [(28, (112, 124, 168)), (264, (176, 84, 90))]:
        draw.rectangle([col, 68, col + 216, 86], fill=hdr)
        for r in range(8):
            draw.rectangle([col, 96 + r * 24, col + 216, 108 + r * 24], fill=(176, 184, 180))
    # Right board: 初中化学和物理的学习方法
    draw.rectangle([522, 10, W - 10, H - 10], fill=(244, 246, 224), outline=(126, 184, 102), width=6)
    draw.rectangle([530, 18, W - 18, 58], fill=(196, 226, 152))
    t2 = "初中化学和物理的学习方法"
    b2 = draw.textbbox((0, 0), t2, font=f_t)
    draw.text((530 + (476 - (b2[2] - b2[0])) // 2, 24), t2, fill=(192, 66, 60), font=f_t)
    for col, hdr in [(540, (98, 154, 178)), (776, (186, 98, 84))]:
        draw.rectangle([col, 68, col + 216, 86], fill=hdr)
        for r in range(8):
            draw.rectangle([col, 96 + r * 24, col + 216, 108 + r * 24], fill=(182, 190, 174))
    save(img, "t1_east_boards.png")


def make_t1_calligraphy_plaque():
    """Vertical off-white plaque '合浦师范学校 中文学科 東坡書法室' on T1 1F corridor."""
    W, H = 256, 512
    img = Image.new("RGB", (W, H), (236, 236, 230))
    draw = ImageDraw.Draw(img)
    draw.rectangle([8, 8, W - 9, H - 9], outline=(172, 172, 166), width=4)
    f_sm = get_font(22, bold=True)
    f_lg = get_font(54, bold=True)
    for i, ch in enumerate("合浦师范学校"):
        draw.text((196, 26 + i * 28), ch, fill=(72, 74, 72), font=f_sm)
    for i, ch in enumerate("中文学科"):
        draw.text((34, 42 + i * 32), ch, fill=(72, 74, 72), font=f_sm)
    for i, ch in enumerate("東坡書法室"):
        draw.text((98, 146 + i * 66), ch, fill=(64, 66, 64), font=f_lg)
    save(img, "t1_calligraphy_plaque.png")


def make_t2_win_green():
    """Crisp sunlit 6-pane green classroom window & barred 1F/2F green window for Teaching 2."""
    # 1) Upper-floor crisp 6-pane green window
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (236, 238, 234))
    draw = ImageDraw.Draw(img)
    draw.rectangle([6, 6, W - 7, H - 7], fill=(92, 142, 122), outline=(238, 240, 236), width=12)
    for y in range(18, H - 18):
        t = (y - 18) / (H - 36)
        c = (int(108 - 22 * t), int(156 - 24 * t), int(136 - 20 * t))
        draw.line([(18, y), (W - 19, y)], fill=c)
    fc = (238, 240, 236)
    draw.rectangle([6, 148, W - 7, 162], fill=fc)
    draw.rectangle([166, 6, 180, H - 7], fill=fc)
    draw.rectangle([332, 6, 346, H - 7], fill=fc)
    save(img, "t2_win_green.png")

    # 2) 1F/2F green window with graceful arched white security burglar bars (防盗网)
    img2 = img.copy()
    d2 = ImageDraw.Draw(img2)
    bar = (212, 216, 212)
    for bx in range(44, W - 30, 52):
        d2.line([(bx, 16), (bx, H - 16)], fill=bar, width=4)
    for by in (100, 224, 344, 444):
        d2.line([(16, by), (W - 16, by)], fill=bar, width=4)
    # Decorative top fan arches
    for ax0, ax1 in [(20, 250), (262, W - 20)]:
        d2.arc([ax0, 18, ax1, 148], 180, 360, fill=bar, width=4)
    save(img2, "t2_win_barred.png")


def make_t1_t2_signs():
    """Crisp 3D lettering '第 一 教 学 楼' & '第 二 教 学 楼'."""
    for fname, txt in [("t1_sign.png", "第   一   教   学   楼"), ("t2_sign.png", "第  二  教  学  楼")]:
        W, H = 768, 192
        img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        f = get_font(86, bold=True)
        b = draw.textbbox((0, 0), txt, font=f)
        tx = (W - (b[2] - b[0])) // 2 - b[0]
        ty = (H - (b[3] - b[1])) // 2 - b[1]
        draw.text((tx + 5, ty + 6), txt, fill=(116, 126, 134, 180), font=f)
        draw.text((tx, ty), txt, fill=(248, 250, 248, 255), font=f)
        save(img, fname)


def make_t2_motto_strip(label, body, fname):
    """High-res 2048px sunlit corridor parapet motto strip for Teaching 2 (2F-5F): blue label + white 3D motto."""
    W, H = 2048, 160
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    f = get_font(76, bold=True)
    # Left 2-char label in crisp sky-blue
    draw.text((222, 42), label, fill=(102, 148, 196, 150), font=f)
    draw.text((218, 38), label, fill=(84, 142, 200, 255), font=f)
    # Right 8-char motto in crisp raised white 3D lettering with soft grey drop shadow
    draw.text((644, 43), body, fill=(142, 152, 162, 175), font=f)
    draw.text((640, 38), body, fill=(246, 248, 248, 255), font=f)
    save(img, fname)


def make_t2_porch_and_gates():
    """Details inside T2 SW curved-arch porch, iron collapsible gates, signs, pink tiles & drain grate."""
    # 1) Silver diamond-lattice collapsible iron gate (伸缩铁拉门)
    W, H = 512, 512
    img = Image.new("RGBA", (W, H), (56, 62, 66, 215))  # shaded interior behind gate
    draw = ImageDraw.Draw(img)
    silver = (224, 228, 230, 255)
    for x in range(16, W, 42):
        draw.rectangle([x, 0, x + 7, H], fill=silver)
    for y_row in (110, 260, 410):
        for x in range(0, W, 84):
            draw.ellipse([x + 6, y_row - 52, x + 88, y_row + 52], outline=silver, width=5)
    draw.rectangle([0, 0, W, 12], fill=silver)
    draw.rectangle([0, H - 12, W, H], fill=silver)
    save(img, "iron_gate_diamond.png")

    # 2) Stacked '无烟校园 / 禁止吸烟' + '温馨提示 您已进入监控区域' wall signs
    Ws, Hs = 256, 384
    imgs = Image.new("RGB", (Ws, Hs), (240, 242, 238))
    ds = ImageDraw.Draw(imgs)
    # Top blue/yellow no-smoking sign
    ds.rectangle([8, 8, Ws - 9, 184], fill=(42, 114, 188), outline=(232, 234, 230), width=4)
    ds.text((26, 20), "无烟校园", fill=(246, 248, 244), font=get_font(26, bold=True))
    ds.rectangle([142, 26, Ws - 22, 146], fill=(238, 212, 72))
    ds.ellipse([160, 38, 218, 96], outline=(204, 62, 56), width=6)
    ds.line([(168, 46), (210, 88)], fill=(204, 62, 56), width=6)
    ds.text((152, 106), "禁止吸烟", fill=(196, 58, 52), font=get_font(18, bold=True))
    for r in range(5):
        ds.rectangle([22, 62 + r * 20, 130, 72 + r * 20], fill=(214, 228, 242))
    # Bottom blue CCTV sign
    ds.rectangle([8, 198, Ws - 9, Hs - 10], fill=(46, 102, 178), outline=(232, 234, 230), width=4)
    ds.text((62, 210), "温 馨 提 示", fill=(246, 248, 244), font=get_font(24, bold=True))
    ds.rectangle([22, 254, 92, 344], outline=(240, 244, 248), width=5)
    ds.text((106, 258), "您已进入", fill=(242, 228, 112), font=get_font(30, bold=True))
    ds.text((106, 304), "监控区域", fill=(242, 228, 112), font=get_font(30, bold=True))
    save(imgs, "nosmoking_cctv_sign.png")

    # 3) T2 SW Porch pink notice board (粉红公告栏)
    Wp, Hp = 512, 320
    imgp = Image.new("RGB", (Wp, Hp), (236, 186, 194))
    dp = ImageDraw.Draw(imgp)
    dp.rectangle([6, 6, Wp - 7, Hp - 7], outline=(196, 172, 168), width=8)
    for bx, by, bw, bh in [(30, 36, 120, 140), (168, 36, 140, 150), (336, 44, 126, 160), (54, 194, 110, 88)]:
        dp.rectangle([bx, by, bx + bw, by + bh], fill=(246, 244, 240), outline=(214, 198, 196), width=2)
    save(imgp, "t2_porch_pink_board.png")

    # 4) T2 SW Porch coral-red '合师附中 值日岗' podium
    Wd, Hd = 256, 320
    imgd = Image.new("RGB", (Wd, Hd), (218, 114, 110))
    dd = ImageDraw.Draw(imgd)
    dd.rectangle([6, 6, Wd - 7, Hd - 7], outline=(238, 226, 192), width=6)
    dd.text((34, 24), "合师附中", fill=(246, 236, 172), font=get_font(44, bold=True))
    for i, ch in enumerate("值日岗"):
        dd.text((92, 92 + i * 70), ch, fill=(248, 242, 182), font=get_font(62, bold=True))
    save(imgd, "t2_duty_podium.png")

    # 5) Warm pink embossed square sidewalk bricks along T2 north walkway
    Wt, Ht = 512, 512
    imgt = Image.new("RGB", (Wt, Ht), (194, 142, 140))
    dt = ImageDraw.Draw(imgt)
    rng = random.Random(312)
    cell = 64
    for y in range(0, Ht, cell):
        for x in range(0, Wt, cell):
            dv = rng.randint(-8, 8)
            dt.rectangle([x + 2, y + 2, x + cell - 3, y + cell - 3], fill=(208 + dv, 154 + dv, 150 + dv))
            dt.ellipse([x + 12, y + 12, x + cell - 13, y + cell - 13], outline=(188 + dv, 136 + dv, 134 + dv), width=2)
    save(imgt, "pink_embossed_tile.png")

    # 6) Slotted concrete drainage trench grate along T1/T2 east lawn edge
    Wg, Hg = 512, 128
    imgg = Image.new("RGB", (Wg, Hg), (206, 206, 200))
    dg = ImageDraw.Draw(imgg)
    for x in range(12, Wg, 28):
        dg.rectangle([x, 22, x + 12, Hg - 22], fill=(116, 118, 114))
    save(imgg, "drain_grate.png")


def make_comp_pink_wall():
    """Sunlit soft blush-pink plaster exterior for Comprehensive Building (综合楼)."""
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (236, 224, 226))
    draw = ImageDraw.Draw(img)
    rng = random.Random(303)
    for _ in range(3000):
        x = rng.randint(0, W - 1)
        y = rng.randint(0, H - 1)
        dv = rng.randint(-6, 5)
        draw.point((x, y), fill=(236 + dv, 224 + dv, 226 + dv))
    # Subtle horizontal architectural seam lines
    for y in (128, 256, 384):
        draw.line([(0, y), (W, y)], fill=(216, 206, 208), width=2)
    save(img, "comp_pink_wall.png")


def make_comp_win_4pane():
    """Wide 4-pane horizontal sunlit classroom window for Comprehensive Building."""
    W, H = 512, 256
    img = Image.new("RGB", (W, H), (222, 224, 220))
    draw = ImageDraw.Draw(img)
    draw.rectangle([6, 6, W - 7, H - 7], fill=(108, 134, 132), outline=(228, 228, 224), width=8)
    for y in range(14, H - 14):
        t = (y - 14) / (H - 28)
        c = (int(132 - 26 * t), int(152 - 24 * t), int(148 - 22 * t))
        draw.line([(14, y), (W - 15, y)], fill=c)
    fc = (224, 226, 222)
    draw.rectangle([6, 78, W - 7, 86], fill=fc)
    for x in (128, 256, 384):
        draw.rectangle([x - 4, 6, x + 4, H - 7], fill=fc)
    save(img, "comp_win_4pane.png")


def make_fuzhong_emblem():
    """Sky-blue atom-over-book emblem + '附 中 教 学 楼' for Fuzhong Teaching Building east gable."""
    W, H = 512, 512
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    blue = (128, 168, 202, 255)
    cx, cy = 256, 170
    # Stylized atom ellipses
    draw.ellipse([cx - 64, cy - 28, cx + 64, cy + 28], outline=blue, width=10)
    draw.ellipse([cx - 28, cy - 64, cx + 28, cy + 64], outline=blue, width=10)
    draw.ellipse([cx - 14, cy - 14, cx + 14, cy + 14], fill=blue)
    # Open book arc underneath
    draw.chord([cx - 96, cy + 40, cx + 4, cy + 116], 180, 360, fill=blue)
    draw.chord([cx - 4, cy + 40, cx + 96, cy + 116], 180, 360, fill=blue)
    # Text '附 中 教 学 楼'
    f = get_font(62, bold=True)
    txt = "附  中  教  学  楼"
    b = draw.textbbox((0, 0), txt, font=f)
    tx = (W - (b[2] - b[0])) // 2 - b[0]
    draw.text((tx + 3, 355), txt, fill=(144, 152, 160, 140), font=f)
    draw.text((tx, 352), txt, fill=(122, 158, 188, 255), font=f)
    save(img, "fuzhong_emblem.png")


def make_boulder_textures():
    """Sunlit natural dark-granite landscape boulders: '合师附中' (red) & '和谐博学 笃行创新' (light)."""
    # 1) Upright boulder '合师附中'
    W, H = 256, 384
    img = Image.new("RGB", (W, H), (108, 106, 102))
    draw = ImageDraw.Draw(img)
    rng = random.Random(304)
    for _ in range(2500):
        dv = rng.randint(-14, 14)
        draw.point((rng.randint(0, W - 1), rng.randint(0, H - 1)), fill=(108 + dv, 106 + dv, 102 + dv))
    f = get_font(64, bold=True)
    for i, ch in enumerate("合师附中"):
        draw.text((96, 46 + i * 74), ch, fill=(196, 72, 66), font=f)
    save(img, "boulder_fuzhong.png")

    # 2) Horizontal boulder '和谐 博学 / 笃行 创新'
    W2, H2 = 384, 256
    img2 = Image.new("RGB", (W2, H2), (114, 112, 106))
    draw2 = ImageDraw.Draw(img2)
    for _ in range(2500):
        dv = rng.randint(-14, 14)
        draw2.point((rng.randint(0, W2 - 1), rng.randint(0, H2 - 1)), fill=(114 + dv, 112 + dv, 106 + dv))
    f2 = get_font(48, bold=True)
    draw2.text((76, 66), "和谐  博学", fill=(232, 228, 214), font=f2)
    draw2.text((76, 134), "笃行  创新", fill=(232, 228, 214), font=f2)
    save(img2, "boulder_motto.png")


def make_well_textures():
    """Dongpo Well stele ('東 坡 井') and flanking historical plaques."""
    # Stele slab
    W, H = 256, 512
    img = Image.new("RGB", (W, H), (192, 186, 172))
    draw = ImageDraw.Draw(img)
    draw.rectangle([10, 10, W - 11, H - 11], outline=(162, 156, 144), width=6)
    f = get_font(104, bold=True)
    for i, ch in enumerate("東坡井"):
        draw.text((76, 58 + i * 134), ch, fill=(68, 122, 86), font=f)
    save(img, "well_stele.png")

    # Heritage white plaque
    W2, H2 = 384, 256
    img2 = Image.new("RGB", (W2, H2), (236, 234, 226))
    draw2 = ImageDraw.Draw(img2)
    draw2.rectangle([8, 8, W2 - 9, H2 - 9], outline=(172, 168, 160), width=4)
    f_sm = get_font(22, bold=True)
    f_lg = get_font(54, bold=True)
    draw2.text((54, 42), "广西壮族自治区文物保护单位", fill=(94, 96, 92), font=f_sm)
    draw2.text((92, 102), "东 坡 井", fill=(72, 74, 70), font=f_lg)
    draw2.text((78, 188), "合浦师范学校 · 历史古迹", fill=(116, 118, 112), font=f_sm)
    save(img2, "well_heritage.png")

    # Wooden red-brown plaque
    img3 = Image.new("RGB", (W2, H2), (138, 86, 74))
    draw3 = ImageDraw.Draw(img3)
    draw3.rectangle([10, 10, W2 - 11, H2 - 11], outline=(196, 164, 132), width=4)
    draw3.text((132, 26), "东坡井简介", fill=(242, 230, 198), font=get_font(26, bold=True))
    f_b = get_font(16, bold=False)
    for idx, ln in enumerate([
        "北宋元符三年（1100年），文学家",
        "苏东坡途径合浦居此，凿井取水，",
        "后人感念其德，尊称「东坡井」。",
        "清泉甘冽，历千年而不竭。",
    ]):
        draw3.text((34, 78 + idx * 34), ln, fill=(236, 226, 206), font=f_b)
    save(img3, "well_intro.png")


def make_values_board():
    """12-panel '社会主义核心价值观' freestanding board outside South Dorm 5 bike shed."""
    W, H = 1024, 256
    img = Image.new("RGB", (W, H), (242, 240, 232))
    draw = ImageDraw.Draw(img)
    draw.rectangle([6, 6, W - 7, H - 7], outline=(198, 156, 128), width=5)
    f_h = get_font(34, bold=True)
    title = "社 会 主 义 核 心 价 值 观"
    b = draw.textbbox((0, 0), title, font=f_h)
    draw.text(((W - (b[2] - b[0])) // 2, 14), title, fill=(192, 74, 68), font=f_h)
    words = ["富强", "民主", "文明", "和谐", "自由", "平等", "公正", "法治", "爱国", "敬业", "诚信", "友善"]
    f_w = get_font(22, bold=True)
    bw = (W - 36) / 12
    tints = [(234, 242, 234), (244, 238, 232), (234, 240, 246)]
    for i, w in enumerate(words):
        x0 = int(18 + i * bw)
        x1 = int(x0 + bw - 6)
        draw.rectangle([x0, 62, x1, H - 16], fill=tints[i % 3], outline=(188, 194, 186), width=2)
        draw.text((x0 + 18, 86), w[0], fill=(186, 76, 70), font=f_w)
        draw.text((x0 + 18, 120), w[1], fill=(186, 76, 70), font=f_w)
        draw.ellipse([x0 + 14, 170, x1 - 14, 220], fill=(166, 202, 152))
    save(img, "values_board.png")


def make_post_kiosk():
    """Sunlit green '中国邮政 CHINA POST 报刊亭' north front (beige fascia) & west side (dark-green fascia)."""
    # 1) North front facing east-west road: warm pale-beige fascia '中国邮政 CHINA POST 报刊亭'
    W, H = 384, 320
    img = Image.new("RGB", (W, H), (112, 174, 144))
    draw = ImageDraw.Draw(img)
    draw.rectangle([0, 0, W, 68], fill=(214, 212, 198), outline=(142, 144, 134), width=3)
    draw.text((48, 14), "中国邮政", fill=(62, 86, 68), font=get_font(26, bold=True))
    draw.text((54, 44), "CHINA POST", fill=(86, 102, 88), font=get_font(13, bold=True))
    draw.text((196, 14), "报 刊 亭", fill=(56, 68, 60), font=get_font(36, bold=True))
    for y in range(72, H, 10):
        draw.rectangle([8, y, W - 9, y + 6], fill=(124, 184, 154))
        draw.line([(8, y + 8), (W - 9, y + 8)], fill=(90, 146, 118), width=2)
    draw.rectangle([0, 68, 10, H], fill=(184, 190, 186))
    draw.rectangle([W - 10, 68, W, H], fill=(184, 190, 186))
    save(img, "post_kiosk.png")

    # 2) West side facing north-south road: dark-green fascia '中国邮政 CHINA POST'
    W2, H2 = 256, 320
    img2 = Image.new("RGB", (W2, H2), (112, 174, 144))
    draw2 = ImageDraw.Draw(img2)
    draw2.rectangle([0, 0, W2, 68], fill=(66, 114, 90))
    draw2.text((66, 14), "中国邮政", fill=(238, 242, 232), font=get_font(28, bold=True))
    draw2.text((78, 46), "CHINA POST", fill=(214, 228, 214), font=get_font(14, bold=True))
    for y in range(72, H2, 10):
        draw2.rectangle([8, y, W2 - 9, y + 6], fill=(124, 184, 154))
        draw2.line([(8, y + 8), (W2 - 9, y + 8)], fill=(90, 146, 118), width=2)
    save(img2, "post_kiosk_side.png")


def make_honor_roll_boards():
    """Two wide bright green-yellow '合师附中 2021 年秋季学期表彰 (一)(二)' honor roll boards on Dorm 5 west gable."""
    W, H = 1024, 320
    img = Image.new("RGB", (W, H), (226, 236, 178))
    draw = ImageDraw.Draw(img)
    # Dark green outer glass frame & center divider
    draw.rectangle([4, 4, W - 5, H - 5], outline=(76, 104, 82), width=10)
    draw.rectangle([W // 2 - 6, 4, W // 2 + 6, H - 5], fill=(76, 104, 82))
    # Sunlit green header gradient bar
    for px0, title in [(14, "合师附中 2021 年秋季学期表彰（一）"), (W // 2 + 10, "合师附中 2021 年秋季学期表彰（二）")]:
        pw = W // 2 - 22
        draw.rectangle([px0, 14, px0 + pw, 62], fill=(156, 206, 114))
        draw.text((px0 + 38, 22), title, fill=(192, 66, 58), font=get_font(24, bold=True))
        # Left board: student portrait grid; right board: dense honor list columns
        if px0 < 100:
            for r in range(3):
                for c in range(11):
                    rx = px0 + 24 + c * 40
                    ry = 84 + r * 66
                    draw.rectangle([rx, ry, rx + 30, ry + 42], fill=(138, 186, 212), outline=(238, 242, 234), width=2)
                    draw.ellipse([rx + 8, ry + 8, rx + 22, ry + 24], fill=(224, 198, 178))
                    draw.rectangle([rx + 4, ry + 45, rx + 26, ry + 52], fill=(104, 118, 96))
        else:
            for col in range(5):
                cx = px0 + 20 + col * 92
                draw.rectangle([cx, 78, cx + 78, 96], fill=(122, 168, 96))
                for row in range(12):
                    ry = 104 + row * 16
                    draw.rectangle([cx + 2, ry, cx + 74, ry + 8], fill=(136, 148, 124))
    save(img, "honor_roll_boards.png")


def make_guard_psy_board():
    """'抗击疫情 · 中学生如何维护心理健康' bulletin board on the blue-roofed guard room."""
    W, H = 512, 256
    img = Image.new("RGB", (W, H), (224, 232, 206))
    draw = ImageDraw.Draw(img)
    draw.rectangle([6, 6, W - 7, H - 7], outline=(112, 126, 98), width=5)
    draw.text((34, 18), "抗击疫情 · 中学生如何维护心理健康？", fill=(186, 72, 66), font=get_font(25, bold=True))
    for col in range(3):
        cx = 24 + col * 160
        for row in range(7):
            draw.rectangle([cx, 72 + row * 24, cx + 140, 84 + row * 24], fill=(154, 168, 140))
    save(img, "guard_psy_board.png")


def make_office_mandarin_sign():
    """White board with red '请讲普通话 / 请写规范字' inside Office south portico."""
    W, H = 512, 256
    img = Image.new("RGB", (W, H), (242, 242, 238))
    draw = ImageDraw.Draw(img)
    draw.rectangle([6, 6, W - 7, H - 7], outline=(188, 190, 186), width=4)
    f = get_font(76, bold=True)
    draw.text((58, 34), "请讲普通话", fill=(196, 68, 62), font=f)
    draw.text((58, 134), "请写规范字", fill=(196, 68, 62), font=f)
    save(img, "office_mandarin_sign.png")


def make_dorm4_sign():
    """Transparent '附中学生宿舍 / 4 号 楼' sign for South Dorm 4 (南苑宿舍)."""
    W, H = 512, 256
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    f1 = get_font(44, bold=True)
    f2 = get_font(68, bold=True)
    t1, t2 = "附中学生宿舍", "4  号  楼"
    b1 = draw.textbbox((0, 0), t1, font=f1)
    b2 = draw.textbbox((0, 0), t2, font=f2)
    draw.text(((W - (b1[2] - b1[0])) // 2, 46), t1, fill=(92, 128, 168, 255), font=f1)
    draw.text(((W - (b2[2] - b2[0])) // 2, 124), t2, fill=(132, 148, 164, 255), font=f2)
    save(img, "dorm4_sign.png")


def make_yellow_marble():
    """Warm golden-yellow marble tiles for court edge 2-tier bleacher steps."""
    W, H = 512, 256
    img = Image.new("RGB", (W, H), (222, 178, 114))
    draw = ImageDraw.Draw(img)
    rng = random.Random(305)
    tw, th = 128, 128
    for gy in range(0, H, th):
        for gx in range(0, W, tw):
            dv = rng.randint(-10, 10)
            draw.rectangle([gx + 1, gy + 1, gx + tw - 2, gy + th - 2], fill=(224 + dv, 178 + dv, 114 + dv))
            for _ in range(18):
                sx = rng.randint(gx + 6, gx + tw - 6)
                sy = rng.randint(gy + 6, gy + th - 6)
                draw.ellipse([sx - 8, sy - 5, sx + 8, sy + 5], fill=(236 + dv // 2, 196 + dv // 2, 134 + dv // 2))
    for x in range(0, W, tw):
        draw.line([(x, 0), (x, H)], fill=(192, 152, 98), width=2)
    for y in range(0, H, th):
        draw.line([(0, y), (W, y)], fill=(192, 152, 98), width=2)
    save(img, "yellow_marble.png")


if __name__ == "__main__":
    print("Generating Round 3 sunlit textures...")
    make_office_mosaic()
    make_office_lattice()
    make_office_led_screen()
    make_office_boards()
    make_office_win_bronze()
    make_office_wood_win()
    make_office_safety_easel()
    make_office_corridor_board()
    make_mosaic_stone_path()
    make_t12_vertical_tile()
    make_t1_windows()
    make_t1_east_boards()
    make_t1_calligraphy_plaque()
    make_t2_win_green()
    make_t1_t2_signs()
    make_t2_motto_strip("校  训", "学 高 为 师    身 正 为 范", "t2_motto_1.png")
    make_t2_motto_strip("校  风", "团 结 进 取    为 人 师 表", "t2_motto_2.png")
    make_t2_motto_strip("教  风", "热 情 严 格    教 书 育 人", "t2_motto_3.png")
    make_t2_motto_strip("学  风", "勤 奋 求 实    博 学 多 能", "t2_motto_4.png")
    make_t2_porch_and_gates()
    make_comp_pink_wall()
    make_comp_win_4pane()
    make_fuzhong_emblem()
    make_boulder_textures()
    make_well_textures()
    make_values_board()
    make_post_kiosk()
    make_honor_roll_boards()
    make_guard_psy_board()
    make_office_mandarin_sign()
    make_dorm4_sign()
    make_yellow_marble()
    print("Done!")
