"""Renders a realistic star fruit (carambola) cross-section slice -> public/assets/img/starfruit.webp
Procedural: star outline with rounded arms and V notches, waxy green-yellow rind, translucent
golden flesh with radial juice-cell fibres, pale star core, glossy brown seeds, rim shading,
specular highlights and a soft contact shadow.  Run: tools/.aivenv/Scripts/python tools/starfruit.py"""
import math, os
import numpy as np
from PIL import Image, ImageFilter

S = 1024                     # render size (downscaled at the end for anti-aliasing)
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), 'public', 'assets', 'img', 'starfruit.webp')
rng = np.random.default_rng(7)

y, x = np.mgrid[0:S, 0:S].astype(np.float32)
cx = cy = S / 2
dx, dy = x - cx, y - cy
r = np.hypot(dx, dy) / (S / 2)                     # 0 at centre, 1 at the image edge
th = np.arctan2(dy, dx) + math.pi / 2              # 0 = straight up

# star radius as a function of angle: rounded arms, sharpish notches
ph = (th * 5 / (2 * math.pi)) % 1.0                # 0..1 across one arm (0 / 1 = tip, .5 = notch)
arm = np.abs(ph - 0.5) * 2                         # 1 at tip, 0 at notch
R_out = 0.36 + 0.57 * np.power(arm, 1.15)          # outer edge: deep notch (0.36), pointed arm (0.93)
R_out -= 0.035 * np.exp(-((1 - arm) / 0.06) ** 2)   # round off the very tip
R_out += 0.006 * np.sin(th * 23 + 1.3)             # tiny natural wobble
edge = r / R_out                                   # <1 inside the fruit

def smooth(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

inside = 1 - smooth(0.985, 1.0, edge)

# --- colours -------------------------------------------------------------------------------
rind_c = np.array([120, 150, 25], np.float32)     # green-yellow skin
rind_hi = np.array([215, 210, 60], np.float32)
flesh_out = np.array([236, 172, 18], np.float32)  # deep gold near the rind
flesh_in = np.array([255, 222, 92], np.float32)  # pale gold toward the middle
core_c = np.array([255, 246, 196], np.float32)

img = np.zeros((S, S, 3), np.float32)
# flesh gradient (lighter inward)
f = smooth(0.15, 0.95, edge)[..., None]
img[:] = flesh_in * (1 - f) + flesh_out * f

# radial juice-cell fibres: thin streaks fanning from the core
fib = np.sin(th * 260 + np.sin(th * 37) * 2.0) * 0.5 + 0.5
fib *= np.sin(r * 140 + th * 9) * 0.25 + 0.75
noise = rng.normal(0, 1, (S // 8, S // 8)).astype(np.float32)
noise = np.array(Image.fromarray(((noise * 40) + 128).clip(0, 255).astype(np.uint8)).resize((S, S), Image.BICUBIC), np.float32) / 255 - 0.5
tex = (fib - 0.5) * 0.10 + noise * 0.10
img *= (1 + tex[..., None])

# translucent juicy look: brighter bands half-way out along each arm, darker in the notches
glow = np.exp(-((edge - 0.55) ** 2) / 0.02) * (0.6 + 0.4 * arm)
img += glow[..., None] * np.array([18, 16, 6], np.float32)
notch_shade = (1 - arm) * smooth(0.3, 0.95, edge)
img *= (1 - 0.18 * notch_shade)[..., None]

# divider lines from the core to each notch (the carpel walls)
wall = np.exp(-(((ph - 0.5) * R_out * 9) ** 2) / 0.02) * smooth(0.12, 0.3, r) * (1 - smooth(0.85, 0.97, edge))
img = img * (1 - 0.35 * wall[..., None]) + np.array([235, 180, 40], np.float32) * 0.35 * wall[..., None]

# pale star core
core_r = 0.085 + 0.05 * np.power(arm, 1.4)
core = 1 - smooth(0.85, 1.0, r / core_r)
img = img * (1 - core[..., None]) + core_c * core[..., None]

# rind ring: outer 7% of the radius, waxy with a highlight on its inner edge
rind = smooth(0.905, 0.925, edge)
rind_mix = rind_c * (1 - smooth(0.93, 1.0, edge))[..., None] + rind_hi * smooth(0.93, 1.0, edge)[..., None]
img = img * (1 - rind[..., None]) + rind_mix * rind[..., None]
inner_line = np.exp(-((edge - 0.915) ** 2) / 0.00004)
img += inner_line[..., None] * np.array([40, 35, 5], np.float32)

# seeds: one glossy brown seed in each arm, oriented along the arm
for i in range(5):
    a = -math.pi / 2 + i * 2 * math.pi / 5
    sx, sy = cx + math.cos(a) * S * 0.24, cy + math.sin(a) * S * 0.24
    ux, uy = math.cos(a), math.sin(a)
    px, py = x - sx, y - sy
    along, across = px * ux + py * uy, -px * uy + py * ux
    e = (along / (S * 0.055)) ** 2 + (across / (S * 0.024)) ** 2
    seed = 1 - smooth(0.85, 1.0, e)
    shade = np.clip(1.15 - 0.5 * (across / (S * 0.024) + 0.6), 0.6, 1.3)
    scol = np.array([150, 95, 35], np.float32)[None, None] * shade[..., None]
    img = img * (1 - seed[..., None]) + scol * seed[..., None]
    hl = np.exp(-(((along + S * 0.015) / (S * 0.02)) ** 2 + ((across + S * 0.008) / (S * 0.006)) ** 2))
    img += (hl * seed)[..., None] * 110
    # a soft dark pocket around the seed
    pocket = np.exp(-np.clip(e - 1, 0, None) * 2.5) * (1 - seed)
    img *= (1 - 0.12 * pocket)[..., None]

# lighting: gentle top-left key, darker toward the lower right; specular sheen on the cut face
light = 1 + 0.10 * (-(dx + dy) / S)
img *= light[..., None]
spec = np.exp(-(((dx + S * 0.12) / (S * 0.22)) ** 2 + ((dy + S * 0.16) / (S * 0.12)) ** 2))
img += (spec * 34 * (1 - rind))[..., None]

img = np.clip(img, 0, 255)

# soft contact shadow under the slice
sh_edge = np.hypot(dx - S * 0.02, (dy - S * 0.04)) / (S / 2) / (R_out * 1.02)
shadow = (1 - smooth(0.85, 1.15, sh_edge)) * 0.35
alpha = np.maximum(inside, shadow)
rgb = np.where(inside[..., None] > 0, img, np.array([60, 40, 20], np.float32))
rgba = np.dstack([rgb, alpha * 255]).astype(np.uint8)

out = Image.fromarray(rgba, 'RGBA').resize((256, 256), Image.LANCZOS)
out = out.filter(ImageFilter.UnsharpMask(radius=1, percent=40, threshold=1))
os.makedirs(os.path.dirname(OUT), exist_ok=True)
out.save(OUT, 'WEBP', quality=92, method=6)
print('saved', OUT, out.size)
