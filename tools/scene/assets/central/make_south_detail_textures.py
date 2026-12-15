# tools/scene/assets/central/make_south_detail_textures.py
# 生成附中教学楼、综合楼与学生宿舍四号楼 1:1 实拍细部贴图（晴天明亮自然色调）
import os
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.dirname(os.path.abspath(__file__))

def get_font(size, bold=True):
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

def save(img, name):
    path = os.path.join(OUT, name)
    img.save(path)
    print(f"wrote {name} ({img.size[0]}x{img.size[1]})")

# 1. 综合楼 1F 浅灰蓝漆木门 + 暖棕实木门框与顶部格栅亮窗 (#00, #16, #48, #49, #50)
def make_comp_door_grey():
    w, h = 256, 512
    im = Image.new("RGB", (w, h), (104, 72, 56))  # 暖深棕门框
    d = ImageDraw.Draw(im)
    # 顶部亮窗 (y: 16..118)
    d.rectangle([18, 16, w - 18, 118], fill=(108, 122, 124), outline=(78, 54, 42), width=3)
    # 亮窗竖向防盗铁条 + 玻璃微反光
    for x in range(36, w - 20, 26):
        d.line([(x, 18), (x, 116)], fill=(64, 68, 70), width=3)
    d.line([(20, 67), (w - 20, 67)], fill=(64, 68, 70), width=3)
    # 中横梁
    d.rectangle([10, 118, w - 10, 134], fill=(96, 66, 50))
    # 浅灰蓝/浅灰白门扇 (y: 134..498)
    d.rectangle([20, 136, w - 20, h - 8], fill=(208, 216, 220), outline=(146, 154, 160), width=3)
    # 门扇细微面板与金属拉手
    d.rectangle([30, 148, w - 30, h - 22], outline=(188, 196, 200), width=2)
    # 小白牌（如“无损办公室”等）
    d.rectangle([92, 188, 164, 214], fill=(244, 246, 248), outline=(156, 164, 170), width=2)
    d.line([(104, 201), (152, 201)], fill=(96, 108, 118), width=3)
    # 门锁与把手
    d.rectangle([36, 304, 50, 344], fill=(162, 168, 172), outline=(112, 118, 122), width=2)
    d.ellipse([39, 314, 47, 322], fill=(224, 228, 232))
    save(im, "comp_door_grey.png")

# 2. 综合楼内院 & 附中教学楼深棕木门 + 顶部格栅亮窗 (#05, #13, #25, #32)
def make_comp_door_wood():
    w, h = 256, 512
    im = Image.new("RGB", (w, h), (94, 62, 50))
    d = ImageDraw.Draw(im)
    # 顶部亮窗
    d.rectangle([18, 16, w - 18, 116], fill=(102, 114, 116), outline=(74, 48, 38), width=3)
    for x in range(36, w - 20, 26):
        d.line([(x, 18), (x, 114)], fill=(58, 60, 62), width=3)
    d.line([(20, 66), (w - 20, 66)], fill=(58, 60, 62), width=3)
    # 深棕红木双开/单开门扇
    d.rectangle([20, 134, w - 20, h - 8], fill=(116, 76, 64), outline=(82, 52, 42), width=3)
    d.rectangle([36, 154, w - 36, 310], outline=(96, 62, 52), width=3)
    d.rectangle([36, 330, w - 36, h - 26], outline=(96, 62, 52), width=3)
    # 金属门把
    d.rectangle([w - 50, 302, w - 36, 344], fill=(188, 192, 196), outline=(126, 130, 134), width=2)
    save(im, "comp_door_wood.png")

# 3. 1F 防盗网多格教室大窗 (#00, #13, #48, #49, #50, #59)
def make_comp_win_barred():
    w, h = 512, 320
    im = Image.new("RGB", (w, h), (112, 118, 120))  # 窗外框
    d = ImageDraw.Draw(im)
    # 内部晴天明亮窗玻璃渐变（带轻浅反光与室内浅调，不发黑）
    d.rectangle([10, 10, w - 10, h - 10], fill=(118, 134, 136))
    # 玻璃块反光条
    for x in range(18, w - 24, 118):
        d.rectangle([x, 18, x + 108, h - 18], fill=(128, 144, 146))
        d.polygon([(x + 6, 22), (x + 56, 22), (x + 24, h - 22), (x + 6, h - 22)], fill=(148, 164, 166))
    # 窗框竖梃与上亮窗横梃
    d.rectangle([10, 96, w - 10, 108], fill=(96, 102, 104))
    for x in (132, 256, 380):
        d.rectangle([x - 5, 10, x + 5, h - 10], fill=(96, 102, 104))
    # 细密深灰防盗铁栅栏（纵横交错）
    for x in range(28, w - 16, 24):
        d.line([(x, 10), (x, h - 10)], fill=(68, 72, 74), width=3)
    for y in range(44, h - 16, 48):
        d.line([(10, y), (w - 10, y)], fill=(68, 72, 74), width=3)
    # 外白灰窗框线
    d.rectangle([0, 0, w - 1, h - 1], outline=(196, 200, 198), width=6)
    save(im, "comp_win_barred.png")

# 4. 综合楼圆厅内墙金框国画山水壁画 (#53, #71)
def make_comp_mural_wall():
    w, h = 768, 384
    im = Image.new("RGB", (w, h), (232, 224, 206))
    d = ImageDraw.Draw(im)
    # 金色外画框
    d.rectangle([10, 10, w - 10, h - 10], fill=(224, 214, 192), outline=(182, 148, 86), width=12)
    d.rectangle([24, 24, w - 24, h - 24], outline=(154, 122, 68), width=3)
    # 暖米色宣纸底 + 淡青远山与迎客松剪影（还原 #53 清晰可见的暖黄调校园山水画）
    d.rectangle([28, 28, w - 28, h - 28], fill=(228, 218, 194))
    # 远山层叠
    d.polygon([(28, 270), (140, 175), (250, 220), (390, 130), (520, 195), (650, 150), (740, 220), (740, 356), (28, 356)], fill=(192, 186, 166))
    d.polygon([(28, 305), (175, 228), (310, 265), (465, 195), (610, 248), (740, 215), (740, 356), (28, 356)], fill=(166, 162, 144))
    d.polygon([(28, 334), (210, 276), (370, 305), (560, 260), (740, 295), (740, 356), (28, 356)], fill=(142, 138, 122))
    # 淡雾带 + 太阳红印
    d.rectangle([28, 250, w - 28, 272], fill=(224, 214, 192))
    d.ellipse([618, 66, 658, 106], fill=(198, 118, 96))
    # 书画题款竖字（右侧淡墨）
    f = get_font(26, bold=False)
    for idx, ch in enumerate("合浦师范"):
        d.text((666, 56 + idx * 30), ch, fill=(116, 98, 82), font=f)
    save(im, "comp_mural_wall.png")

# 5. 综合楼内院西楼 2F-5F 四排红色浮雕校训/校风/教风/学风标语 (#13, #36, #76)
def make_comp_slogans():
    rows = [
        ("comp_slogan_5f.png", "校训", "和谐博学", "笃行创新"),
        ("comp_slogan_4f.png", "校风", "求真务实", "勤奋自强"),
        ("comp_slogan_3f.png", "教风", "厚德精业", "乐教奉献"),
        ("comp_slogan_2f.png", "学风", "慎思活学", "开拓进取"),
    ]
    w, h = 1024, 128
    f_lbl = get_font(56, bold=True)
    f_txt = get_font(62, bold=True)
    for fname, c1, c2, c3 in rows:
        im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        # 晴天鲜亮暖砖红（带浅投影立体感）
        red = (196, 66, 68, 255)
        sh = (130, 44, 48, 110)
        items = [(110, c1, f_lbl), (400, c2, f_txt), (740, c3, f_txt)]
        for x, txt, font in items:
            d.text((x + 3, 33), txt, fill=sh, font=font)
            d.text((x, 30), txt, fill=red, font=font)
        save(im, fname)

# 6. 四号宿舍楼楼梯间标志「附中学生宿舍 / 4号楼」(#47, #52)
def make_dorm4_sign_v2():
    w, h = 512, 220
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    f1 = get_font(54, bold=True)
    f2 = get_font(64, bold=True)
    t1 = "附 中 学 生 宿 舍"
    t2 = "4  号  楼"
    b1 = d.textbbox((0, 0), t1, font=f1)
    b2 = d.textbbox((0, 0), t2, font=f2)
    x1 = (w - (b1[2] - b1[0])) // 2
    x2 = (w - (b2[2] - b2[0])) // 2
    d.text((x1 + 2, 24), t1, fill=(40, 82, 122, 120), font=f1)
    d.text((x1, 22), t1, fill=(58, 122, 182, 255), font=f1)
    d.text((x2 + 2, 116), t2, fill=(104, 114, 124, 140), font=f2)
    d.text((x2, 114), t2, fill=(214, 220, 226, 255), font=f2)
    save(im, "dorm4_sign_v2.png")

# 7. 四号宿舍楼一楼蓝白学生宿舍公告栏 (#47, #52)
def make_dorm4_notice_boards():
    w, h = 640, 256
    im = Image.new("RGB", (w, h), (236, 244, 248))
    d = ImageDraw.Draw(im)
    # 左侧大蓝白宿管制度板 + 右侧宣传海报
    d.rectangle([8, 8, 390, h - 8], fill=(242, 248, 252), outline=(92, 162, 208), width=5)
    d.rectangle([12, 12, 386, 56], fill=(82, 164, 214))
    f_t = get_font(24, bold=True)
    d.text((66, 20), "学生宿舍管理规定", fill=(255, 255, 255), font=f_t)
    for y in range(74, 228, 22):
        d.rectangle([28, y, 184, y + 8], fill=(134, 174, 198))
        d.rectangle([204, y, 368, y + 8], fill=(148, 182, 202))
    # 右侧卫生/文明宿舍评比板
    d.rectangle([406, 8, w - 8, h - 8], fill=(244, 248, 242), outline=(88, 166, 142), width=5)
    d.rectangle([410, 12, w - 12, 54], fill=(78, 162, 138))
    d.text((436, 20), "宿舍卫生光荣榜", fill=(255, 255, 255), font=f_t)
    for y in range(72, 228, 24):
        d.rectangle([426, y, w - 28, y + 10], fill=(142, 188, 174))
    save(im, "dorm4_notice_boards.png")

# 8. 四号宿舍楼门口「闲人止步」蓝底白字牌 (#47)
def make_dorm4_stop_sign():
    w, h = 192, 256
    im = Image.new("RGB", (w, h), (56, 114, 184))
    d = ImageDraw.Draw(im)
    d.rectangle([6, 6, w - 6, h - 6], outline=(242, 246, 250), width=4)
    f = get_font(34, bold=True)
    d.text((28, 42), "闲人止步", fill=(255, 255, 255), font=f)
    f2 = get_font(24, bold=True)
    d.text((48, 116), "来访登记", fill=(248, 232, 162), font=f2)
    d.rectangle([24, 174, w - 24, 224], fill=(244, 246, 248))
    d.text((38, 186), "外来禁入", fill=(196, 64, 62), font=f2)
    save(im, "dorm4_stop_sign.png")

# 9. 综合楼楼梯口绿色信息公告板 (#50, #32)
def make_comp_stair_notice():
    w, h = 256, 320
    im = Image.new("RGB", (w, h), (234, 238, 234))
    d = ImageDraw.Draw(im)
    d.rectangle([6, 6, w - 6, 146], fill=(56, 126, 118), outline=(220, 226, 224), width=4)
    f = get_font(22, bold=True)
    d.text((34, 22), "楼层教室分布", fill=(255, 255, 255), font=f)
    for y in (62, 86, 110):
        d.rectangle([24, y, w - 24, y + 12], fill=(214, 236, 232))
    d.rectangle([6, 164, w - 6, h - 6], fill=(224, 228, 224), outline=(140, 148, 146), width=4)
    for y in range(186, h - 22, 24):
        d.rectangle([22, y, w - 22, y + 10], fill=(168, 174, 172))
    save(im, "comp_stair_notice.png")

# 10. 附中教学楼监控/温馨提示蓝色竖牌 (#03, #59)
def make_fz_blue_sign():
    w, h = 192, 288
    im = Image.new("RGB", (w, h), (58, 116, 186))
    d = ImageDraw.Draw(im)
    d.rectangle([8, 8, w - 8, h - 8], outline=(240, 246, 252), width=4)
    f1 = get_font(28, bold=True)
    f2 = get_font(24, bold=True)
    d.text((36, 32), "温馨提示", fill=(255, 240, 168), font=f1)
    d.text((36, 94), "您已进入", fill=(255, 255, 255), font=f1)
    d.text((36, 138), "监控区域", fill=(255, 255, 255), font=f1)
    d.rectangle([28, 196, w - 28, 252], fill=(238, 244, 250))
    d.text((38, 210), "文明校园", fill=(54, 108, 176), font=f2)
    save(im, "fz_blue_sign.png")

if __name__ == "__main__":
    make_comp_door_grey()
    make_comp_door_wood()
    make_comp_win_barred()
    make_comp_mural_wall()
    make_comp_slogans()
    make_dorm4_sign_v2()
    make_dorm4_notice_boards()
    make_dorm4_stop_sign()
    make_comp_stair_notice()
    make_fz_blue_sign()
    print("ALL SOUTH DETAIL TEXTURES GENERATED.")
