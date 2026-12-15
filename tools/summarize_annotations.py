# -*- coding: utf-8 -*-
"""Build region manifests from 标注对照表.csv (authoritative paths + cameras)."""
import csv, json, os, collections

BASE = r"D:\code\sfhp"
CSV = os.path.join(BASE, "标注整理", "标注对照表.csv")
OUT = os.path.join(BASE, "tools", "regions.json")
ROOT = os.path.join(BASE, "标注整理")

rows = []
with open(CSV, encoding="utf-8-sig", newline="") as f:
    for r in csv.DictReader(f):
        rows.append(r)
print("csv rows", len(rows))

def num(v):
    try:
        return float(v)
    except Exception:
        return None

regions = collections.OrderedDict()
missing = 0
for r in rows:
    cat = (r.get("分类") or "未分类").strip() or "未分类"
    newp = (r.get("新路径") or "").strip()
    if not newp or not os.path.exists(newp):
        # try basename under category dir
        fn = os.path.basename(newp or r.get("文件名") or "")
        cand = os.path.join(ROOT, cat, fn)
        if os.path.exists(cand):
            newp = cand
        else:
            missing += 1
            newp = newp or cand
    x, z, yaw = num(r.get("机位X")), num(r.get("机位Z")), num(r.get("朝向度数"))
    e = {
        "file": os.path.basename(newp),
        "path": newp,
        "cat": cat,
        "subject": r.get("拍摄对象") or "",
        "part": r.get("拍摄部位") or "",
        "purpose": r.get("图片用途") or "",
        "light": r.get("光照") or "",
        "note": (r.get("备注") or "").strip(),
        "cam": {"x": x, "z": z, "yaw": yaw} if x is not None and z is not None and yaw is not None else None,
    }
    regions.setdefault(cat, []).append(e)

with open(OUT, "w", encoding="utf-8") as f:
    json.dump(regions, f, ensure_ascii=False, indent=1)

for cat, lst in regions.items():
    have = sum(1 for e in lst if os.path.exists(e["path"]))
    cams = sum(1 for e in lst if e["cam"])
    print(f"{cat}\t{len(lst)}\texists={have}\tcam={cams}")
print("missing", missing, "regions", len(regions))
