"""生成浅白灰细纹大理石无缝贴图（v2）。输出 tools/scene/assets/gate/marble_fine.png
- 基色 #e9e7e2，低频云雾 ±3，细纹 ±2，少量灰色石纹线（低对比）
- 周期函数保证四边无缝；512×512。
"""
import numpy as np
from PIL import Image

N = 512
rng = np.random.default_rng(20261213)
Y, X = np.mgrid[0:N, 0:N]
T = 2 * np.pi / N

# 1) 无缝低频云雾：整数频率余弦叠加
field = np.zeros((N, N), np.float64)
for _ in range(14):
    fx, fy = rng.integers(-5, 6), rng.integers(-5, 6)
    if fx == 0 and fy == 0:
        continue
    w = 1.0 / np.hypot(fx, fy)
    field += w * np.cos(fx * T * X + fy * T * Y + rng.uniform(0, 2 * np.pi))
field = (field - field.mean()) / field.std()

# 2) 石纹线：少量随机折线，周期 wrap，软化后作为暗纹
vein = np.zeros((N, N), np.float64)
for _ in range(46):
    x, y = rng.uniform(0, N), rng.uniform(0, N)
    ang = rng.uniform(0, 2 * np.pi)
    length = rng.uniform(40, 160)
    steps = int(length / 4)
    for _ in range(steps):
        x = (x + np.cos(ang) * 4) % N
        y = (y + np.sin(ang) * 4) % N
        vein[int(y) % N, int(x) % N] += 1.0
        ang += rng.normal(0, 0.18)
for _ in range(3):
    vein = (np.roll(vein, 1, 0) + np.roll(vein, -1, 0) + np.roll(vein, 1, 1) + np.roll(vein, -1, 1) + 2 * vein) / 6
vein = np.clip(vein / (vein.max() + 1e-9) * 3.0, 0, 1)

# 3) 细粒
grain = rng.normal(0, 1, (N, N))

# 4) 合成（RGB 统一，轻微冷色）
base = np.array([233, 231, 226], np.float64)
lum = 3.2 * field - 7.5 * vein + 0.9 * grain
lum = np.clip(lum, -12, 10)
img = np.stack([base[0] + lum, base[1] + lum, base[2] + lum + 0.8 * vein], axis=-1)
img = np.round(np.clip(img, 0, 255)).astype(np.uint8)
Image.fromarray(img, "RGB").save("tools/scene/assets/gate/marble_fine.png", optimize=True)
print("wrote tools/scene/assets/gate/marble_fine.png", img.shape, "mean", img.reshape(-1, 3).mean(0))
