"""Renders a realistic ice cube (3/4 view, rounded melt edges, clear glassy body with frosty core, trapped
bubbles, rim highlights) -> public/assets/img/ice-cube.webp. Thrown by the "Add more ice" buttons.
Run: tools/.aivenv/Scripts/python tools/icecube.py"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

S = 1024
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(os.path.dirname(HERE), 'public', 'assets', 'img', 'ice-cube.webp')
rng = np.random.default_rng(11)


def mask(poly, blur=0):
    m = Image.new('L', (S, S), 0)
    ImageDraw.Draw(m).polygon(poly, fill=255)
    if blur: m = m.filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(m).astype(np.float32) / 255


# cube corners (a slightly turned, slightly tilted cube seen from above-front)
c = S / 2
top = [(c - 330, c - 190), (c + 20, c - 330), (c + 345, c - 205), (c - 5, c - 70)]
left = [top[0], top[3], (c - 5, c + 330), (c - 325, c + 190)]
right = [top[3], top[2], (c + 335, c + 185), (c - 5, c + 330)]
outline = [top[0], top[1], top[2], right[2], right[3], left[3]]

# rounded, melted silhouette: blur the hard outline and re-threshold softly
sil = mask(outline, 38)
sil = np.clip((sil - 0.42) / 0.16, 0, 1)

y, x = np.mgrid[0:S, 0:S].astype(np.float32)
mt, ml, mr = mask(top, 30), mask(left, 30), mask(right, 30)
tot = mt + ml + mr + 1e-4
mt, ml, mr = mt / tot, ml / tot, mr / tot

# face colours: top brightest (sky light), left mid, right darker blue
col = (mt[..., None] * np.array([236, 249, 255]) + ml[..., None] * np.array([170, 214, 240])
       + mr[..., None] * np.array([118, 176, 216]))

# frosty milky core (real cubes are cloudy in the middle) and clear edges
d = np.hypot((x - c) / 300, (y - c - 20) / 330)
core = np.clip(1 - d, 0, 1) ** 1.4
noise = Image.fromarray((rng.random((S // 8, S // 8)) * 255).astype(np.uint8)).resize((S, S), Image.BICUBIC)
noise = np.asarray(noise.filter(ImageFilter.GaussianBlur(10))).astype(np.float32) / 255
cloud = core * (0.55 + 0.45 * noise)
col = col * (1 - 0.3 * cloud[..., None]) + np.array([240, 250, 255]) * 0.3 * cloud[..., None]

# internal cracks / streaks
streak = Image.new('L', (S, S), 0); dr = ImageDraw.Draw(streak)
for _ in range(7):
    x0 = c + rng.uniform(-200, 200); y0 = c + rng.uniform(-160, 220)
    dr.line([(x0, y0), (x0 + rng.uniform(-150, 150), y0 + rng.uniform(-120, 120))], fill=int(rng.uniform(90, 170)), width=int(rng.uniform(3, 7)))
streak = np.asarray(streak.filter(ImageFilter.GaussianBlur(3))).astype(np.float32) / 255
col = col + 60 * streak[..., None]

# trapped bubbles
bub = Image.new('L', (S, S), 0); db = ImageDraw.Draw(bub)
for _ in range(26):
    bx = c + rng.normal(0, 120); by = c + rng.normal(30, 130); r = rng.uniform(5, 16)
    db.ellipse([bx - r, by - r, bx + r, by + r], outline=140, width=3)
bub = np.asarray(bub.filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255
col = col + 70 * bub[..., None]

# edges: bright refractive rims where faces meet and along the silhouette
edge_img = Image.new('L', (S, S), 0); de = ImageDraw.Draw(edge_img)
de.line([top[0], top[3], top[2]], fill=255, width=26, joint='curve')
de.line([top[3], right[3]], fill=200, width=22)
edge_img = np.asarray(edge_img.filter(ImageFilter.GaussianBlur(14))).astype(np.float32) / 255
rim = np.clip(sil - np.asarray(Image.fromarray((sil * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(31))).astype(np.float32) / 255, 0, 1)
rim = np.asarray(Image.fromarray((rim * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6))).astype(np.float32) / 255
col = col + 90 * edge_img[..., None] + 70 * rim[..., None]

# specular glints on the top face
for gx, gy, gr, gs in [(c - 120, c - 205, 70, 1.0), (c + 150, c - 230, 40, .7)]:
    g = np.exp(-(((x - gx) / gr) ** 2 + ((y - gy) / (gr * .55)) ** 2))
    col = col + 255 * gs * g[..., None]

# a faint cool shadow tint toward the bottom
col = col * (1 - 0.12 * np.clip((y - c) / 330, 0, 1))[..., None]

# alpha: see-through glassy body (more opaque at rims / frost, clearer in the faces)
alpha = sil * np.clip(0.30 + 0.30 * cloud + 0.55 * rim + 0.45 * edge_img + 0.25 * streak + 0.3 * bub, 0, 1)
rgba = np.dstack([np.clip(col, 0, 255), alpha * 255]).astype(np.uint8)
im = Image.fromarray(rgba, 'RGBA')
im = im.crop(im.getchannel('A').getbbox()).resize((220, 220), Image.LANCZOS)
im.save(OUT, 'WEBP', quality=92, method=6)
print('saved', OUT, im.size)
