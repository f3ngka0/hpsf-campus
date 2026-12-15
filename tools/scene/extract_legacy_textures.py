# -*- coding: utf-8 -*-
"""Extract embedded images from tools/_campus.glb (bufferView or external) to files."""
import struct, json, os, sys

GLB = sys.argv[1] if len(sys.argv) > 1 else r"D:\code\sfhp\tools\_campus.glb"
OUT = sys.argv[2] if len(sys.argv) > 2 else r"D:\code\sfhp\tools\scene\assets\legacy-tex"
os.makedirs(OUT, exist_ok=True)

f = open(GLB, "rb")
magic = f.read(4)
ver, length = struct.unpack("<II", f.read(8))
clen, ctype = struct.unpack("<II", f.read(8))
j = json.loads(f.read(clen))
# next chunk BIN
blen, btype = struct.unpack("<II", f.read(8))
bin_data = f.read(blen)
print("json", len(j), "bin", len(bin_data), "images", len(j.get("images", [])))

for i, img in enumerate(j.get("images", [])):
    name = img.get("name") or f"image-{i}"
    bv = img.get("bufferView")
    mime = img.get("mimeType", "image/png")
    ext = {"image/webp": ".webp", "image/png": ".png", "image/jpeg": ".jpg"}.get(mime, ".bin")
    if bv is None:
        print("skip external", name, img.get("uri"))
        continue
    v = j["bufferViews"][bv]
    off = v.get("byteOffset", 0)
    ln = v["byteLength"]
    data = bin_data[off:off + ln]
    path = os.path.join(OUT, f"{name}{ext}")
    open(path, "wb").write(data)
    print(name, ext, ln)
print("out", OUT)
