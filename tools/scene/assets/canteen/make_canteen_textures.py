import os, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = r"D:\code\sfhp\tools\scene\assets\canteen"
os.makedirs(OUT, exist_ok=True)
rng = random.Random(20261214)

def get_font(size, bold=False):
    candidates = (
        ["C:/Windows/Fonts/simhei.ttf", "C:/Windows/Fonts/msyhbd.ttc", "C:/Windows/Fonts/msyh.ttc"]
        if bold else
        ["C:/Windows/Fonts/msyh.ttc", "C:/Windows/Fonts/simsun.ttc", "C:/Windows/Fonts/simhei.ttf"]
    )
    for p in candidates:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()

def save_jpg(img, name, q=88):
    p = os.path.join(OUT, name)
    img.convert("RGB").save(p, "JPEG", quality=q, optimize=True)
    print(f"  saved {name} ({os.path.getsize(p)//1024} KB)")

def make_plaster(name, base_rgb, var=9, streak=5, size=512):
    img = Image.new("RGB", (size, size), base_rgb)
    px = img.load()
    for y in range(size):
        row_shift = math.sin(y * 2 * math.pi / size * 3) * (var * 0.25)
        for x in range(size):
            n = (rng.random() - 0.5) * 2 * var + row_shift
            n += math.sin(x * 2 * math.pi / size * 5 + y * 2 * math.pi / size * 2) * streak
            r = max(0, min(255, int(base_rgb[0] + n)))
            g = max(0, min(255, int(base_rgb[1] + n)))
            b = max(0, min(255, int(base_rgb[2] + n)))
            px[x, y] = (r, g, b)
    img = img.filter(ImageFilter.GaussianBlur(radius=0.8))
    save_jpg(img, name)

# 1. Canteen warm sunlit yellow wall (#ecd08d)
make_plaster("canteen_yellow_wall.jpg", (236, 208, 141), var=7, streak=4)

# 2. Canteen wing warm apricot-orange wall (#e7b77e)
make_plaster("wing_orange_wall.jpg", (231, 183, 126), var=8, streak=5)

# 3. Old hall weathered sunlit off-white plaster (#e6e5de)
make_plaster("hall_white_plaster.jpg", (230, 229, 222), var=9, streak=6)

# 4. Traditional Lingnan grey clay tile roof (seamless corrugated tiles)
def make_clay_roof():
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (146, 145, 140))
    draw = ImageDraw.Draw(img)
    cols = 16
    cw = W / cols
    for c in range(cols):
        x0 = int(c * cw)
        x1 = int((c + 1) * cw)
        tone = rng.randint(-8, 8)
        # corrugated trough -> ridge
        for dx in range(x1 - x0):
            u = dx / max(1, (x1 - x0))
            shade = math.sin(u * math.pi) * 22 - 11
            r = max(0, min(255, int(142 + tone + shade)))
            g = max(0, min(255, int(141 + tone + shade)))
            b = max(0, min(255, int(136 + tone + shade)))
            draw.line([(x0 + dx, 0), (x0 + dx, H)], fill=(r, g, b))
    # horizontal tile overlaps
    rows = 12
    rh = H / rows
    for r in range(rows):
        y = int(r * rh)
        draw.line([(0, y), (W, y)], fill=(104, 102, 98), width=2)
        draw.line([(0, y + 2), (W, y + 2)], fill=(168, 166, 160), width=1)
    save_jpg(img, "old_clay_tile_roof.jpg")
make_clay_roof()

# 5. Canteen sliding aluminum window (4 panes, sunlit sky/interior reflections)
def make_canteen_window():
    W, H = 512, 256
    img = Image.new("RGB", (W, H), (218, 222, 224))
    draw = ImageDraw.Draw(img)
    # outer aluminum frame
    draw.rectangle([0, 0, W - 1, H - 1], fill=(208, 212, 215), outline=(145, 152, 158), width=4)
    # 4 vertical glass panes
    panes = 4
    pad = 10
    pw = (W - pad * 2) // panes
    for i in range(panes):
        x0 = pad + i * pw + 4
        x1 = pad + (i + 1) * pw - 4
        y0, y1 = pad + 4, H - pad - 4
        # subtle vertical gradient sky-blue-grey glass
        for y in range(y0, y1):
            t = (y - y0) / max(1, (y1 - y0))
            r = int(112 + (1 - t) * 42)
            g = int(134 + (1 - t) * 44)
            b = int(146 + (1 - t) * 42)
            draw.line([(x0, y), (x1, y)], fill=(r, g, b))
        # diagonal sunlit highlight band
        draw.polygon([(x0 + 8, y0), (x0 + 38, y0), (x0 + 10, y1), (x0, y1)], fill=(168, 188, 198))
        draw.rectangle([x0, y0, x1, y1], outline=(196, 202, 206), width=3)
    save_jpg(img, "canteen_glass_win.jpg")
make_canteen_window()

# 6. Pergola white vertical ceramic tiles (seamless)
def make_ceramic_tiles(name, base, grout, cols=8, rows=16):
    W, H = 512, 512
    img = Image.new("RGB", (W, H), grout)
    draw = ImageDraw.Draw(img)
    cw, rh = W / cols, H / rows
    for r in range(rows):
        for c in range(cols):
            x0, y0 = int(c * cw) + 2, int(r * rh) + 2
            x1, y1 = int((c + 1) * cw) - 2, int((r + 1) * rh) - 2
            d = rng.randint(-6, 6)
            col = tuple(max(0, min(255, ch + d)) for ch in base)
            draw.rectangle([x0, y0, x1, y1], fill=col)
            # subtle glossy top edge
            hi = tuple(min(255, ch + 10) for ch in col)
            draw.line([(x0, y0), (x1, y0)], fill=hi, width=1)
    save_jpg(img, name)

make_ceramic_tiles("pergola_white_tile.jpg", (236, 238, 236), (175, 178, 176), cols=8, rows=12)
make_ceramic_tiles("pergola_blue_tile.jpg", (68, 178, 214), (48, 134, 166), cols=10, rows=6)
make_ceramic_tiles("substation_white_tile.jpg", (234, 236, 235), (182, 185, 184), cols=12, rows=12)

# 7. Pergola floor vintage warm yellow terrazzo/mosaic tile (from photo #30)
def make_pergola_floor():
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (222, 208, 168))
    draw = ImageDraw.Draw(img)
    # 4x4 ornamental terrazzo tiles with soft floral/diamond motif
    n = 4
    s = W // n
    for r in range(n):
        for c in range(n):
            x0, y0 = c * s, r * s
            cx, cy = x0 + s // 2, y0 + s // 2
            d = rng.randint(-7, 7)
            draw.rectangle([x0 + 2, y0 + 2, x0 + s - 2, y0 + s - 2],
                           fill=(224 + d, 210 + d, 172 + d), outline=(182, 172, 146), width=2)
            # warm coral/teal/ochre vintage geometric motif
            draw.polygon([(cx, y0 + 14), (x0 + s - 14, cy), (cx, y0 + s - 14), (x0 + 14, cy)],
                         outline=(192, 142, 118), fill=(216, 198, 160))
            draw.ellipse([cx - 18, cy - 18, cx + 18, cy + 18], fill=(208, 166, 132), outline=(165, 150, 128))
            draw.ellipse([cx - 6, cy - 6, cx + 6, cy + 6], fill=(150, 172, 162))
    # subtle pebble flecks
    for _ in range(1800):
        x, y = rng.randint(0, W - 1), rng.randint(0, H - 1)
        col = rng.choice([(200, 188, 152), (236, 226, 196), (176, 164, 138)])
        draw.point((x, y), fill=col)
    save_jpg(img, "pergola_mosaic_floor.jpg")
make_pergola_floor()

# 8. Reddish weathered concrete court east of canteen (from photos #12, #15, #23)
def make_red_court():
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (186, 138, 136))
    px = img.load()
    for y in range(H):
        for x in range(W):
            w = math.sin(x * 0.04) * math.cos(y * 0.035) * 12 + (rng.random() - 0.5) * 16
            # slight weathered pale grey patches
            fade = max(0.0, math.sin(x * 0.02 + y * 0.015)) * 18
            r = max(0, min(255, int(184 + w + fade * 0.3)))
            g = max(0, min(255, int(138 + w + fade * 0.85)))
            b = max(0, min(255, int(136 + w + fade * 0.85)))
            px[x, y] = (r, g, b)
    img = img.filter(ImageFilter.GaussianBlur(radius=0.7))
    save_jpg(img, "red_court_paving.jpg")
make_red_court()

# 9. Canteen East Main Glass Door + Granite Frame + Golden Plaque (#17)
def make_canteen_door():
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (236, 208, 141))
    draw = ImageDraw.Draw(img)
    # Red-brown granite surround
    draw.rectangle([36, 92, W - 36, H], fill=(154, 98, 86), outline=(120, 74, 64), width=3)
    # Inner aluminum door frame
    draw.rectangle([66, 122, W - 66, H], fill=(182, 196, 204), outline=(218, 222, 226), width=6)
    # Glass interior hint (bright dining room tables & fans)
    for y in range(130, H):
        t = (y - 130) / (H - 130)
        c = int(165 - t * 45)
        draw.line([(72, y), (W - 72, y)], fill=(c - 8, c + 4, c + 12))
    # 4 glass door panels (two sliding center leaves + two fixed side panels)
    for x in [164, 256, 348]:
        draw.line([(x, 126), (x, H)], fill=(214, 220, 224), width=5)
    # Blue-white horizontal safety band with school name
    draw.rectangle([72, 316, W - 72, 344], fill=(42, 118, 178))
    f_sm = get_font(18, bold=True)
    draw.text((135, 320), "广西壮族自治区合浦师范学校", fill=(245, 250, 255), font=f_sm)
    # Stainless handles
    draw.rectangle([238, 290, 246, 370], fill=(224, 228, 232))
    draw.rectangle([266, 290, 274, 370], fill=(224, 228, 232))
    # Golden "示范食堂" plaque above door
    draw.rectangle([212, 22, 300, 82], fill=(212, 184, 112), outline=(146, 116, 62), width=3)
    f_pl = get_font(18, bold=True)
    draw.text((220, 42), "示范食堂", fill=(102, 66, 30), font=f_pl)
    # White small notice board left of plaque
    draw.rectangle([144, 38, 202, 78], fill=(242, 244, 246), outline=(170, 176, 182), width=2)
    save_jpg(img, "canteen_main_door.jpg")
make_canteen_door()

# 10. Hall Food Safety & Campus Publicity Board (#22, DJI_0297_f3)
def make_safety_board():
    W, H = 512, 256
    img = Image.new("RGB", (W, H), (236, 242, 240))
    draw = ImageDraw.Draw(img)
    draw.rectangle([0, 0, W - 1, H - 1], outline=(58, 152, 138), width=14)
    draw.rectangle([14, 14, W - 14, 62], fill=(64, 162, 148))
    f_t = get_font(30, bold=True)
    draw.text((146, 20), "食品安全宣传栏", fill=(250, 252, 250), font=f_t)
    # 3 neat poster cards inside
    for i in range(3):
        x0 = 28 + i * 156
        draw.rectangle([x0, 76, x0 + 142, 232], fill=(248, 248, 242), outline=(182, 198, 192), width=2)
        draw.rectangle([x0 + 8, 84, x0 + 134, 112], fill=(92, 174, 156))
        for ln in range(5):
            y = 124 + ln * 18
            draw.line([(x0 + 12, y), (x0 + 128, y)], fill=(156, 164, 162), width=3)
    save_jpg(img, "hall_safety_board.jpg")
make_safety_board()

# 11. West Gate Paifang Western Plaque ("合浦县东坡亭景区", from photo #69)
def make_west_plaque():
    W, H = 1024, 256
    img = Image.new("RGB", (W, H), (146, 86, 68))
    draw = ImageDraw.Draw(img)
    # Decorative painted border
    draw.rectangle([6, 6, W - 7, H - 7], outline=(232, 214, 182), width=10)
    draw.rectangle([20, 20, W - 21, H - 21], outline=(196, 146, 102), width=4)
    f_cn = get_font(86, bold=True)
    f_en = get_font(30, bold=False)
    cn = "合浦县东坡亭景区"
    en = "Hepu  Dongpo  Pavilion  Scenic  Area"
    bb = draw.textbbox((0, 0), cn, font=f_cn)
    tw = bb[2] - bb[0]
    draw.text(((W - tw) // 2, 46), cn, fill=(248, 240, 224), font=f_cn)
    bb2 = draw.textbbox((0, 0), en, font=f_en)
    tw2 = bb2[2] - bb2[0]
    draw.text(((W - tw2) // 2, 164), en, fill=(238, 224, 202), font=f_en)
    save_jpg(img, "west_gate_plaque_w.jpg")
make_west_plaque()

# 12. West Gate Paifang Eastern Painted Frieze (campus side, from photo #02, #59)
def make_east_plaque():
    W, H = 1024, 256
    img = Image.new("RGB", (W, H), (222, 214, 196))
    draw = ImageDraw.Draw(img)
    draw.rectangle([8, 8, W - 9, H - 9], outline=(126, 146, 164), width=14)
    draw.rectangle([28, 28, W - 29, H - 29], outline=(176, 152, 126), width=4)
    draw.ellipse([W // 2 - 190, 44, W // 2 + 190, H - 44], fill=(214, 208, 194), outline=(124, 148, 168), width=8)
    save_jpg(img, "west_gate_plaque_e.jpg")
make_east_plaque()

# 13. West Gate Traditional Ornamental Iron Gate (#59, #69)
def make_west_iron_gate():
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (176, 188, 194))
    draw = ImageDraw.Draw(img)
    # Traditional Chinese lattice pattern on light blue-grey sheet metal
    draw.rectangle([4, 4, W - 5, H - 5], outline=(122, 134, 142), width=8)
    for y in range(40, H - 20, 64):
        draw.line([(12, y), (W - 12, y)], fill=(138, 150, 158), width=4)
    for x in range(48, W - 20, 64):
        draw.line([(x, 12), (x, H - 12)], fill=(138, 150, 158), width=4)
    # Center decorative quatrefoil medallions
    for cy in [140, 280, 410]:
        for cx in [128, 384]:
            draw.ellipse([cx - 34, cy - 22, cx + 34, cy + 22], outline=(112, 124, 134), width=4)
    # Red "温馨提示" notice sign mounted on gate (visible in #69)
    draw.rectangle([320, 175, 445, 315], fill=(196, 56, 52), outline=(235, 215, 195), width=3)
    f_n = get_font(22, bold=True)
    draw.text((338, 186), "温馨提示", fill=(252, 238, 190), font=f_n)
    for k in range(5):
        draw.line([(334, 224 + k * 15), (432, 224 + k * 15)], fill=(246, 226, 214), width=2)
    save_jpg(img, "west_gate_iron.jpg")
make_west_iron_gate()

# 14. Emerald Green Glazed Lingnan Roof Tiles (West Gate Paifang, from #69)
def make_green_glaze():
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (62, 136, 108))
    draw = ImageDraw.Draw(img)
    cols = 14
    cw = W / cols
    for c in range(cols):
        x0, x1 = int(c * cw), int((c + 1) * cw)
        for dx in range(x1 - x0):
            u = dx / max(1, (x1 - x0))
            s = math.sin(u * math.pi)
            r = int(42 + s * 44)
            g = int(112 + s * 66)
            b = int(86 + s * 46)
            draw.line([(x0 + dx, 0), (x0 + dx, H)], fill=(r, g, b))
    # Horizontal bamboo-joint glazed tile bands
    for r in range(8):
        y = int(r * H / 8)
        draw.line([(0, y), (W, y)], fill=(36, 86, 68), width=3)
        draw.line([(0, y + 3), (W, y + 3)], fill=(114, 184, 148), width=2)
    save_jpg(img, "glaze_green_roof.jpg")
make_green_glaze()

print("All canteen textures generated successfully!")
