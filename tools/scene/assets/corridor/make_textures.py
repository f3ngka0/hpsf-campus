# tools/scene/assets/corridor/make_textures.py
# 从实拍原图提取并生成校门—入口大道—实训大楼—珠乡园丁的摇篮全套 1:1 贴图。
import os
import math
import numpy as np
import cv2
from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageFilter

BASE = r"D:\code\sfhp\标注整理"
OUT = os.path.dirname(os.path.abspath(__file__))
os.makedirs(OUT, exist_ok=True)


def load_rgb(rel_path):
    p = os.path.join(BASE, rel_path)
    im = ImageOps.exif_transpose(Image.open(p)).convert("RGB")
    return im


def save_png(im, name):
    out_p = os.path.join(OUT, name)
    im.save(out_p, "PNG", optimize=True)
    print(f"[tex] {name}: {im.size}")


def warp_quad(im, pts_src, out_w, out_h):
    arr = np.array(im)
    src = np.float32(pts_src)
    dst = np.float32([[0, 0], [out_w - 1, 0], [out_w - 1, out_h - 1], [0, out_h - 1]])
    M = cv2.getPerspectiveTransform(src, dst)
    warped = cv2.warpPerspective(arr, M, (out_w, out_h), flags=cv2.INTER_CUBIC)
    return Image.fromarray(warped)


def find_font(bold=True):
    candidates = [
        r"C:\Windows\Fonts\STXINGKA.TTF",  # 华文行楷
        r"C:\Windows\Fonts\STKAITI.TTF",
        r"C:\Windows\Fonts\simkai.ttf",
        r"C:\Windows\Fonts\msyhbd.ttc" if bold else r"C:\Windows\Fonts\msyh.ttc",
        r"C:\Windows\Fonts\simhei.ttf",
    ]
    for c in candidates:
        if os.path.exists(c):
            return c
    return None


def find_sans_font(bold=True):
    candidates = [
        r"C:\Windows\Fonts\msyhbd.ttc" if bold else r"C:\Windows\Fonts\msyh.ttc",
        r"C:\Windows\Fonts\simhei.ttf",
        r"C:\Windows\Fonts\simsun.ttc",
    ]
    for c in candidates:
        if os.path.exists(c):
            return c
    return None


def make_monument_textures():
    # 1) 珠乡园丁的摇篮（正面，朝东）—— 直接从高清单反正面照裁切透视校正
    im_e = load_rgb(r"操场\NR8AVjViQ1FBNE1EWTROREV5TWpBSlB1WmowSjRISWchIQUAcXVuZ3o!.jpeg")
    W, H = im_e.size
    # 白色大理石内板四角（去除外围深褐石框，石框用真 3D 几何做）
    pts_e = [
        [W * 0.080, H * 0.376],
        [W * 0.937, H * 0.386],
        [W * 0.949, H * 0.684],
        [W * 0.068, H * 0.687],
    ]
    panel_e = warp_quad(im_e, pts_e, 1536, 384)
    # 还原晴天肉眼所见：浅亮洁白大理石 + 柔和暖金字（去掉阴天暗沉灰感）
    arr = np.array(panel_e, dtype=np.float32)
    arr = np.clip(arr * 1.24 + 26, 0, 255).astype(np.uint8)
    save_png(Image.fromarray(arr), "monument_east_zhu.png")

    # 2) 发展体育运动 增强人民体质（背面，朝西面向操场）—— 晴天自然暖米黄石底 + 柔和砖红毛体
    im_ref = load_rgb(r"操场\NR8AVjViQ1FBNE1EWTROREV5TWpEYmhPaGpFMHFWTEEhIQUAcXVuZ3o!.jpeg")
    rng = np.random.default_rng(17)
    yy, xx = np.mgrid[0:384, 0:1536]
    mottle = np.sin(xx / 180.0) * np.cos(yy / 95.0) * 6 + np.sin(xx / 67.0 + yy / 55.0) * 4
    top_stain = np.exp(-yy / 36.0) * (5 + 5 * np.sin(xx / 31.0) ** 2)
    stone_bg = np.zeros((384, 1536, 3), dtype=np.float32)
    stone_bg[:, :, 0] = 236 + mottle - top_stain + rng.normal(0, 2.5, (384, 1536))
    stone_bg[:, :, 1] = 216 + mottle * 0.9 - top_stain * 1.0 + rng.normal(0, 2.5, (384, 1536))
    stone_bg[:, :, 2] = 180 + mottle * 0.7 - top_stain * 1.0 + rng.normal(0, 2.5, (384, 1536))
    Rw, Rh = im_ref.size
    ref_crop = im_ref.crop((int(Rw * 0.01), int(Rh * 0.06), int(Rw * 0.99), int(Rh * 0.94))).resize((1460, 336), Image.LANCZOS)
    ref_arr = np.array(ref_crop, dtype=np.float32)
    red_strength = np.clip((ref_arr[:, :, 0] - np.maximum(ref_arr[:, :, 1], ref_arr[:, :, 2]) - 40) / 110.0, 0, 1)
    ox, oy = (1536 - 1460) // 2, (384 - 336) // 2
    sub = stone_bg[oy:oy + 336, ox:ox + 1460]
    # 柔和日照砖红，不刺眼不发暗红
    crimson = np.array([178.0, 74.0, 68.0], dtype=np.float32)
    alpha = red_strength[:, :, None]
    stone_bg[oy:oy + 336, ox:ox + 1460] = sub * (1 - alpha) + crimson * alpha
    save_png(Image.fromarray(np.clip(stone_bg, 0, 255).astype(np.uint8)), "monument_west_mao.png")


def make_gate_textures():
    # 1) 东校门拱上题字面板（直接从正面低飞航拍 DJI_0459_f2 / DJI_0278_f5 校平提取！）
    im = load_rgb(r"航拍\DJI_0459_f2_00h00m07s.jpg")
    W, H = im.size
    # 题字横梁区（含「合浦师范学校」与右下「何奉昌」以及白灰大理石纹理）
    pts = [
        [W * 0.365, H * 0.002],
        [W * 0.635, H * 0.002],
        [W * 0.635, H * 0.145],
        [W * 0.365, H * 0.145],
    ]
    # 使用 DJI_0278_f5 提取完整饱满的透明底「合浦师范学校 / 何奉昌」暖古铜金字（形态学膨胀补实细笔画）
    im2 = load_rgb(r"航拍\DJI_0278_f5_00h00m19s.jpg")
    W2, H2 = im2.size
    pts2 = [
        [W2 * 0.275, H2 * 0.228],
        [W2 * 0.768, H2 * 0.212],
        [W2 * 0.772, H2 * 0.434],
        [W2 * 0.272, H2 * 0.442],
    ]
    fascia = warp_quad(im2, pts2, 1280, 310)
    arr = np.array(fascia, dtype=np.float32)
    gray = arr.mean(axis=2)
    local_bg = cv2.GaussianBlur(gray, (95, 95), 0)
    diff = local_bg - gray
    # 降低阈值+闭运算，确保每个字笔画完整清晰，不再残缺断笔
    stroke = np.clip((diff - 12.0) / 26.0, 0.0, 1.0)
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
    stroke = cv2.morphologyEx(stroke, cv2.MORPH_CLOSE, kernel)
    stroke[:38, :] = 0.0
    stroke[286:, :] = 0.0
    stroke[:, :90] = 0.0
    stroke[:, 1190:] = 0.0
    stroke[238:, :825] = 0.0
    stroke[238:, 1115:] = 0.0
    # 去除大理石细竖缝误检（保留连通大字块）
    mask_bin = (stroke > 0.35).astype(np.uint8)
    num_lbl, lbls, stats, _ = cv2.connectedComponentsWithStats(mask_bin, connectivity=8)
    clean = np.zeros_like(stroke)
    for k in range(1, num_lbl):
        if stats[k, cv2.CC_STAT_AREA] >= 55:
            clean[lbls == k] = stroke[lbls == k]
    clean = cv2.GaussianBlur(clean, (3, 3), 0)
    rgba = np.zeros((310, 1280, 4), dtype=np.float32)
    # 主字：晴天日光下温润古铜金色 #b6944e（醒目但不发黑不刺眼）
    rgba[:235, :, 0] = 172.0
    rgba[:235, :, 1] = 138.0
    rgba[:235, :, 2] = 74.0
    # 落款：自然暖灰褐色 #6b5a46
    rgba[235:, :, 0] = 98.0
    rgba[235:, :, 1] = 84.0
    rgba[235:, :, 2] = 68.0
    rgba[:, :, 3] = np.clip(clean * 255.0 * 1.15, 0, 255)
    save_png(Image.fromarray(rgba.astype(np.uint8), mode="RGBA"), "gate_arch_fascia.png")

    # 2) 校门白灰大理石无缝贴图（亮白灰细脉络，细浅板缝，模拟实拍 0.7m×0.9m 大理石板）
    size = 768
    rng = np.random.default_rng(42)
    # 低频柔和云纹 + 细斜脉络
    y, x = np.mgrid[0:size, 0:size]
    u = x / size * 2 * math.pi
    v = y / size * 2 * math.pi
    vein = (
        np.sin(u * 2 + v * 3 + 1.1 * np.sin(u * 3 - v * 2))
        + 0.6 * np.sin(u * 5 - v * 4 + 0.8 * np.cos(u * 2 + v * 5))
        + 0.35 * np.sin(u * 9 + v * 7)
    )
    vein = (vein - vein.min()) / (vein.max() - vein.min())
    # 脉络只占细条深色，底色为干净亮白灰 #e4e5e3
    sharp = np.power(np.abs(vein - 0.5) * 2, 0.45)
    base = 212 + sharp * 24 + rng.normal(0, 2.2, (size, size))
    # 3x4 块大理石板微弱色差与细缝
    rows, cols = 4, 3
    rh, cw = size // rows, size // cols
    for r in range(rows):
        for c in range(cols):
            shift = rng.uniform(-5.5, 5.5)
            base[r * rh:(r + 1) * rh, c * cw:(c + 1) * cw] += shift
    for r in range(rows):
        base[r * rh:r * rh + 2, :] -= 18
    for c in range(cols):
        base[:, c * cw:c * cw + 2] -= 18
    rgb = np.stack([
        np.clip(base, 0, 255),
        np.clip(base + 1, 0, 255),
        np.clip(base + 2, 0, 255),
    ], axis=-1).astype(np.uint8)
    save_png(Image.fromarray(rgb), "gate_marble.png")

    # 3) 校门背面（朝校内）白方瓷砖贴图（小方格白瓷砖 + 轻微自然旧化）
    sz = 512
    arr = np.full((sz, sz, 3), 232, dtype=np.float32)
    rng = np.random.default_rng(7)
    step = 32  # 16x16 方砖
    for r in range(0, sz, step):
        for c in range(0, sz, step):
            d = rng.uniform(-6, 5)
            arr[r:r + step, c:c + step] += d
    for i in range(0, sz, step):
        arr[i:i + 2, :] -= 30
        arr[:, i:i + 2] -= 30
    arr[:, :, 0] -= 2
    arr[:, :, 2] += 1
    save_png(Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)), "gate_white_tile.png")

    # 4) 东立面四块竖校牌（还原日光肉眼所见：浅棕铜、拉丝不锈钢灰与香槟金铜牌，彻底去掉黑牌感！）
    sans = find_sans_font(True)
    plaque_specs = [
        ("gate_plaque_s1.png", "广西幼儿师范高等专科学校学前教育函授专科办学点", "#8a857c", "#3a352c", False),
        ("gate_plaque_s2.png", "钦州市合浦师范学校附属廉州实验中学", "#b6985e", "#3b2c14", True),
        ("gate_plaque_n1.png", "钦州幼儿师范高等专科学校合浦校区", "#b99c62", "#3b2c14", True),
        ("gate_plaque_n2.png", "钦州市学前教育职业教育集团", "#9a958c", "#2d2a26", False),
    ]
    for fname, text, bg, fg, gold_border in plaque_specs:
        pw, ph = 160, 1024
        im_p = Image.new("RGB", (pw, ph), bg)
        draw = ImageDraw.Draw(im_p)
        if gold_border:
            draw.rectangle([6, 6, pw - 7, ph - 7], outline="#c7a24b", width=6)
        else:
            draw.rectangle([4, 4, pw - 5, ph - 5], outline="#6a655e", width=3)
        n = len(text)
        fsize = min(68, int((ph - 80) / max(n, 1) * 0.86))
        font = ImageFont.truetype(sans, fsize) if sans else ImageFont.load_default()
        y_step = (ph - 70) / max(n, 1)
        for i, ch in enumerate(text):
            bbox = draw.textbbox((0, 0), ch, font=font)
            cw_ = bbox[2] - bbox[0]
            ch_ = bbox[3] - bbox[1]
            cx = (pw - cw_) / 2 - bbox[0]
            cy = 35 + i * y_step + (y_step - ch_) / 2 - bbox[1]
            draw.text((cx, cy), ch, fill=fg, font=font)
        save_png(im_p, fname)

    # 5) 门外蓝色 A 字牌 + 蓝展板 + 门内行人入口牌（柔和户外褪色蓝，不刺眼）
    def make_blue_sign(fname, lines, w=512, h=640, bg="#4a76a4"):
        im_s = Image.new("RGB", (w, h), bg)
        draw = ImageDraw.Draw(im_s)
        draw.rectangle([14, 14, w - 15, h - 15], outline="#e8eef6", width=6)
        f_lg = ImageFont.truetype(sans, 54) if sans else ImageFont.load_default()
        f_sm = ImageFont.truetype(sans, 34) if sans else ImageFont.load_default()
        y = 56
        for idx, line in enumerate(lines):
            fnt = f_lg if idx < 2 else f_sm
            bb = draw.textbbox((0, 0), line, font=fnt)
            tw = bb[2] - bb[0]
            draw.text(((w - tw) / 2, y), line, fill="#f5f8fc", font=fnt)
            y += (bb[3] - bb[1]) + 26
        save_png(im_s, fname)

    make_blue_sign("sign_aframe_1.png", ["校门通道", "禁停汽车", "请勿在门前停放", "感谢配合"])
    make_blue_sign("sign_aframe_2.png", ["学校安全疏散通道", "禁止车辆占道", "保持消防通道畅通"])
    make_blue_sign("sign_ped_entry.png", ["← 行人、电动车", "入 口"], w=512, h=256, bg="#4c7aa8")


def make_training_textures():
    # 1) 实训大楼浅暖粉米色小条砖（10cm×5cm 竖向/横向小瓷砖）—— 参考实拍色调 #cbb8a6
    sz = 512
    rng = np.random.default_rng(101)
    # 贴图覆盖 2.0m × 2.0m -> 20列×40行，每格 25.6×12.8px
    arr = np.zeros((sz, sz, 3), dtype=np.float32)
    arr[:, :, 0] = 204
    arr[:, :, 1] = 184
    arr[:, :, 2] = 166
    cw, rh = 16, 8  # 32x64 小瓷砖
    for r in range(0, sz, rh):
        for c in range(0, sz, cw):
            d = rng.uniform(-5.5, 5.5)
            arr[r:r + rh, c:c + cw] += d
    for r in range(0, sz, rh):
        arr[r:r + 1, :] -= 24
    for c in range(0, sz, cw):
        arr[:, c:c + 1] -= 22
    save_png(Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)), "training_tile_beige.png")

    # 2) 实训大楼灰色梁柱框架小方砖 #a8aca9
    arr_g = np.zeros((sz, sz, 3), dtype=np.float32)
    arr_g[:, :, 0] = 172
    arr_g[:, :, 1] = 175
    arr_g[:, :, 2] = 172
    for r in range(0, sz, rh):
        for c in range(0, sz, cw):
            arr_g[r:r + rh, c:c + cw] += rng.uniform(-4.5, 4.5)
    for r in range(0, sz, rh):
        arr_g[r:r + 1, :] -= 20
    for c in range(0, sz, cw):
        arr_g[:, c:c + 1] -= 18
    save_png(Image.fromarray(np.clip(arr_g, 0, 255).astype(np.uint8)), "training_tile_grey.png")

    # 3) 实训大楼 / 图书馆 门头立体金字（透明底 PNG，书法字体 + 金属光泽渐变 + 立体阴影）
    calli = find_font(True)
    for fname, text, w, h, fsize in [
        ("training_sign_main.png", "实  训  大  楼", 1024, 256, 152),
        ("training_sign_lib.png", "图  书  馆", 768, 256, 162),
    ]:
        im_t = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        draw = ImageDraw.Draw(im_t)
        fnt = ImageFont.truetype(calli, fsize) if calli else ImageFont.load_default()
        bb = draw.textbbox((0, 0), text, font=fnt)
        tw, th = bb[2] - bb[0], bb[3] - bb[1]
        x0 = (w - tw) / 2 - bb[0]
        y0 = (h - th) / 2 - bb[1]
        # 黑色金属后背支撑架感（细阴影偏移）
        draw.text((x0 + 6, y0 + 8), text, fill=(42, 30, 12, 235), font=fnt)
        draw.text((x0 + 3, y0 + 4), text, fill=(96, 72, 24, 245), font=fnt)
        # 亮金色主体
        draw.text((x0, y0), text, fill=(218, 182, 86, 255), font=fnt)
        save_png(im_t, fname)

    # 4) 实训大楼蓝色镀膜玻璃幕墙贴图（还原日光下柔和反天光的灰蓝玻璃，不刺眼不发暗）
    gw, gh = 512, 512
    garr = np.zeros((gh, gw, 3), dtype=np.float32)
    yy = np.linspace(0, 1, gh)[:, None]
    garr[:, :, 0] = 108 + (1 - yy) * 44
    garr[:, :, 1] = 148 + (1 - yy) * 44
    garr[:, :, 2] = 176 + (1 - yy) * 38
    # 4x4 幕墙分格灰缝
    for r in range(0, gh, 128):
        garr[r:r + 5, :] = [78, 92, 102]
    for c in range(0, gw, 128):
        garr[:, c:c + 5] = [78, 92, 102]
    save_png(Image.fromarray(np.clip(garr, 0, 255).astype(np.uint8)), "training_curtain_blue.png")


def make_env_textures():
    # 1) 入口南侧压花红砖人行道（日光下自然晒褪色的浅暖粉陶砖，清新不发红黑）
    sz = 512
    rng = np.random.default_rng(55)
    arr = np.zeros((sz, sz, 3), dtype=np.float32)
    arr[:, :, 0] = 204
    arr[:, :, 1] = 160
    arr[:, :, 2] = 148
    tile = 64
    for r in range(0, sz, tile):
        for c in range(0, sz, tile):
            d = rng.uniform(-8, 8)
            arr[r:r + tile, c:c + tile, 0] += d
            arr[r:r + tile, c:c + tile, 1] += d * 0.9
            arr[r:r + tile, c:c + tile, 2] += d * 0.85
            arr[r + 12:r + tile - 12, c + 12:c + 15] -= 12
            arr[r + 12:r + 15, c + 12:c + tile - 12] -= 12
            arr[r + 24:r + tile - 24, c + 24:c + 27] -= 10
    for i in range(0, sz, tile):
        arr[i:i + 4, :] = [156, 138, 130]
        arr[:, i:i + 4] = [156, 138, 130]
    save_png(Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)), "red_brick_paver.png")

    # 2) 红琉璃筒瓦贴图（还原晴天肉眼所见：温润晒旧陶红/砖红瓦，不再血红发暗）
    sz = 512
    y, x = np.mgrid[0:sz, 0:sz]
    wave = 0.5 + 0.5 * np.cos(x / sz * 12 * 2 * math.pi)
    arr = np.zeros((sz, sz, 3), dtype=np.float32)
    arr[:, :, 0] = 158 + wave * 42
    arr[:, :, 1] = 88 + wave * 32
    arr[:, :, 2] = 84 + wave * 28
    for r in range(0, sz, 64):
        arr[r:r + 5, :] *= 0.80
        arr[r + 5:r + 9, :] *= 1.06
    save_png(Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)), "red_glazed_tile.png")

    # 3) 老灰楼风化灰泥墙（晴天肉眼：浅暖灰白水泥墙，清爽不阴森）
    sz = 512
    rng = np.random.default_rng(88)
    y, x = np.mgrid[0:sz, 0:sz]
    streak = np.sin(x / sz * 22 * math.pi) * 4 + np.sin(x / sz * 7 * math.pi) * 5
    grad = (1 - y / sz) * 8
    noise = rng.normal(0, 3.2, (sz, sz))
    val = 204 + streak - grad + noise
    rgb = np.stack([val, val, val - 3], axis=-1)
    save_png(Image.fromarray(np.clip(rgb, 145, 236).astype(np.uint8)), "old_grey_plaster.png")

    # 4) 入口混凝土地面（浅暖灰亮水泥地 + 柔和分格缝）
    sz = 512
    rng = np.random.default_rng(19)
    val = 192 + rng.normal(0, 3.0, (sz, sz))
    val[0:3, :] -= 22
    val[255:258, :] -= 22
    val[:, 0:3] -= 22
    val[:, 255:258] -= 22
    rgb = np.stack([val + 1, val + 1, val - 2], axis=-1)
    save_png(Image.fromarray(np.clip(rgb, 125, 240).astype(np.uint8)), "concrete_slab.png")

    # 5) 屋顶旧防水水泥（晴天浅中灰屋面，不再像一块黑炭）
    sz = 512
    rng = np.random.default_rng(33)
    y, x = np.mgrid[0:sz, 0:sz]
    patch = np.sin(x / sz * 4 * math.pi) * np.cos(y / sz * 4 * math.pi) * 10
    val = 158 + patch + rng.normal(0, 5, (sz, sz))
    val[0:3, :] -= 14
    val[:, 0:3] -= 14
    rgb = np.stack([val, val, val - 2], axis=-1)
    save_png(Image.fromarray(np.clip(rgb, 110, 205).astype(np.uint8)), "roof_concrete_dark.png")

    # 6) 黑板报长廊真实板报贴图（直接从校门[3]与DJI_0441_f2提取或绘清晰校园板报）
    im_b = load_rgb(r"校门\NR8AVjViQ1FBNE1EWTROREV5TWpBV090cGp4eW9NQ1EhIQUAcXVuZ3o!.jpeg")
    W, H = im_b.size
    pts_b = [
        [W * 0.228, H * 0.515],
        [W * 0.334, H * 0.500],
        [W * 0.317, H * 0.654],
        [W * 0.215, H * 0.625],
    ]
    save_png(warp_quad(im_b, pts_b, 512, 320), "bulletin_poster_1.png")

    # 黑板报（黑底彩粉笔画风，参考 DJI_0441_f2 / 校门[3] 右侧）
    im_c = load_rgb(r"航拍\DJI_0441_f2_00h00m06s.jpg")
    Wc, Hc = im_c.size
    pts_c = [
        [Wc * 0.005, Hc * 0.435],
        [Wc * 0.130, Hc * 0.510],
        [Wc * 0.128, Hc * 0.655],
        [Wc * 0.005, Hc * 0.640],
    ]
    save_png(warp_quad(im_c, pts_c, 512, 320), "bulletin_chalk_1.png")

    # 7) 大王椰子树干灰白环纹贴图（参考校门[3][4][5] 浅灰微绿苔藓环状叶痕）
    sz = 512
    rng = np.random.default_rng(66)
    y, x = np.mgrid[0:sz, 0:sz]
    rings = np.sin(y / sz * 28 * 2 * math.pi) * 10
    lichen = np.sin(x / sz * 6 * math.pi + y / sz * 3 * math.pi) * 8
    r_c = 152 + rings + lichen * 0.4 + rng.normal(0, 4, (sz, sz))
    g_c = 154 + rings + lichen * 0.8 + rng.normal(0, 4, (sz, sz))
    b_c = 142 + rings + lichen * 0.2 + rng.normal(0, 4, (sz, sz))
    rgb = np.stack([r_c, g_c, b_c], axis=-1)
    save_png(Image.fromarray(np.clip(rgb, 80, 220).astype(np.uint8)), "royal_palm_bark.png")

    # 8) 门内北墩 5 块水平铜牌贴图（晴天明亮暖金铜色，清晰不发黑）
    sans = find_sans_font(True)
    gh_specs = [
        ("inner_plaque_1.png", ["优秀学校"], "#c4a768", "#3a2c14"),
        ("inner_plaque_2.png", ["示范学校"], "#b89658", "#3a2a12"),
        ("inner_plaque_3.png", ["中国—联合国儿童基金会", "合作项目学校"], "#aa8e5a", "#fdf4d8"),
        ("inner_plaque_4.png", ["广西壮族自治区", "卫生优秀学校"], "#c2a56c", "#3a2c14"),
        ("inner_plaque_5.png", ["中等职业技术学校", "合格学校"], "#967d52", "#fdf4d8"),
    ]
    for fname, lines, bg, fg in gh_specs:
        im_q = Image.new("RGB", (384, 224), bg)
        dr = ImageDraw.Draw(im_q)
        dr.rectangle([6, 6, 377, 217], outline="#bfa054", width=5)
        fnt = ImageFont.truetype(sans, 34 if len(lines) > 1 else 48) if sans else ImageFont.load_default()
        total_h = sum(dr.textbbox((0, 0), l, font=fnt)[3] - dr.textbbox((0, 0), l, font=fnt)[1] for l in lines) + (len(lines) - 1) * 18
        yy = (224 - total_h) / 2
        for l in lines:
            bb = dr.textbbox((0, 0), l, font=fnt)
            dr.text(((384 - (bb[2] - bb[0])) / 2 - bb[0], yy - bb[1]), l, fill=fg, font=fnt)
            yy += (bb[3] - bb[1]) + 18
        save_png(im_q, fname)


if __name__ == "__main__":
    make_monument_textures()
    make_gate_textures()
    make_training_textures()
    make_env_textures()
    print("[make_textures] ALL DONE.")
