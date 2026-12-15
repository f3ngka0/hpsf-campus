# -*- coding: utf-8 -*-
"""Build zone/photo roadmap from coverage + unmarked triage."""
import json, os, collections

BASE = r"D:\code\sfhp"
COV = json.load(open(os.path.join(BASE, "recon", "coverage.json"), encoding="utf-8"))
TRI = json.load(open(os.path.join(BASE, "tools", "unmarked_triage.json"), encoding="utf-8"))

ZONE_MAP = {
    "校门": "Z1",
    "体育馆": "Z2", "舞台": "Z2", "操场": "Z2",
    "中山图书馆": "Z3", "东坡亭": "Z3", "东坡井": "Z3", "东坡塘": "Z3", "亭子": "Z3", "小树林": "Z3",
    "第一教学楼": "Z4", "第二教学楼": "Z4", "办公楼": "Z4",
    "综合楼": "Z5", "实训大楼": "Z5", "艺术楼": "Z5", "教师公寓": "Z5",
    "宿舍": "Z6", "食堂周围": "Z6",
}
NAME = {
    "Z1": "东校门区", "Z2": "运动场·体育馆·舞台", "Z3": "东坡湖·图书馆·亭井塘",
    "Z4": "教学区", "Z5": "东校园区（综合/实训/艺术/教师公寓）", "Z6": "生活区（宿舍/食堂）",
    "Z7": "参考与补充（航拍/尺寸/规划/未标记）",
}

z = collections.defaultdict(lambda: {"photos": 0, "withCam": 0, "unique": 0, "cats": collections.Counter()})
for p in COV["photos"]:
    zone = ZONE_MAP.get(p["cat"], "Z7")
    z[zone]["photos"] += 1
    if p.get("cam"):
        z[zone]["withCam"] += 1
    z[zone]["cats"][p["cat"]] += 1

tri = collections.Counter()
tri_cam = collections.Counter()
for r in TRI:
    c = r.get("best")
    zone = ZONE_MAP.get(c, "Z7") if c else "Z-unmatched"
    tri[zone] += 1
    if c:
        tri_cam[c] += 1

lines = ["# 区域路线图（自动汇总）", "", "> 由 recon/coverage.json + tools/unmarked_triage.json 生成。",
         "> 1098 张照片 / 1011 张唯一图 / 659 张有机位；84 组 sha256 重复。", ""]
lines.append("| 区域 | 名称 | 分类照片 | 有机位 | 未标记照片 ORB 匹配到本区的张数 |")
lines.append("| --- | --- | --- | --- | --- |")
for zone in ["Z1", "Z2", "Z3", "Z4", "Z5", "Z6", "Z7"]:
    v = z[zone]
    lines.append(f"| {zone} | {NAME[zone]} | {v['photos']} | {v['withCam']} | {tri.get(zone,0)} |")
lines.append(f"| Z-unmatched | ORB 无法归类 | 0 | 0 | {tri.get('Z-unmatched',0)} |")
lines.append("")
lines.append("## 分类明细")
lines.append("")
lines.append("| 分类 | 照片 | 有机位 |")
lines.append("| --- | --- | --- |")
for cat, v in sorted(COV["categories"].items(), key=lambda kv: -kv[1]["photos"]):
    lines.append(f"| {cat} | {v['photos']} | {v['withCam']} |")
lines.append("")
lines.append("## 参考类（Z7）说明")
lines.append("- 航拍 121 张：布局/环境证据主力，按区域分散使用，不单独作为重建区。")
lines.append("- 尺寸参考 59 张：优先用于所有建筑的米制校核。")
lines.append("- 平面规划 60 张：仅作粗方位参考，禁止直接量取。")
lines.append("- 补充图片 16 张 / 其他 7 张：按内容归入对应区。")
lines.append("- 未标记 423 张：ORB 自动匹配只是线索；分到各区的需在对应区 survey 中逐张确认；未匹配的 101 张需要人工过筛。")
open(os.path.join(BASE, "recon", "regions-plan.md"), "w", encoding="utf-8").write("\n".join(lines) + "\n")
print("\n".join(lines[:12]))
print("wrote recon/regions-plan.md")
