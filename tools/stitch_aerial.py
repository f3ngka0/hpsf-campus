# -*- coding: utf-8 -*-
"""Try OpenCV panoramic stitching on an aerial sequence."""
import cv2, glob, os, sys, numpy as np

SEQ = sys.argv[1] if len(sys.argv) > 1 else "DJI_0317"
FILES = sorted(glob.glob(rf"D:\code\sfhp\标注整理\航拍\{SEQ}_f*.jpg"))
print("files", len(FILES), [os.path.basename(f) for f in FILES])
if len(FILES) < 2:
    print("need >=2")
    sys.exit()

imgs = []
for f in FILES:
    im = cv2.imdecode(np.fromfile(f, dtype=np.uint8), cv2.IMREAD_COLOR)
    if im is None:
        continue
    scale = 1200 / im.shape[1]
    imgs.append(cv2.resize(im, None, fx=scale, fy=scale))
print("loaded", [i.shape for i in imgs])

for mode, name in [(cv2.Stitcher_PANORAMA, "panorama"), (cv2.Stitcher_SCANS, "scans")]:
    st = cv2.Stitcher_create(mode)
    status, pano = st.stitch(imgs)
    print(name, "status", status, "size", None if pano is None else pano.shape)
    if status == cv2.Stitcher_OK and pano is not None:
        out = rf"D:\code\sfhp\tools\scene\out\aerial_{SEQ}_{name}.jpg"
        os.makedirs(os.path.dirname(out), exist_ok=True)
        cv2.imwrite(out, pano, [cv2.IMWRITE_JPEG_QUALITY, 88])
        print("wrote", out)
