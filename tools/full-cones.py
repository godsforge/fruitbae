"""Full waffle cones for two ice-cream cut-outs (public/assets/hd).

ic-mocha    : its photo stops halfway down the cone -> the cone is continued down to a point.
ic-chocchip : a lone scoop -> it is set into a waffle cone made from the mocha cone's texture.

The waffle texture is unwrapped from the mocha photo in cone coordinates (angle around the cone, distance down it),
so the lattice keeps its look and shrinks toward the tip like a real moulded cone.
Run from the repo root:  tools/.aivenv/Scripts/python tools/full-cones.py
(reads the untouched originals from git, so it can be re-run safely)
"""
import io, os, subprocess
import numpy as np
from PIL import Image, ImageFilter

HD = 'public/assets/hd'


def original(name):
    raw = subprocess.run(['git', 'show', f'2297e7a:{HD}/{name}.png'], capture_output=True, check=True).stdout
    return np.asarray(Image.open(io.BytesIO(raw)).convert('RGBA')).astype(np.float32)


def bilinear(img, ys, xs):
    """sample img (H,W,C) at float coords, clamped"""
    H, W = img.shape[:2]
    ys = np.clip(ys, 0, H - 1.001); xs = np.clip(xs, 0, W - 1.001)
    y0 = ys.astype(int); x0 = xs.astype(int); fy = (ys - y0)[..., None]; fx = (xs - x0)[..., None]
    a = img[y0, x0]; b = img[y0, x0 + 1]; c = img[y0 + 1, x0]; d = img[y0 + 1, x0 + 1]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


# ---------------------------------------------------------------- mocha cone geometry + unwrapped texture
mocha = original('ic-mocha')
A = mocha[..., 3]
rows = np.arange(600, 990)
edges = np.array([(np.where(A[y] > 128)[0].min(), np.where(A[y] > 128)[0].max()) for y in rows], np.float32)
# straight-line fit of both cone sides
pl = np.polyfit(rows, edges[:, 0], 1); pr = np.polyfit(rows, edges[:, 1], 1)
cx_of = lambda y: (np.polyval(pl, y) + np.polyval(pr, y)) / 2
hw_of = lambda y: (np.polyval(pr, y) - np.polyval(pl, y)) / 2
print('mocha cone: half-width', hw_of(600), '->', hw_of(999), ' slope/side', (pr[0] - pl[0]) / 2)

# unwrap into cone coordinates: k = angle around the cone (-80..80 deg of the visible face), c = "conformal" distance
# down the cone (each photo row counts HW_REF / half-width), in which the waffle cells are all the same size, so the
# lattice repeats straight down with a clean period
NU = 512
TH = np.linspace(-np.radians(80), np.radians(80), NU)
HW_REF = float(hw_of(760))
py = np.arange(560, 996, dtype=np.float32)
cy = np.concatenate([[0], np.cumsum(HW_REF / hw_of(py[1:]))])        # c at each photo row
c_of_y = lambda y: float(np.interp(y, py, cy))
cs = np.arange(0, cy[-1], 1.0)
Y = np.interp(cs, cy, py)[:, None].astype(np.float32)
X = cx_of(Y) + hw_of(Y) * np.sin(TH)[None, :]
tex = bilinear(mocha[..., :3], np.repeat(Y, NU, 1), X)

# vertical lattice period
lum = tex[:, NU // 4: 3 * NU // 4].mean(2)
lum = lum - lum.mean(0)
best, P = -1, 0
for p in range(25, 160):
    c = (lum[:-p] * lum[p:]).sum() / np.sqrt((lum[:-p] ** 2).sum() * (lum[p:] ** 2).sum())
    if c > best: best, P = c, p
print('lattice period', P, 'corr', round(float(best), 3))

# flatten the photo's top-to-bottom light drift (row means smoothed over one period, so the cells keep their relief)
rowm = tex[:, NU // 5: 4 * NU // 5].mean(1)                     # (rows, 3): per colour channel, so tint drifts go too
trend = np.stack([np.convolve(np.pad(rowm[:, ch], (P // 2, P - P // 2 - 1), mode='edge'), np.ones(P) / P, mode='valid')
                  for ch in range(3)], 1)
n = max(1, (len(cs) - 60) // P)
END = len(cs) - 8
T0 = END - n * P                                   # the tile: the last whole periods of the photo
flat = tex / (trend / trend[T0:END].mean(0))[:, None, :]
tile = flat[T0:END].copy()
# seamless wrap: the tile's last rows fade into the rows that naturally lead into its first row
m = 18
f = np.linspace(0, 1, m)[:, None, None]
tile[-m:] = tile[-m:] * (1 - f) + flat[T0 - m: T0] * f
TILE_H = tile.shape[0]
print('tile', T0, END, 'periods', n)


def tex_at(v, k):
    """waffle colour at conformal distance v (photo c units) and angle index k; repeats below the photo"""
    vv = np.where(v < T0, v, T0 + np.mod(v - T0, TILE_H))
    src = np.where((v < T0)[..., None], bilinear(flat, np.minimum(vv, END - 1), k), bilinear(tile, vv - T0, k))
    return src

def render_cone(H, W, cx, y_top, hw_top, y_tip, v0=0.0, rim=None, tip_round=0.06):
    """RGBA cone from y_top (half-width hw_top) to a point at y_tip. Texture rows advance faster as the cone narrows
    (conformal), so the cells shrink toward the tip. rim: (ellipse depth) to curve the top edge like a real lip."""
    out = np.zeros((H, W, 4), np.float32)
    L = y_tip - y_top
    ys = np.arange(int(y_top - (rim or 0) - 2), int(np.ceil(y_tip)) + 1)
    ys = ys[(ys >= 0) & (ys < H)]
    # v(y): integral of hw_top / hw(y), capped near the tip
    t = np.clip((ys - y_top) / L, 0, 1)
    hw = hw_top * (1 - t)
    # rounded tip
    hw = np.where(t > 1 - tip_round, hw_top * tip_round * np.sqrt(np.clip((1 - t) / tip_round, 0, 1)), hw)
    # conformal: one output row advances the texture by HW_REF / half-width, so cells keep their shape and shrink
    # toward the tip (capped where they'd turn to mush)
    rate = HW_REF / np.maximum(hw, 34)
    v = v0 + np.concatenate([[0], np.cumsum(rate[1:])])
    v = np.where(ys < y_top, v0 + (ys - y_top) * rate[0], v)
    xs = np.arange(W, dtype=np.float32)
    for i, y in enumerate(ys):
        h = max(hw[i], 0.5)
        u = (xs - cx) / h
        inside = np.abs(u) < 1.02
        if not inside.any(): continue
        uu = np.clip(u, -0.999, 0.999)
        th = np.arcsin(uu)
        k = (th + np.radians(80)) / np.radians(160) * (NU - 1)
        col = tex_at(np.full_like(k, v[i]), k)
        # soften the outermost sliver (texture there is the photo's edge)
        a = np.clip((1 - np.abs(u)) * h / 1.2, 0, 1)
        if rim is not None:
            # top lip: the front of the rim dips lower in the middle (seen slightly from above)
            top = y_top + rim * np.sqrt(np.clip(1 - uu ** 2, 0, 1)) - rim
            a = a * np.clip(y - top + 0.5, 0, 1)
            # a toasted lip band right under the edge
            band = np.clip(1 - (y - top) / 9, 0, 1)[:, None]
            col = col * (1 - 0.18 * band) + np.array([196, 128, 58], np.float32) * 0.18 * band
        out[y, :, :3] = np.where(inside[:, None], col, 0)
        out[y, :, 3] = np.where(inside, a * 255, 0)
    # a gentle darkening toward the tip, like the photo's own fall-off
    yy = np.arange(H)[:, None]
    shade = 1 - 0.22 * np.clip((yy - y_top) / L, 0, 1) ** 2
    out[..., :3] *= shade[..., None]
    return out


def over(dst, src):
    a = src[..., 3:4] / 255
    rgb = src[..., :3] * a + dst[..., :3] * (1 - a)
    al = src[..., 3:4] + dst[..., 3:4] * (1 - a)
    return np.concatenate([rgb, al], -1)


def save(arr, name):
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGBA')
    bb = im.getchannel('A').point(lambda p: 255 if p > 8 else 0).getbbox()
    im = im.crop(bb)
    im.save(os.path.join(HD, name + '.png'), optimize=True)
    im.save(os.path.join(HD, name + '.webp'), 'WEBP', quality=90, method=6)
    print(name, im.size)


# ---------------------------------------------------------------- 1. mocha: continue the cone to its point
Y_JOIN = 940                       # rows below this are re-drawn (crossfaded) so the photo's bottom edge disappears
slope = (pl[0] - pr[0]) / 2          # half-width lost per row (sides converge)
hw_join = hw_of(Y_JOIN)
y_tip = Y_JOIN + hw_join / slope * 0.80          # a touch shorter than strict geometry, still reads straight
H = int(y_tip + 12)
canvas = np.zeros((H, mocha.shape[1], 4), np.float32)
# texture row at the join so the lattice continues in phase with the photo
v_join = c_of_y(Y_JOIN)
cone = render_cone(H, mocha.shape[1], cx_of(Y_JOIN), Y_JOIN, hw_join, y_tip, v0=float(v_join))
# match colour/brightness of the new cone to the photo just above the join
ref = mocha[Y_JOIN - 40: Y_JOIN, :, :3][mocha[Y_JOIN - 40: Y_JOIN, :, 3] > 250].mean(0)
got = cone[Y_JOIN: Y_JOIN + 40, :, :3][cone[Y_JOIN: Y_JOIN + 40, :, 3] > 250].mean(0)
cone[..., :3] *= (ref / got)
photo = np.zeros_like(canvas); photo[:mocha.shape[0]] = mocha
# crossfade 50 rows: photo fades out, new cone fades in (and new cone covers below)
w = np.clip((np.arange(H) - Y_JOIN) / 30, 0, 1)[:, None]
blend = photo.copy()
mix = cone[..., :3] * w[..., None] + photo[..., :3] * (1 - w[..., None])
both = (photo[..., 3] > 0) & (cone[..., 3] > 0)
blend[..., :3] = np.where(both[..., None], mix, photo[..., :3])
blend[..., 3] = np.where(np.arange(H)[:, None] >= Y_JOIN, np.maximum(cone[..., 3] * w + photo[..., 3] * (1 - w), cone[..., 3] * (w > 0.999)), photo[..., 3])
blend[..., :3] = np.where((photo[..., 3:4] == 0) & (cone[..., 3:4] > 0), cone[..., :3], blend[..., :3])
# below the photo, only the new cone
blend[mocha.shape[0]:] = cone[mocha.shape[0]:]
save(blend, 'ic-mocha')

# ---------------------------------------------------------------- 2. choco chip: scoop set into a cone
chip = original('ic-chocchip')
CA = chip[..., 3]
ys = np.where(CA.max(1) > 128)[0]
cols = np.where(CA.max(0) > 128)[0]
ball_cx = (cols.min() + cols.max()) / 2
ball_w = cols.max() - cols.min()
hw_top = ball_w * 0.345                         # rim a bit narrower than the scoop, like a scoop sitting in it
y_rim = ys.max() - ball_w * 0.16                # rim hidden behind the lower part of the ball
y_tip = y_rim + hw_top * 2 * 1.85
PAD = 30
H = int(y_tip + PAD); W = chip.shape[1]
cone = render_cone(H, W, ball_cx, y_rim, hw_top, y_tip, rim=hw_top * 0.10, v0=float(T0))
cone[..., :3] *= 1.02
# contact shadow on the cone under the ball's overhang
ball = np.zeros((H, W), np.float32); ball[:chip.shape[0]] = CA / 255
sh = Image.fromarray((ball * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14))
sh = np.asarray(sh).astype(np.float32) / 255
sh = np.roll(sh, 10, axis=0)
cone[..., :3] *= (1 - 0.55 * np.clip(sh * 1.6, 0, 1))[..., None]
base = np.zeros((H, W, 4), np.float32)
base = over(base, cone)
top = np.zeros((H, W, 4), np.float32); top[:chip.shape[0]] = chip
save(over(base, top), 'ic-chocchip')
