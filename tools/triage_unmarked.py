# -*- coding: utf-8 -*-
"""Triage unmarked photos against annotated categories via ORB feature matching."""
import json, os, sys, collections, cv2, numpy as np

BASE = r"D:\code\sfhp"
REG = json.load(open(os.path.join(BASE, "tools", "regions.json"), encoding="utf-8"))
OUT = os.path.join(BASE, "tools", "unmarked_triage.json")

def imread(p, maxw=900):
    im = cv2.imdecode(np.fromfile(p, dtype=np.uint8), cv2.IMREAD_GRAYSCALE)
    if im is None:
        return None
    h, w = im.shape
    if w > maxw:
        s = maxw / w
        im = cv2.resize(im, (maxw, int(h * s)), interpolation=cv2.INTER_AREA)
    return im

orb = cv2.ORB_create(nfeatures=900, fastThreshold=12)
bf = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=False)

refs = []
for cat, lst in REG.items():
    if cat in ("未标记",):
        continue
    for e in lst:
        p = e["path"]
        if not os.path.exists(p):
            continue
        im = imread(p)
        if im is None:
            continue
        kp, des = orb.detectAndCompute(im, None)
        if des is None or len(kp) < 40:
            continue
        refs.append({"cat": cat, "file": e["file"], "path": p, "kp": kp, "des": des})
print("refs", len(refs), "cats", len(set(r["cat"] for r in refs)))

def score_pair(des_a, kp_a, des_b, kp_b):
    if des_b is None:
        return 0, 0.0
    try:
        m = bf.knnMatch(des_a, des_b, k=2)
    except Exception:
        return 0, 0.0
    good = 0
    for pair in m:
        if len(pair) < 2:
            continue
        a, b = pair
        if a.distance < 0.75 * b.distance:
            good += 1
    # geometric verification via homography on matched points
    return good, good / max(1, min(len(kp_a), len(kp_b)))

un = [e for e in REG.get("未标记", [])]
print("unmarked", len(un))
rows = []
for i, e in enumerate(un):
    p = e["path"]
    im = imread(p)
    if im is None:
        continue
    kp, des = orb.detectAndCompute(im, None)
    if des is None:
        rows.append({"file": e["file"], "path": p, "best": None, "scores": []})
        continue
    scores = []
    for ri, r in enumerate(refs):
        g, ratio = score_pair(des, kp, r["des"], r["kp"])
        if g >= 18:
            scores.append({"cat": r["cat"], "ref": r["file"], "good": g, "ratio": round(ratio, 3)})
    scores.sort(key=lambda x: -x["good"])
    bycat = collections.defaultdict(int)
    for s in scores[:12]:
        bycat[s["cat"]] = max(bycat[s["cat"]], s["good"])
    best = max(bycat.items(), key=lambda kv: kv[1]) if bycat else None
    rows.append({
        "file": e["file"],
        "path": p,
        "best": best[0] if best else None,
        "bestGood": best[1] if best else 0,
        "scores": scores[:6],
    })
    if (i + 1) % 40 == 0:
        print("done", i + 1)

json.dump(rows, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
c = collections.Counter(r["best"] for r in rows)
print("triage best-cat", c)
print("no match", sum(1 for r in rows if not r["best"]))
print("wrote", OUT)
