import os, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = r"D:\code\sfhp\tools\scene\assets\north_campus"
os.makedirs(OUT, exist_ok=True)
rng = random.Random(20261215)

def get_font(size, bold=False):
    cands = (
        ["C:/Windows/Fonts/simhei.ttf", "C:/Windows/Fonts/msyhbd.ttc", "C:/Windows/Fonts/msyh.ttc"]
        if bold else
        ["C:/Windows/Fonts/msyh.ttc", "C:/Windows/Fonts/simsun.ttc", "C:/Windows/Fonts/simhei.ttf"]
    )
    for p in cands:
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

def make_plaster(name, rgb, var=7, size=512):
    img = Image.new("RGB", (size, size), rgb)
    px = img.load()
    for y in range(size):
        for x in range(size):
            n = (rng.random() - 0.5) * 2 * var + math.sin(x * 0.03 + y * 0.02) * 3
            px[x, y] = tuple(max(0, min(255, int(c + n))) for c in rgb)
    img = img.filter(ImageFilter.GaussianBlur(radius=0.8))
    save_jpg(img, name)

def make_tiled_wall(name, base, grout, cols=10, rows=20, var=5):
    W, H = 512, 512
    img = Image.new("RGB", (W, H), grout)
    draw = ImageDraw.Draw(img)
    cw, rh = W / cols, H / rows
    for r in range(rows):
        for c in range(cols):
            x0, y0 = int(c * cw) + 1, int(r * rh) + 1
            x1, y1 = int((c + 1) * cw) - 1, int((r + 1) * rh) - 1
            d = rng.randint(-var, var)
            col = tuple(max(0, min(255, ch + d)) for ch in base)
            draw.rectangle([x0, y0, x1, y1], fill=col)
    save_jpg(img, name)

# 1. Zhongshan Library: warm heritage white plaster, mint-green louvered window, lattice screen, heritage plaque
make_plaster("lib_white_plaster.jpg", (236, 236, 230), var=8)

def make_lib_green_window():
    W, H = 256, 384
    img = Image.new("RGB", (W, H), (228, 230, 224))
    draw = ImageDraw.Draw(img)
    # Outer cream trim + deep mint-green wooden frame
    draw.rectangle([6, 6, W - 7, H - 7], fill=(74, 134, 114), outline=(52, 96, 82), width=4)
    # Upper transom (2 panes)
    for cx in [20, 134]:
        draw.rectangle([cx, 20, cx + 102, 108], fill=(102, 132, 140), outline=(88, 152, 130), width=4)
        draw.line([(cx + 51, 20), (cx + 51, 108)], fill=(88, 152, 130), width=3)
    # Main twin casement panes (2x3 grids)
    for cx in [20, 134]:
        draw.rectangle([cx, 124, cx + 102, H - 22], fill=(88, 116, 126), outline=(88, 152, 130), width=4)
        for ry in [200, 278]:
            draw.line([(cx, ry), (cx + 102, ry)], fill=(88, 152, 130), width=4)
        draw.line([(cx + 51, 124), (cx + 51, H - 22)], fill=(88, 152, 130), width=3)
        # Diagonal sky sheen
        draw.polygon([(cx + 6, 128), (cx + 42, 128), (cx + 14, 240), (cx + 6, 240)], fill=(134, 162, 170))
    save_jpg(img, "lib_green_window.jpg")
make_lib_green_window()

def make_lib_lattice():
    # Decorative Republican-era circular concrete lattice screen (#02, DJI_0310_f3)
    W, H = 256, 512
    img = Image.new("RGB", (W, H), (96, 106, 98))
    draw = ImageDraw.Draw(img)
    cols, rows = 4, 8
    cw, rh = W // cols, H // rows
    for r in range(rows):
        for c in range(cols):
            x0, y0 = c * cw, r * rh
            draw.rectangle([x0, y0, x0 + cw, y0 + rh], outline=(228, 228, 220), width=6)
            draw.ellipse([x0 + 8, y0 + 8, x0 + cw - 8, y0 + rh - 8], outline=(232, 232, 224), width=5)
            draw.ellipse([x0 + 22, y0 + 22, x0 + cw - 22, y0 + rh - 22], fill=(230, 230, 222))
    save_jpg(img, "lib_lattice_screen.jpg")
make_lib_lattice()

def make_lib_plaque():
    W, H = 512, 320
    img = Image.new("RGB", (W, H), (218, 214, 202))
    draw = ImageDraw.Draw(img)
    draw.rectangle([8, 8, W - 9, H - 9], outline=(146, 140, 128), width=6)
    f1 = get_font(34, bold=True)
    f2 = get_font(62, bold=True)
    f3 = get_font(22, bold=False)
    for txt, f, y in [("合浦县文物保护单位", f1, 44), ("中山图书馆", f2, 114), ("合浦县人民政府公布", f3, 230)]:
        bb = draw.textbbox((0, 0), txt, font=f)
        draw.text(((W - (bb[2] - bb[0])) // 2, y), txt, fill=(64, 58, 52), font=f)
    save_jpg(img, "lib_heritage_plaque.jpg")
make_lib_plaque()

# 2. North Teacher Dorms (1-7): warm cream wall, cool light grey wall, residential window with security bars
make_plaster("dorm_cream_wall.jpg", (236, 225, 202), var=6)
make_plaster("dorm_grey_wall.jpg", (222, 224, 222), var=6)
make_tiled_wall("dorm_tile_cream.jpg", (235, 226, 206), (196, 188, 172), cols=12, rows=20)

def make_res_window():
    W, H = 256, 256
    img = Image.new("RGB", (W, H), (206, 210, 214))
    draw = ImageDraw.Draw(img)
    draw.rectangle([6, 6, W - 7, H - 7], fill=(104, 126, 138), outline=(182, 188, 192), width=6)
    # 2 sliding panels + subtle security cage bars
    draw.line([(W // 2, 6), (W // 2, H - 6)], fill=(198, 202, 206), width=5)
    for x in range(28, W - 20, 26):
        draw.line([(x, 10), (x, H - 10)], fill=(168, 174, 178), width=2)
    for y in [78, 168]:
        draw.line([(10, y), (W - 10, y)], fill=(168, 174, 178), width=2)
    save_jpg(img, "res_window_grille.jpg")
make_res_window()

# 3. Art Building: sunlit pastel mint-green tiled wall, vertical gold "艺术楼" wall sign, red slogan banner, red corrugated roof
make_tiled_wall("art_mint_wall.jpg", (184, 214, 202), (146, 174, 162), cols=12, rows=24, var=6)

def make_art_title_wall():
    # Vertical golden calligraphic "艺术楼" on mint-green gable wall (#02, #04, #06, #07)
    W, H = 384, 768
    img = Image.new("RGB", (W, H), (184, 214, 202))
    draw = ImageDraw.Draw(img)
    # subtle tile lines
    for y in range(0, H, 24):
        draw.line([(0, y), (W, y)], fill=(162, 192, 180), width=1)
    for x in range(0, W, 32):
        draw.line([(x, 0), (x, H)], fill=(162, 192, 180), width=1)
    f = get_font(120, bold=True)
    for idx, ch in enumerate(["艺", "术", "楼"]):
        bb = draw.textbbox((0, 0), ch, font=f)
        tw = bb[2] - bb[0]
        cx = (W - tw) // 2
        cy = 150 + idx * 170
        draw.text((cx + 4, cy + 4), ch, fill=(108, 92, 52), font=f)
        draw.text((cx, cy), ch, fill=(224, 190, 92), font=f)
    save_jpg(img, "art_title_wall.jpg")
make_art_title_wall()

def make_art_slogan():
    # Rooftop red slogan "做21世纪新一代教师" (#01, #08, #09, #10)
    W, H = 1024, 160
    img = Image.new("RGB", (W, H), (238, 242, 240))
    draw = ImageDraw.Draw(img)
    draw.rectangle([4, 4, W - 5, H - 5], outline=(196, 204, 200), width=4)
    f = get_font(66, bold=True)
    txt = "做 21 世 纪 新 一 代 教 师"
    bb = draw.textbbox((0, 0), txt, font=f)
    draw.text(((W - (bb[2] - bb[0])) // 2, 42), txt, fill=(198, 52, 46), font=f)
    save_jpg(img, "art_rooftop_slogan.jpg")
make_art_slogan()

def make_red_metal_roof():
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (176, 86, 74))
    draw = ImageDraw.Draw(img)
    for c in range(24):
        x0 = int(c * W / 24)
        x1 = int((c + 1) * W / 24)
        for dx in range(x1 - x0):
            s = math.sin(dx / max(1, x1 - x0) * math.pi) * 20 - 10
            draw.line([(x0 + dx, 0), (x0 + dx, H)], fill=(int(178 + s), int(86 + s * 0.6), int(74 + s * 0.6)))
    save_jpg(img, "art_red_roof.jpg")
make_red_metal_roof()

# 4. East Teacher Dorm (9F) & High-rise Teacher Apartments (12F)
make_tiled_wall("te_cream_tile.jpg", (236, 232, 224), (196, 192, 184), cols=12, rows=20)
make_tiled_wall("te_coral_tile.jpg", (214, 152, 138), (178, 120, 108), cols=10, rows=20)
make_tiled_wall("apt_apricot_tile.jpg", (222, 168, 134), (186, 136, 106), cols=10, rows=20)
make_tiled_wall("apt_white_tile.jpg", (240, 240, 236), (200, 202, 198), cols=12, rows=20)

print("All north campus textures generated!")
