"""Web-ready images: everything the page shows as PNG/JPG gets a WebP twin, sized for how big it is actually drawn
(x2 for sharp phone/retina screens), so the page downloads far less without looking any different.

  assets/img/*.png       -> same name .webp (glasses, loader glass, logo), full size, alpha kept
  Product_image/*.jpg    -> .webp, the hero card thumbs are drawn ~92x112 (zoomed up to 1.7x) -> cover 400x480
  assets/hd/*.webp       -> fruit cut-outs capped at 800px (largest use: ~370 CSS px backdrop fruit at 2x);
                            ice cream cut-outs (ic-*) keep full size, the ice cream stage draws them big
The originals stay in place (the hd PNGs are the masters for re-generating).
Run: tools/.aivenv/Scripts/python tools/web-images.py
"""
import glob, os
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
kb = lambda p: os.path.getsize(p) / 1024
saved = 0

def report(src, dst, before):
    global saved
    after = kb(dst); saved += before - after
    print(f'{before:7.0f}KB -> {after:6.0f}KB  {os.path.relpath(dst, ROOT)}')

# 1. PNG graphics -> WebP (same pixels, alpha kept)
for p in glob.glob(os.path.join(ROOT, 'assets', 'img', '*.png')):
    im = Image.open(p).convert('RGBA')
    out = p[:-4] + '.webp'
    im.save(out, 'WEBP', quality=90, method=6, alpha_quality=100)
    report(p, out, kb(p))

# 2. hero card thumbs -> WebP, resized to what the card can ever show
for p in glob.glob(os.path.join(ROOT, 'Product_image', '*.jpg')):
    im = Image.open(p).convert('RGB')
    w, h = im.size
    s = max(400 / w, 480 / h)
    if s < 1: im = im.resize((round(w * s), round(h * s)), Image.LANCZOS)
    out = p[:-4] + '.webp'
    im.save(out, 'WEBP', quality=84, method=6)
    report(p, out, kb(p))

# 3. fruit cut-outs: cap the long side (re-encoded from the PNG masters, so no double compression)
for p in glob.glob(os.path.join(ROOT, 'assets', 'hd', '*.webp')):
    name = os.path.basename(p)[:-5]
    if name.startswith('ic-'): continue
    before = kb(p)
    master = p[:-5] + '.png'
    im = Image.open(master if os.path.exists(master) else p).convert('RGBA')
    if max(im.size) > 800:
        s = 800 / max(im.size)
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    im.save(p, 'WEBP', quality=88, method=6)
    report(p, p, before)

print(f'saved {saved / 1024:.1f} MB in total')
