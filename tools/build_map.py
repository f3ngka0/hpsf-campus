# -*- coding: utf-8 -*-
"""生成标注总图 A1（全量机位/朝向，按分类着色+图例）与分建筑小图。
输入：annotator-service/data/annotations.json + data/plan-overlay.svg
输出：D:/code/sfhp/标注整理/地图/
"""
import json
import math
import os
import re

BASE = r"D:\code\sfhp"
ANN = os.path.join(BASE, "annotator-service", "data", "annotations.json")
PLAN = os.path.join(BASE, "data", "plan-overlay.svg")
OUT = os.path.join(BASE, "标注整理", "地图")
PERCAT = os.path.join(OUT, "分建筑")
os.makedirs(PERCAT, exist_ok=True)

PALETTE = {
    "第一教学楼": "#d32f2f", "第二教学楼": "#c2185b", "办公楼": "#7b1fa2",
    "中山图书馆": "#512da8", "综合楼": "#303f9f", "实训大楼": "#1976d2",
    "校门": "#0288d1", "艺术楼": "#0097a7", "宿舍": "#00796b",
    "教师公寓": "#388e3c", "食堂周围": "#689f38", "体育馆": "#9e9d24",
    "舞台": "#f9a825", "操场": "#f57c00", "小树林": "#e64a19",
    "东坡塘": "#5d4037", "亭子": "#616161", "东坡亭": "#455a64",
    "东坡井": "#8d6e63", "其他": "#9e9e9e", "航拍": "#00acc1",
    "平面规划": "#7986cb", "尺寸参考": "#e57373", "补充图片": "#4db6ac",
}


def esc(s):
    return (str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
            .replace('"', "&quot;"))


def dir_name(deg):
    names = ["北", "东北", "东", "东南", "南", "西南", "西", "西北"]
    return names[int(round(((deg % 360) + 360) % 360 / 45)) % 8]


with open(ANN, encoding="utf-8") as f:
    anns = json.load(f)["annotations"]
plan_raw = open(PLAN, encoding="utf-8").read()
plan_raw = re.sub(r"^\s*<\?xml[^>]*\?>\s*", "", plan_raw)
m = re.match(r"(?s)<svg[^>]*>(.*)</svg>\s*$", plan_raw)
plan_inner = m.group(1)

# 收集已标注且有机位的点
points = []  # (cat, name, x, z, yaw)
for aid, a in anns.items():
    if not a.get("done"):
        continue
    cam = a.get("cam") or {}
    if cam.get("x") is None:
        continue
    cat = a.get("cat") or ("航拍" if aid.startswith("aerial/") else "其他")
    name = aid.split("/")[-1]
    points.append((cat, name, cam["x"], cam["z"], cam.get("yaw")))


def markers_svg(cats=None, r=2.0, arrow=12.0):
    out = []
    groups = {}
    for cat, name, x, z, yaw in points:
        if cats and cat not in cats:
            continue
        groups.setdefault(cat, []).append((name, x, z, yaw))
    for cat in sorted(groups, key=lambda c: -len(groups[c])):
        col = PALETTE.get(cat, "#999")
        out.append('<g data-cat="%s">' % esc(cat))
        for name, x, z, yaw in groups[cat]:
            info = "%s ｜ 机位(%.1f, %.1f)" % (name, x, z)
            if yaw is not None:
                info += " ｜ 朝向 %.0f°(%s)" % (yaw, dir_name(yaw))
            out.append('<circle cx="%.2f" cy="%.2f" r="%.1f" fill="%s" opacity="0.8" '
                       'stroke="#ffffff" stroke-width="0.25"><title>%s</title></circle>'
                       % (x, z, r, col, esc(info)))
            if yaw is not None:
                rad = math.radians(yaw)
                tx, ty = x + math.sin(rad) * arrow, z - math.cos(rad) * arrow
                out.append('<line x1="%.2f" y1="%.2f" x2="%.2f" y2="%.2f" stroke="%s" '
                           'stroke-width="0.7" opacity="0.5"/>'
                           % (x, z, tx, ty, col))
                hl = arrow * 0.28
                p1 = (tx, ty)
                p2 = (tx - math.sin(rad - 0.5) * hl, ty + math.cos(rad - 0.5) * hl)
                p3 = (tx - math.sin(rad + 0.5) * hl, ty + math.cos(rad + 0.5) * hl)
                out.append('<polygon points="%.2f,%.2f %.2f,%.2f %.2f,%.2f" fill="%s" opacity="0.6"/>'
                           % (p1[0], p1[1], p2[0], p2[1], p3[0], p3[1], col))
        out.append("</g>")
    return "".join(out)


# ---------------- A1 总图（3508×4961 px = A1 @150dpi） ----------------
done_total = sum(1 for a in anns.values() if a.get("done"))
cat_count = {}
for cat, *_ in points:
    cat_count[cat] = cat_count.get(cat, 0) + 1

svg = []
svg.append('<svg xmlns="http://www.w3.org/2000/svg" width="3508" height="4961" '
           'viewBox="-335 -330 620 877" font-family="Microsoft YaHei, sans-serif">')
svg.append('<rect x="-335" y="-330" width="620" height="877" fill="#fdfbf4"/>')
svg.append('<rect x="-331" y="-326" width="612" height="646" fill="#ffffff" stroke="#d8d2c2" stroke-width="1.5"/>')
svg.append('<svg x="-327" y="-322" width="604" height="638" viewBox="-310 -270 530 560">')
svg.append(plan_inner)
svg.append(markers_svg())
svg.append("</svg>")
svg.append('<text x="-327" y="348" font-size="13" font-weight="bold" fill="#284c3e">'
           '合浦师范 · 图片标注总图（A1，1m≈1mm 可 1:1 打印）</text>')
svg.append('<text x="-327" y="364" font-size="6.5" fill="#5c6b5f">'
           '已标注 %d 张，其中 %d 张标有机位（见下方图例）；未标注 423 张未画点。'
           '圆点=机位，箭头=朝向（0°=正北，顺时针）。坐标系与 three.js 场景一致，数据见 标注对照表.csv。'
           % (done_total, len(points)) + '</text>')
svg.append('<text x="-327" y="378" font-size="6.5" fill="#5c6b5f">'
           '按分类着色如下（与「分建筑」文件夹内单分类小图对应）：</text>')
items = sorted(cat_count.items(), key=lambda kv: -kv[1])
col_x = [-322, -82, 158]
for i, (cat, n) in enumerate(items):
    cx = col_x[i // 8]
    cy = 398 + (i % 8) * 18
    col = PALETTE.get(cat, "#999")
    svg.append('<rect x="%d" y="%.1f" width="10" height="6.5" fill="%s" rx="1.5"/>' % (cx, cy - 5.5, col))
    svg.append('<text x="%d" y="%.1f" font-size="6.5" fill="#333">%s（%d）</text>' % (cx + 14, cy, esc(cat), n))
svg.append('<text x="-327" y="542" font-size="6" fill="#8a957f">'
           '配套文件：标注对照表.csv（全部字段明细）｜ 标注索引.md（分类分组说明）｜ 校园平面图.svg（纯底图）｜ 分建筑/（单分类机位图，解决标注密集）</text>')
svg.append("</svg>")
with open(os.path.join(OUT, "标注总图_A1.svg"), "w", encoding="utf-8") as f:
    f.write("".join(svg))

# ---------------- 纯底图 ----------------
with open(os.path.join(OUT, "校园平面图.svg"), "w", encoding="utf-8") as f:
    f.write(re.sub(r'\s+width="[^"]*"', "", re.sub(r'\s+height="[^"]*"', "", plan_raw), count=1))

# ---------------- 分建筑小图 ----------------
for cat, n in items:
    s = []
    s.append('<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="1480" '
             'viewBox="-310 -270 530 560" font-family="Microsoft YaHei, sans-serif">')
    s.append(plan_inner)
    s.append(markers_svg(cats={cat}, r=3.0, arrow=18.0))
    s.append('<rect x="-305" y="-262" width="240" height="34" fill="#ffffff" opacity="0.85" stroke="#d8d2c2"/>')
    s.append('<text x="-298" y="-248" font-size="12" font-weight="bold" fill="#284c3e">%s · %d 张机位</text>' % (esc(cat), n))
    s.append('<text x="-298" y="-236" font-size="6.5" fill="#5c6b5f">圆点=机位，箭头=朝向（0°=正北顺时针），坐标与 three.js 场景一致</text>')
    s.append("</svg>")
    with open(os.path.join(PERCAT, "%s.svg" % cat), "w", encoding="utf-8") as f:
        f.write("".join(s))

print("points:", len(points), "done:", done_total, "cats:", len(items))
print("out:", OUT)
