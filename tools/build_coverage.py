# -*- coding: utf-8 -*-
"""Deduplicate the annotated photo set and build a coverage matrix."""
import json, os, hashlib, collections, csv

BASE = r"D:\code\sfhp"
REG = os.path.join(BASE, "tools", "regions.json")
OUT = os.path.join(BASE, "recon", "coverage.json")
os.makedirs(os.path.dirname(OUT), exist_ok=True)

regions = json.load(open(REG, encoding="utf-8"))

def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for c in iter(lambda: f.read(1 << 20), b""):
            h.update(c)
    return h.hexdigest()

items = []
for cat, lst in regions.items():
    for e in lst:
        items.append({**e, "cat": cat})

byhash = collections.defaultdict(list)
for e in items:
    if os.path.exists(e["path"]):
        e["sha256"] = sha(e["path"])
        byhash[e["sha256"]].append(e)

unique = 0
dup_groups = []
for h, group in byhash.items():
    unique += 1
    if len(group) > 1:
        dup_groups.append({"sha256": h, "count": len(group), "members": [{"cat": g["cat"], "file": g["file"], "cam": g["cam"]} for g in group]})

print("photos", len(items), "unique images", unique, "duplicate groups", len(dup_groups), "duplicate files", len(items) - unique)
for d in sorted(dup_groups, key=lambda x: -x["count"])[:15]:
    print(d["count"], [m["cat"] for m in d["members"]])

# zone assignment (primary)
def zone(cat):
    if cat == "校门":
        return "Z1-gate"
    if cat in ("体育馆", "舞台", "操场"):
        return "Z2-sports"
    if cat in ("中山图书馆", "东坡亭", "东坡井", "东坡塘", "亭子", "小树林"):
        return "Z3-dongpo"
    if cat in ("第一教学楼", "第二教学楼", "办公楼"):
        return "Z4-teaching"
    if cat in ("综合楼", "实训大楼", "艺术楼", "教师公寓"):
        return "Z5-east"
    if cat in ("宿舍", "食堂周围"):
        return "Z6-living"
    if cat in ("航拍", "尺寸参考", "平面规划", "补充图片", "其他", "未标记"):
        return "Z7-reference"
    return "Z7-reference"

zones = collections.defaultdict(lambda: {"photos": 0, "unique": 0, "withCam": 0})
for e in items:
    z = zone(e["cat"])
    zones[z]["photos"] += 1
    if e.get("cam"):
        zones[z]["withCam"] += 1
for h, group in byhash.items():
    zones[zone(group[0]["cat"])]["unique"] += 1

coverage = {
    "schema": "sfhp-coverage/1",
    "photoCount": len(items),
    "uniqueImageCount": unique,
    "zones": {k: dict(v) for k, v in sorted(zones.items())},
    "categories": {cat: {"photos": len(lst), "withCam": sum(1 for e in lst if e.get("cam"))} for cat, lst in regions.items()},
    "duplicateGroups": dup_groups,
    "photos": [
        {
            "file": e["file"],
            "path": e["path"],
            "cat": e["cat"],
            "zone": zone(e["cat"]),
            "subject": e.get("subject", ""),
            "part": e.get("part", ""),
            "note": e.get("note", ""),
            "cam": e.get("cam"),
            "sha256": e.get("sha256"),
            "qa": "pending",
        }
        for e in items
    ],
}
json.dump(coverage, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("wrote", OUT)
