# -*- coding: utf-8 -*-
"""Make labeled contact sheets from region manifest (CSV-driven)."""
import json, os, sys, csv
from PIL import Image, ImageDraw, ImageFont

BASE = r"D:\code\sfhp"
REG = os.path.join(BASE, "tools", "regions.json")
OUT = os.path.join(BASE, "tools", "sheets")
os.makedirs(OUT, exist_ok=True)

try:
    FONT = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc", 14)
    FONT_S = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc", 11)
except Exception:
    FONT = ImageFont.load_default()
    FONT_S = FONT

def sheet(cat, entries, cols=4, rows=3, cell=420):
    label_h = 46
    n = cols * rows
    pages = (len(entries) + n - 1) // n
    manifest = []
    for p in range(pages):
        chunk = entries[p * n:(p + 1) * n]
        W, H = cols * cell, rows * (cell + label_h)
        im = Image.new("RGB", (W, H), (238, 238, 234))
        d = ImageDraw.Draw(im)
        for i, e in enumerate(chunk):
            idx = p * n + i
            r, c = divmod(i, cols)
            x, y = c * cell, r * (cell + label_h)
            try:
                src = Image.open(e["path"]).convert("RGB")
                w, h = src.size
                scale = min(cell / w, cell / h)
                nw, nh = max(1, int(w * scale)), max(1, int(h * scale))
                thumb = src.resize((nw, nh), Image.LANCZOS)
                im.paste(thumb, (x + (cell - nw) // 2, y + (cell - nh) // 2))
                src.close()
            except Exception as ex:
                d.text((x + 8, y + 8), "LOAD FAIL %s" % ex, font=FONT, fill=(180, 0, 0))
            cam = e.get("cam")
            camtxt = ""
            if cam:
                camtxt = "x=%.1f z=%.1f yaw=%.1f" % (cam["x"], cam["z"], cam["yaw"])
            label = "[%d] %s" % (idx, e.get("subject") or e.get("file")[:18])
            d.rectangle([x, y + cell, x + cell, y + cell + label_h], fill=(250, 250, 246))
            d.text((x + 6, y + cell + 3), label[:56], font=FONT, fill=(20, 40, 30))
            d.text((x + 6, y + cell + 22), camtxt + " " + (e.get("part") or "")[:24], font=FONT_S, fill=(80, 90, 80))
            manifest.append({"sheet": "%s_s%d.jpg" % (cat, p + 1), "idx": idx, "path": e["path"], "subject": e.get("subject", ""), "cam": cam})
        fn = os.path.join(OUT, "%s_s%d.jpg" % (cat, p + 1))
        im.save(fn, quality=86)
        print(fn, len(chunk))
    return manifest

if __name__ == "__main__":
    regions = json.load(open(REG, encoding="utf-8"))
    cats = [c for c in os.environ.get("SHEET_CATS", "").split("|") if c] or ["航拍", "校门", "中山图书馆", "东坡井"]
    allm = []
    for cat in cats:
        entries = [e for e in regions.get(cat, []) if os.path.exists(e["path"]) and e.get("cam")]
        print("==", cat, len(entries))
        allm += sheet(cat, entries)
    if allm:
        with open(os.path.join(OUT, "manifest.csv"), "w", encoding="utf-8-sig", newline="") as f:
            w = csv.DictWriter(f, fieldnames=["sheet", "idx", "path", "subject", "cam"])
            w.writeheader()
            for m in allm:
                w.writerow({**m, "cam": json.dumps(m["cam"])})
