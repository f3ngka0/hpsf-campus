# -*- coding: utf-8 -*-
"""Generate sunlit, human-eye calibrated textures for sports-complex region:
Gymnasium, Open Stage, Flanking Annexes, Flag Platform, Track & Field, 7 Basketball Courts.
"""
import os, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = os.path.dirname(os.path.abspath(__file__))

def get_font(size, bold=False):
    candidates = [
        r"C:\Windows\Fonts\msyhbd.ttc" if bold else r"C:\Windows\Fonts\msyh.ttc",
        r"C:\Windows\Fonts\simhei.ttf",
        r"C:\Windows\Fonts\simsun.ttc",
    ]
    for p in candidates:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()

def add_noise(img, amp=8, seed=1):
    rng = random.Random(seed)
    px = img.load()
    w, h = img.size
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            d = rng.randint(-amp, amp)
            px[x, y] = (max(0, min(255, r+d)), max(0, min(255, g+d)), max(0, min(255, b+d)))
    return img

def make_gym_wall():
    # Bright sunlit warm off-white terrazzo/plaster wall (never dark/gloomy)
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (222, 220, 212))
    draw = ImageDraw.Draw(img)
    rng = random.Random(101)
    # Subtle soft plaster variation
    for _ in range(900):
        x = rng.randint(0, W-1)
        y = rng.randint(0, H-1)
        r = rng.randint(8, 36)
        c = rng.randint(212, 230)
        draw.ellipse([x-r, y-r, x+r, y+r], fill=(c, c-1, c-6))
    img = img.filter(ImageFilter.GaussianBlur(6))
    draw = ImageDraw.Draw(img)
    # Subtle architectural panel joints (horizontal & vertical)
    for y in range(0, H, 128):
        draw.line([(0, y), (W, y)], fill=(195, 193, 185), width=2)
    for x in range(0, W, 128):
        draw.line([(x, 0), (x, H)], fill=(200, 198, 190), width=1)
    add_noise(img, 5, 11)
    img.save(os.path.join(OUT, "gym_wall.png"))

def make_gym_plinth():
    W, H = 256, 256
    img = Image.new("RGB", (W, H), (168, 170, 165))
    draw = ImageDraw.Draw(img)
    rng = random.Random(102)
    for _ in range(1500):
        x, y = rng.randint(0, W-1), rng.randint(0, H-1)
        c = rng.randint(148, 186)
        draw.point((x, y), fill=(c, c+1, c-2))
    for x in range(0, W, 64):
        draw.line([(x, 0), (x, H)], fill=(145, 147, 142), width=2)
    add_noise(img, 6, 12)
    img.save(os.path.join(OUT, "gym_plinth.png"))

def make_gym_roof():
    # Sunlit medium weathered grey waterproof membrane with pale transverse seam bands (DJI_0975_f5 / DJI_0320)
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (138, 142, 146))
    draw = ImageDraw.Draw(img)
    rng = random.Random(103)
    for _ in range(700):
        x, y = rng.randint(0, W), rng.randint(0, H)
        rw, rh = rng.randint(14, 52), rng.randint(14, 52)
        c = rng.randint(122, 158)
        draw.ellipse([x-rw, y-rh, x+rw, y+rh], fill=(c, c+2, c+4))
    img = img.filter(ImageFilter.GaussianBlur(8))
    draw = ImageDraw.Draw(img)
    # Transverse pale seam strips running across roof slope (along U=X intervals)
    for x in range(32, W, 64):
        draw.rectangle([x-4, 0, x+4, H], fill=(176, 180, 182))
        draw.line([(x, 0), (x, H)], fill=(118, 122, 126), width=1)
    # Subtle longitudinal purlin lines
    for y in range(64, H, 128):
        draw.line([(0, y), (W, y)], fill=(125, 129, 133), width=2)
    add_noise(img, 6, 13)
    img.save(os.path.join(OUT, "gym_roof.png"))

def make_gym_win_tall():
    # Classic school gymnasium multi-pane steel window (3 cols x 4 rows, bright sky-tinted glass)
    W, H = 256, 320
    img = Image.new("RGB", (W, H), (190, 195, 192))
    draw = ImageDraw.Draw(img)
    # Outer recessed frame
    draw.rectangle([4, 4, W-5, H-5], fill=(130, 145, 148), outline=(110, 116, 114), width=4)
    cols, rows = 3, 4
    pad = 12
    cw = (W - pad*2) / cols
    rh = (H - pad*2) / rows
    for r in range(rows):
        for c in range(cols):
            x0 = int(pad + c * cw + 3)
            y0 = int(pad + r * rh + 3)
            x1 = int(pad + (c+1) * cw - 3)
            y1 = int(pad + (r+1) * rh - 3)
            # Pleasant sunlit sky reflection gradient inside glass pane
            base_r = 128 + (rows - r) * 8 + (c % 2) * 5
            base_g = 152 + (rows - r) * 8 + (c % 2) * 4
            base_b = 156 + (rows - r) * 9
            draw.rectangle([x0, y0, x1, y1], fill=(base_r, base_g, base_b))
            # Soft diagonal glass highlight
            draw.polygon([(x0+2, y0+2), (x1-10, y0+2), (x0+2, y1-14)], fill=(min(255, base_r+22), min(255, base_g+22), min(255, base_b+20)))
            draw.rectangle([x0, y0, x1, y1], outline=(165, 172, 170), width=2)
    # Main horizontal transom bar
    mid_y = int(pad + 2 * rh)
    draw.rectangle([6, mid_y-4, W-6, mid_y+4], fill=(175, 180, 176))
    img.save(os.path.join(OUT, "gym_win_tall.png"))

def make_gym_win_high():
    # Upper clerestory tilted louver windows (EV0w4 / EaUw4)
    W, H = 256, 128
    img = Image.new("RGB", (W, H), (112, 122, 124))
    draw = ImageDraw.Draw(img)
    draw.rectangle([0, 0, W-1, H-1], outline=(185, 188, 184), width=8)
    # 4 vertical bays with angled glass vent panes
    for i in range(4):
        x0 = 12 + i * 58
        x1 = x0 + 52
        draw.rectangle([x0, 12, x1, H-12], fill=(92, 108, 112))
        # Tilted sash bar
        draw.polygon([(x0+6, 14), (x0+22, 14), (x0+34, H-14), (x0+18, H-14)], fill=(168, 176, 175))
        draw.rectangle([x0, 12, x1, H-12], outline=(160, 166, 164), width=2)
    img.save(os.path.join(OUT, "gym_win_high.png"))

def make_gym_boards_west():
    # 6 colorful school bulletin boards + blue refuge signs along gym west wall (EVkw4 / EV0w4)
    W, H = 1024, 256
    img = Image.new("RGB", (W, H), (222, 220, 212))
    draw = ImageDraw.Draw(img)
    f_sm = get_font(22, True)
    f_xs = get_font(15, False)
    # Two clusters of boards (3 left + 3 right) matching EVkw4
    boards = [
        (30, 82, 210, 210, (242, 244, 240), (205, 65, 58), "校园文化宣传栏"),
        (225, 82, 405, 210, (240, 246, 250), (55, 125, 190), "体育健康知识"),
        (420, 82, 540, 210, (245, 242, 232), (210, 130, 50), "团委公告"),
        (585, 82, 745, 210, (236, 246, 236), (62, 145, 82), "文明校园公约"),
        (760, 82, 985, 210, (240, 245, 238), (58, 138, 90), "合浦师范风采展"),
    ]
    # Blue refuge signs above left boards
    draw.rectangle([165, 16, 265, 70], fill=(38, 108, 185), outline=(235, 240, 245), width=2)
    draw.text((175, 22), "防震减灾", fill=(255, 255, 255), font=f_xs)
    draw.text((175, 44), "避难场所", fill=(255, 255, 255), font=f_xs)
    draw.rectangle([278, 22, 395, 68], fill=(42, 112, 188), outline=(235, 240, 245), width=2)
    draw.text((286, 36), "应急疏散示意图", fill=(255, 255, 255), font=f_xs)

    rng = random.Random(201)
    for x0, y0, x1, y1, bg, hdr, title in boards:
        # Silver aluminum frame
        draw.rectangle([x0-4, y0-4, x1+4, y1+4], fill=(178, 184, 188), outline=(120, 126, 130), width=2)
        draw.rectangle([x0, y0, x1, y1], fill=bg)
        draw.rectangle([x0, y0, x1, y0+28], fill=hdr)
        draw.text((x0+10, y0+4), title, fill=(255, 255, 255), font=f_xs)
        # Mock poster photos & text lines
        px0 = x0 + 10
        while px0 + 42 < x1:
            col = (rng.randint(150, 225), rng.randint(165, 225), rng.randint(155, 225))
            draw.rectangle([px0, y0+36, px0+38, y0+74], fill=col, outline=(180, 180, 180))
            for ly in range(y0+82, y1-10, 8):
                draw.line([(px0, ly), (px0+36, ly)], fill=(140, 145, 150), width=2)
            px0 += 46
    img.save(os.path.join(OUT, "gym_boards_west.png"))

def make_gym_boards_east():
    # 3 blue notice plaques on gym east wall (EZ0w4)
    W, H = 512, 160
    img = Image.new("RGB", (W, H), (222, 220, 212))
    draw = ImageDraw.Draw(img)
    f = get_font(20, True)
    titles = ["防震减灾", "运动安全", "场馆须知"]
    for i, t in enumerate(titles):
        x0 = 36 + i * 156
        draw.rectangle([x0, 28, x0+128, 128], fill=(42, 114, 192), outline=(240, 244, 248), width=3)
        draw.text((x0+24, 52), t, fill=(255, 255, 255), font=f)
        for ly in range(88, 118, 9):
            draw.line([(x0+18, ly), (x0+110, ly)], fill=(210, 228, 248), width=2)
    img.save(os.path.join(OUT, "gym_boards_east.png"))

def make_assoc_sign():
    # West annex door header & 6 club plaques (EcGFOC: 合浦师范学校 体育协会 + 6 silver club plaques)
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (218, 216, 208))
    draw = ImageDraw.Draw(img)
    f_hdr = get_font(22, True)
    f_sub = get_font(24, True)
    f_plq = get_font(15, True)
    # Top gold brass plaque
    draw.rectangle([168, 20, 344, 122], fill=(214, 184, 102), outline=(142, 112, 48), width=4)
    draw.text((192, 36), "合浦师范学校", fill=(45, 32, 18), font=f_hdr)
    draw.text((208, 72), "体育协会", fill=(45, 32, 18), font=f_sub)
    # Center closed double steel grey door
    draw.rectangle([166, 146, 346, 508], fill=(176, 182, 186), outline=(118, 124, 128), width=4)
    draw.line([(256, 148), (256, 506)], fill=(110, 116, 120), width=4)
    draw.rectangle([178, 162, 246, 320], outline=(146, 152, 156), width=2)
    draw.rectangle([266, 162, 334, 320], outline=(146, 152, 156), width=2)
    draw.rectangle([178, 336, 246, 492], outline=(146, 152, 156), width=2)
    draw.rectangle([266, 336, 334, 492], outline=(146, 152, 156), width=2)
    # Door handles
    draw.rectangle([242, 318, 250, 354], fill=(102, 106, 110))
    draw.rectangle([262, 318, 270, 354], fill=(102, 106, 110))
    # Left 3 silver plaques & right 3 silver plaques
    left_clubs = ["乒乓球俱乐部", "篮球俱乐部", "足球俱乐部"]
    right_clubs = ["武术俱乐部", "排球俱乐部", "羽毛球俱乐部"]
    for i in range(3):
        y0 = 154 + i * 102
        draw.rectangle([38, y0, 154, y0+90], fill=(228, 232, 234), outline=(138, 144, 148), width=2)
        draw.text((52, y0+14), "合浦师范学校", fill=(55, 60, 68), font=f_plq)
        draw.text((50, y0+48), left_clubs[i], fill=(42, 48, 56), font=f_plq)
        draw.rectangle([358, y0, 474, y0+90], fill=(228, 232, 234), outline=(138, 144, 148), width=2)
        draw.text((372, y0+14), "合浦师范学校", fill=(55, 60, 68), font=f_plq)
        draw.text((370, y0+48), right_clubs[i], fill=(42, 48, 56), font=f_plq)
    img.save(os.path.join(OUT, "assoc_sign.png"))

def make_refuge_sign():
    W, H = 256, 256
    img = Image.new("RGB", (W, H), (36, 108, 188))
    draw = ImageDraw.Draw(img)
    draw.rectangle([8, 8, W-9, H-9], outline=(245, 248, 252), width=6)
    f = get_font(48, True)
    draw.text((32, 54), "防震减灾", fill=(255, 255, 255), font=f)
    draw.text((32, 138), "避难场所", fill=(255, 255, 255), font=f)
    img.save(os.path.join(OUT, "refuge_sign.png"))

def make_stage_paver():
    # Light warm cream-grey square outdoor floor tiles around flag platform & stage wings (Ea0w4 / DV0w4)
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (218, 214, 202))
    draw = ImageDraw.Draw(img)
    rng = random.Random(301)
    step = 64
    for gy in range(0, H, step):
        for gx in range(0, W, step):
            d = rng.randint(-7, 7)
            c = (218+d, 214+d, 202+d)
            draw.rectangle([gx+2, gy+2, gx+step-2, gy+step-2], fill=c)
            # Subtle tile surface grooves
            draw.line([(gx+10, gy+step//2), (gx+step-10, gy+step//2)], fill=(208+d, 204+d, 192+d), width=1)
            draw.rectangle([gx, gy, gx+step-1, gy+step-1], outline=(176, 173, 164), width=2)
    add_noise(img, 4, 31)
    img.save(os.path.join(OUT, "stage_paver.png"))

def make_flag_granite():
    # Polished warm terracotta-burgundy granite for 3-tier flag platform (DV0w4 / Ea0w4)
    W, H = 256, 256
    img = Image.new("RGB", (W, H), (156, 82, 74))
    draw = ImageDraw.Draw(img)
    rng = random.Random(302)
    for _ in range(1800):
        x, y = rng.randint(0, W-1), rng.randint(0, H-1)
        d = rng.randint(-16, 18)
        draw.point((x, y), fill=(max(0, min(255, 156+d)), max(0, min(255, 82+d//2)), max(0, min(255, 74+d//2))))
    for g in range(0, W, 64):
        draw.line([(g, 0), (g, H)], fill=(130, 66, 58), width=2)
        draw.line([(0, g), (W, g)], fill=(130, 66, 58), width=2)
    img.save(os.path.join(OUT, "flag_granite.png"))

def make_china_flag():
    W, H = 384, 256
    img = Image.new("RGB", (W, H), (222, 42, 34))
    draw = ImageDraw.Draw(img)
    def star(cx, cy, r_out, angle0=-math.pi/2):
        pts = []
        r_in = r_out * 0.382
        for i in range(10):
            r = r_out if i % 2 == 0 else r_in
            a = angle0 + i * math.pi / 5
            pts.append((cx + math.cos(a)*r, cy + math.sin(a)*r))
        draw.polygon(pts, fill=(252, 224, 58))
    u = H / 20.0
    star(5*u, 5*u, 3*u)
    for (sx, sy) in [(10, 2), (12, 4), (12, 7), (10, 9)]:
        ang = math.atan2(5 - sy, 5 - sx)
        star(sx*u, sy*u, u, ang)
    img.save(os.path.join(OUT, "china_flag.png"))

def make_track_rubber():
    # Sunlit terracotta-red rubber running track (warm natural daylight brick-red, not muddy brown)
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (178, 86, 76))
    draw = ImageDraw.Draw(img)
    rng = random.Random(401)
    # Soft natural sun-baked variation
    for _ in range(450):
        x, y = rng.randint(0, W), rng.randint(0, H)
        r = rng.randint(12, 46)
        d = rng.randint(-10, 12)
        draw.ellipse([x-r, y-r, x+r, y+r], fill=(178+d, 86+d//2, 76+d//2))
    img = img.filter(ImageFilter.GaussianBlur(7))
    add_noise(img, 9, 41)
    img.save(os.path.join(OUT, "track_rubber.png"))

def make_track_grass():
    # Sunlit lush athletic turf with subtle mower stripes (DJI_0968_f1 / DJI_0975_f5)
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (120, 162, 82))
    draw = ImageDraw.Draw(img)
    # Subtle mower bands
    for i in range(8):
        x0 = i * 64
        col = (124, 166, 84) if i % 2 == 0 else (114, 156, 76)
        draw.rectangle([x0, 0, x0+64, H], fill=col)
    rng = random.Random(402)
    for _ in range(800):
        x, y = rng.randint(0, W), rng.randint(0, H)
        r = rng.randint(8, 28)
        d = rng.randint(-8, 10)
        draw.ellipse([x-r, y-r, x+r, y+r], fill=(120+d, 162+d, 82+d//2))
    img = img.filter(ImageFilter.GaussianBlur(5))
    add_noise(img, 7, 42)
    img.save(os.path.join(OUT, "track_grass.png"))

def make_annex_win_green():
    # West annex green steel security-grille window (Ea0w4 / EV0w4)
    W, H = 256, 256
    img = Image.new("RGB", (W, H), (176, 182, 178))
    draw = ImageDraw.Draw(img)
    draw.rectangle([6, 6, W-7, H-7], fill=(82, 118, 102), outline=(142, 148, 144), width=6)
    # 2x2 glass panes + white vertical anti-theft bars
    for r in range(2):
        for c in range(2):
            x0, y0 = 14 + c*116, 14 + r*116
            x1, y1 = x0 + 108, y0 + 108
            draw.rectangle([x0, y0, x1, y1], fill=(92 + (1-r)*12, 132 + (1-r)*10, 118 + (1-r)*10))
            draw.polygon([(x0+4, y0+4), (x1-16, y0+4), (x0+4, y1-20)], fill=(116, 152, 138))
            draw.rectangle([x0, y0, x1, y1], outline=(188, 194, 190), width=4)
    # Subtle vertical white security grille bars
    for gx in range(32, W-20, 26):
        draw.line([(gx, 10), (gx, H-10)], fill=(214, 218, 216), width=3)
    draw.line([(10, H//2), (W-10, H//2)], fill=(208, 212, 210), width=4)
    img.save(os.path.join(OUT, "annex_win_green.png"))

def make_court_surface():
    # 1:1 Outdoor basketball court texture matching real photos (DJI_0975_f5 / CT01N / CTk1N):
    # Crisp edge between outer pink-terracotta apron and teal-mint playing surface + pink keys & center circle + white lines
    W, H = 1024, 1536
    apron = (206, 158, 154)
    teal  = (124, 170, 154)
    key_c = (210, 162, 158)
    line  = (246, 248, 246)

    # Generate separate blurred subtle textures for apron & teal so borders stay razor sharp!
    def make_field(base, seed):
        im = Image.new("RGB", (W, H), base)
        d = ImageDraw.Draw(im)
        rng = random.Random(seed)
        for _ in range(700):
            x, y = rng.randint(0, W-1), rng.randint(0, H-1)
            r = rng.randint(12, 42)
            dv = rng.randint(-6, 6)
            d.ellipse([x-r, y-r, x+r, y+r], fill=(base[0]+dv, base[1]+dv, base[2]+dv))
        return im.filter(ImageFilter.GaussianBlur(7))

    img = make_field(apron, 501)
    teal_im = make_field(teal, 502)

    px0, px1 = int(W * 0.06), int(W * 0.94)
    py0, py1 = int(H * 0.045), int(H * 0.955)
    cw, ch = px1 - px0, py1 - py0
    cx, cy = W // 2, H // 2

    # Crisp paste of teal interior (zero color bleeding!)
    img.paste(teal_im.crop((px0, py0, px1, py1)), (px0, py0))
    draw = ImageDraw.Draw(img)

    lw = 8
    # Center circle (pink fill + white ring)
    cc_r = int(cw * 0.125)
    draw.ellipse([cx-cc_r, cy-cc_r, cx+cc_r, cy+cc_r], fill=key_c, outline=line, width=lw)
    # Half-court line
    draw.line([(px0, cy), (px1, cy)], fill=line, width=lw)

    # North & South painted keys + free-throw circles + 3-point arcs
    key_w = int(cw * 0.32)
    key_h = int(ch * 0.205)
    ft_r = int(cw * 0.12)
    arc_r = int(cw * 0.41)
    hoop_off = int(ch * 0.055)

    for sign, by in [(1, py0), (-1, py1)]:
        hy = by + sign * hoop_off
        ky0 = by if sign == 1 else by - key_h
        ky1 = by + key_h if sign == 1 else by
        draw.rectangle([cx - key_w//2, ky0, cx + key_w//2, ky1], fill=key_c, outline=line, width=lw)
        fty = by + sign * key_h
        draw.ellipse([cx - ft_r, fty - ft_r, cx + ft_r, fty + ft_r], outline=line, width=lw)
        ax0, ax1 = cx - arc_r, cx + arc_r
        if sign == 1:
            draw.arc([ax0, hy - arc_r, ax1, hy + arc_r], 0, 180, fill=line, width=lw)
            draw.line([(ax0, by), (ax0, hy)], fill=line, width=lw)
            draw.line([(ax1, by), (ax1, hy)], fill=line, width=lw)
        else:
            draw.arc([ax0, hy - arc_r, ax1, hy + arc_r], 180, 360, fill=line, width=lw)
            draw.line([(ax0, by), (ax0, hy)], fill=line, width=lw)
            draw.line([(ax1, by), (ax1, hy)], fill=line, width=lw)

    draw.rectangle([px0, py0, px1, py1], outline=line, width=lw)
    add_noise(img, 4, 51)
    img.save(os.path.join(OUT, "court_surface.png"))

def make_drain_grate():
    # Concrete drainage ditch cover slabs along south track edge (BUU50)
    W, H = 512, 128
    img = Image.new("RGB", (W, H), (188, 188, 182))
    draw = ImageDraw.Draw(img)
    draw.rectangle([0, 0, W-1, 14], fill=(166, 166, 160))
    draw.rectangle([0, H-15, W-1, H-1], fill=(166, 166, 160))
    for x in range(0, W, 64):
        draw.line([(x, 0), (x, H)], fill=(138, 138, 134), width=3)
        # Drainage slots
        draw.rectangle([x+18, 28, x+46, 44], fill=(112, 114, 112))
        draw.rectangle([x+18, 84, x+46, 100], fill=(112, 114, 112))
    add_noise(img, 5, 61)
    img.save(os.path.join(OUT, "drain_grate.png"))

def make_sand_pit():
    W, H = 256, 256
    img = Image.new("RGB", (W, H), (220, 206, 178))
    draw = ImageDraw.Draw(img)
    rng = random.Random(701)
    for _ in range(900):
        x, y = rng.randint(0, W), rng.randint(0, H)
        r = rng.randint(4, 18)
        d = rng.randint(-12, 12)
        draw.ellipse([x-r, y-r, x+r, y+r], fill=(220+d, 206+d, 178+d))
    img = img.filter(ImageFilter.GaussianBlur(3))
    add_noise(img, 8, 71)
    img.save(os.path.join(OUT, "sand_pit.png"))

def make_concrete_clean():
    W, H = 512, 512
    img = Image.new("RGB", (W, H), (206, 205, 198))
    draw = ImageDraw.Draw(img)
    rng = random.Random(801)
    for _ in range(700):
        x, y = rng.randint(0, W), rng.randint(0, H)
        r = rng.randint(10, 42)
        d = rng.randint(-8, 8)
        draw.ellipse([x-r, y-r, x+r, y+r], fill=(206+d, 205+d, 198+d))
    img = img.filter(ImageFilter.GaussianBlur(6))
    draw = ImageDraw.Draw(img)
    for g in range(0, W, 256):
        draw.line([(g, 0), (g, H)], fill=(184, 183, 176), width=2)
        draw.line([(0, g), (W, g)], fill=(184, 183, 176), width=2)
    add_noise(img, 5, 81)
    img.save(os.path.join(OUT, "concrete_clean.png"))

def make_gym_sign_tyk():
    # Three bold red characters "体  育  馆" centered across the middle 3 bays of gym south facade (EY0w4 / EaUw4)
    W, H = 1024, 160
    img = Image.new("RGB", (W, H), (222, 220, 212))
    draw = ImageDraw.Draw(img)
    # Subtle plaster joint lines to blend seamlessly with gym_wall
    draw.line([(0, 4), (W, 4)], fill=(196, 194, 186), width=2)
    draw.line([(0, H-5), (W, H-5)], fill=(196, 194, 186), width=2)
    f = get_font(94, True)
    chars = [("体", 172), ("育", 512), ("馆", 852)]
    for ch, cx in chars:
        bbox = draw.textbbox((0, 0), ch, font=f)
        tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
        x = cx - tw // 2 - bbox[0]
        y = (H - th) // 2 - bbox[1]
        # Subtle shadow for 3D relief feel
        draw.text((x+4, y+4), ch, fill=(140, 128, 120), font=f)
        draw.text((x, y), ch, fill=(198, 48, 42), font=f)
    add_noise(img, 4, 91)
    img.save(os.path.join(OUT, "gym_sign_tyk.png"))

if __name__ == "__main__":
    make_gym_wall()
    make_gym_plinth()
    make_gym_roof()
    make_gym_win_tall()
    make_gym_win_high()
    make_gym_boards_west()
    make_gym_boards_east()
    make_assoc_sign()
    make_refuge_sign()
    make_stage_paver()
    make_flag_granite()
    make_china_flag()
    make_track_rubber()
    make_track_grass()
    make_court_surface()
    make_drain_grate()
    make_sand_pit()
    make_concrete_clean()
    make_gym_sign_tyk()
    make_annex_win_green()
    print("Generated 20 sports-complex textures in", OUT)
