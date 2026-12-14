"""Cut the juice glasses (and a few fruits) out of their product photos.

Each glass is traced by hand from the photo: the back of the rim (upper half of an ellipse),
the left and right walls, and the rounded base (lower half of an ellipse); garnishes are
added as extra polygons / ellipses. The mask is feathered slightly so the edge looks natural.
Output: transparent WebP files in public/assets/juices/.   Run: python tools/cut-juices.py
"""
import math, os
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'tools', 'juice-src')
OUT = os.path.join(ROOT, 'public', 'assets', 'juices')
os.makedirs(OUT, exist_ok=True)


def arc(cx, cy, rx, ry, a0, a1, n=40):
    return [(cx + rx * math.cos(a0 + (a1 - a0) * i / n), cy + ry * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]


def glass(top, left, right, bottom):
    """top/bottom = (cx, cy, rx, ry); left/right = wall points from top to bottom."""
    cx, cy, rx, ry = top
    pts = arc(cx, cy, rx, ry, math.pi, 2 * math.pi)          # back of the rim, left → right over the top
    pts += right
    if bottom:
        bx, by, brx, bry = bottom
        pts += arc(bx, by, brx, bry, 0, math.pi)              # base, right → left underneath
    pts += left[::-1]
    return pts


# id: source, glass outline, extra shapes [('poly', pts) | ('ell', (cx, cy, rx, ry))]
SPECS = {
    'mango-passion': ('new-3.jpg', glass((928, 307, 169, 28), [(760, 307), (770, 700), (776, 995)], [(1097, 307), (1090, 700), (1084, 995)], (930, 1000, 154, 32)), []),
    'strawberry-sunrise': ('new-4.jpg', glass((741, 224, 224, 76), [(517, 224), (528, 700), (541, 1112)], [(965, 224), (966, 700), (968, 1112)], (754, 1115, 214, 50)), [
        ('poly', [(845, 112), (905, 98), (950, 92), (992, 140), (1016, 205), (1008, 285), (972, 333), (928, 342), (885, 305), (852, 245), (853, 170)]),
        ('poly', [(958, 340), (972, 200), (985, 115), (1060, 32), (1182, 2), (1176, 62), (1140, 170), (1095, 285), (1065, 400), (1045, 466), (1000, 440), (962, 395)])]),
    'carrot-glow': ('new-5.jpg', glass((942, 172, 247, 112), [(695, 172), (700, 400), (705, 600), (718, 720), (712, 900), (706, 1100), (712, 1200)], [(1190, 172), (1182, 400), (1173, 600), (1160, 700), (1170, 850), (1178, 1000), (1172, 1100), (1166, 1200)], None), [
        ('ell', (1180, 100, 118, 98)), ('poly', [(712, 1200), (1166, 1200), (1166, 1199), (712, 1199)])]),
    'pom-pine': ('new-6.jpg', glass((124, 40, 36, 6), [(89, 40), (90, 120), (92, 186)], [(160, 40), (159, 120), (158, 186)], (125, 188, 33, 5)), [
        ('poly', [(131, 17), (139, 4), (160, 2), (182, 4), (189, 9), (185, 30), (172, 55), (166, 75), (160, 71), (158, 46), (141, 41), (133, 31)])]),
    'avocado-cream': ('new-7.jpg', glass((100, 101, 20, 3), [(80, 101), (80, 190)], [(120, 101), (120, 190)], (100, 191, 20, 3)), []),
    'strawberry-shake': ('new-8.jpg', glass((100, 90, 24, 3), [(76, 90), (77, 205)], [(124, 90), (123, 205)], (100, 208, 23, 4)), []),
    'watermelon': ('old-watermelon.jpg', glass((886, 306, 172, 34), [(714, 306), (725, 700), (735, 985)], [(1058, 306), (1053, 700), (1048, 985)], (891, 994, 157, 36)), []),
    'orange': ('old-orange.jpg', glass((898, 293, 170, 35), [(729, 293), (738, 700), (746, 990)], [(1068, 293), (1062, 700), (1055, 990)], (900, 995, 155, 35)), []),
    'papaya': ('old-papaya.jpg', glass((581, 241, 157, 33), [(425, 241), (431, 600), (437, 880)], [(738, 241), (733, 600), (728, 880)], (582, 884, 146, 36)), []),
    'grape': ('old-grape.jpg', glass((462, 326, 120, 14), [(342, 326), (350, 500), (356, 560), (352, 700), (354, 830)], [(582, 326), (578, 500), (570, 560), (576, 700), (583, 830)], (468, 830, 115, 8)), [
        ('poly', [(300, 652), (390, 655), (420, 690), (470, 720), (555, 775), (505, 792), (500, 832), (470, 880), (482, 960), (420, 966), (330, 962), (260, 950), (230, 900), (172, 842), (200, 800), (250, 760), (286, 720)])]),
    'lemontea': ('old-lemontea.jpg', glass((525, 188, 160, 14), [(365, 188), (380, 400), (395, 600), (402, 750), (405, 950), (402, 980)], [(685, 188), (670, 400), (655, 600), (648, 750), (655, 950), (660, 980)], None), [
        ('poly', [(378, 155), (398, 97), (470, 88), (520, 100), (560, 78), (600, 46), (645, 40), (628, 72), (602, 110), (640, 148), (668, 182), (380, 190)])]),
    'mango': ('old-mango.jpg', glass((84, 83, 23, 3), [(61, 83), (62, 178)], [(107, 83), (106, 178)], (84, 179, 22, 3)), []),
    'coffee': ('old-coffee.jpg', glass((248, 238, 70, 8), [(178, 238), (185, 380), (192, 505)], [(318, 238), (310, 380), (302, 505)], (247, 506, 55, 6)), [
        ('ell', (243, 194, 58, 45)), ('ell', (207, 186, 20, 22))]),
}

# fruit the site had no cut-out for (from the same photos)
FRUITS = {
    'passionfruit': ('new-3.jpg', [('ell', (1476, 611, 137, 124))]),
    'carrot': ('new-5.jpg', [('ell', (372, 755, 117, 117))]),
    'avocado': ('new-7.jpg', [('poly', [(41, 153), (52, 148), (61, 160), (70, 190), (74, 214), (61, 225), (44, 215), (36, 186)])]),
}


def cut(name, src, shapes, height):
    im = Image.open(os.path.join(SRC, src)).convert('RGB')
    S = 4 if im.width < 400 else 1                       # small photos: work at 4x so the edge stays smooth
    if S > 1:                                            # small photo: 4x upscale, then recover crispness
        im = im.resize((im.width * S, im.height * S), Image.LANCZOS)
        im = im.filter(ImageFilter.UnsharpMask(radius=3, percent=140, threshold=2))
        im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=1))
    im = ImageEnhance.Color(im).enhance(1.08)                 # juicier colour, a touch more contrast
    im = ImageEnhance.Contrast(im).enhance(1.04)
    mask = Image.new('L', im.size, 0)
    d = ImageDraw.Draw(mask)
    for kind, v in shapes:
        if kind == 'poly':
            d.polygon([(x * S, y * S) for x, y in v], fill=255)
        else:
            cx, cy, rx, ry = (c * S for c in v)
            d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(max(1.2, im.width / 1200)))
    im.putalpha(mask)
    box = mask.point(lambda a: 255 if a > 8 else 0).getbbox()
    pad = int(im.width * .01)
    im = im.crop((max(0, box[0] - pad), max(0, box[1] - pad), min(im.width, box[2] + pad), min(im.height, box[3] + pad)))
    k = height / im.height
    im = im.resize((max(1, round(im.width * k)), height), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=1, percent=45, threshold=2))   # final HD crispness
    im.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=92, method=6)
    return im.size


if __name__ == '__main__':
  for name, (src, outline, extra) in SPECS.items():
    print(name, cut(name, src, [('poly', outline)] + extra, 900))
  for name, (src, shapes) in FRUITS.items():
    print(name, cut(name, src, shapes, 360))
