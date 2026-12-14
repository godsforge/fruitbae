"""HD menu photos: Real-ESRGAN 4x upscale of the small menu tile photos -> public/assets/menu/*.webp
Run:  tools/.aivenv/Scripts/python tools/hd-menu.py"""
import os, subprocess, tempfile
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
ESR = os.path.join(HERE, '.esrgan', 'realesrgan-ncnn-vulkan.exe')
OUT = os.path.join(ROOT, 'public', 'assets', 'menu'); os.makedirs(OUT, exist_ok=True)
TMP = tempfile.mkdtemp()
PHOTOS = {
    'sundae': 'imgi_96_a3a86a5f92d83bcdf835b6b3b416136f', 'smoothie-bowl': 'imgi_278_ae60047b634c914eaf7fc24d9b1d6b23',
    'cold-coffee': 'imgi_119_6a10cefa19e607e2aa85655aa0815287', 'choco-waffle': 'imgi_324_364217f67c9443ba233a6ecdaef208f0',
    'honey-waffle': 'imgi_326_6c396e2f20ee2eea6180e31aa02a0e57', 'mango-shakes': 'imgi_184_475a125acbe5dc3c9e96620716983883',
    'sandwich': 'imgi_270_eea037f8f809fe8657a95e78d933d6b8',
}
for name, src in PHOTOS.items():
    a, b = os.path.join(ROOT, 'public', 'Product_image', src + '.jpg'), os.path.join(TMP, name + '.png')
    subprocess.run([ESR, '-i', a, '-o', b, '-n', 'realesrgan-x4plus', '-s', '4'], check=True, capture_output=True, cwd=os.path.dirname(ESR))
    im = Image.open(b).convert('RGB')
    if im.width > 1400: im = im.resize((1400, round(im.height * 1400 / im.width)), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=1, percent=30, threshold=2))
    im.save(os.path.join(OUT, name + '.webp'), 'WEBP', quality=88, method=6)
    print(name, im.size, flush=True)
