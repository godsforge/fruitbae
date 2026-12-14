"""HD juice cut-outs: Real-ESRGAN 4x upscale + rembg (AI) background removal.
The hand-traced outlines in cut-juices.py (grown a little) only decide WHICH object to keep,
so fruit and props next to the glass are dropped; the edge itself comes from the AI mask.
Run with the local AI venv:  tools/.aivenv/Scripts/python tools/hd-juices.py [names...]"""
import importlib.util, os, subprocess, sys, tempfile
from PIL import Image, ImageChops, ImageDraw, ImageFilter
from rembg import new_session, remove

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('cj', os.path.join(HERE, 'cut-juices.py'))
cj = importlib.util.module_from_spec(spec); spec.loader.exec_module(cj)

ESR = os.path.join(HERE, '.esrgan', 'realesrgan-ncnn-vulkan.exe')
session = new_session('isnet-general-use')
TMP = tempfile.mkdtemp()


def upscale4(img, name):
    """Real-ESRGAN x4 (rebuilds detail rather than just enlarging)."""
    a, b = os.path.join(TMP, name + '-in.png'), os.path.join(TMP, name + '-x4.png')
    img.save(a)
    subprocess.run([ESR, '-i', a, '-o', b, '-n', 'realesrgan-x4plus', '-s', '4'], check=True, capture_output=True,
                   cwd=os.path.dirname(ESR))
    return Image.open(b).convert('RGB')


def shape_mask(size, shapes, scale, off):
    m = Image.new('L', size, 0); d = ImageDraw.Draw(m)
    for kind, v in shapes:
        if kind == 'poly':
            d.polygon([((x - off[0]) * scale, (y - off[1]) * scale) for x, y in v], fill=255)
        else:
            cx, cy, rx, ry = v; cx, cy = (cx - off[0]) * scale, (cy - off[1]) * scale
            d.ellipse([cx - rx * scale, cy - ry * scale, cx + rx * scale, cy + ry * scale], fill=255)
    return m


def hd_cut(name, src, shapes, height):
    im = Image.open(os.path.join(cj.SRC, src)).convert('RGB')
    bx = shape_mask(im.size, shapes, 1, (0, 0)).getbbox()
    pad = int(max(bx[2] - bx[0], bx[3] - bx[1]) * .08)
    box = (max(0, bx[0] - pad), max(0, bx[1] - pad), min(im.width, bx[2] + pad), min(im.height, bx[3] + pad))
    crop, scale = im.crop(box), 1
    if crop.height < 1400:
        crop, scale = upscale4(crop, name), 4
    cut = remove(crop, session=session, post_process_mask=True)
    grow = max(3, int(crop.width * .012))
    traced = shape_mask(crop.size, shapes, scale, box[:2])
    keep = traced.filter(ImageFilter.MaxFilter(2 * grow + 1)).filter(ImageFilter.GaussianBlur(crop.width * .004))
    ai = Image.composite(cut.getchannel('A'), Image.new('L', crop.size, 0), keep)
    # the AI decides the edge; the traced outline (pulled in a little) fills any bite it took out of the glass
    inner = traced.filter(ImageFilter.MinFilter(2 * grow + 1)).filter(ImageFilter.GaussianBlur(grow / 2))
    alpha = ImageChops.lighter(ai, inner)
    solid = lambda m: m.point(lambda v: 255 if v > 128 else 0).histogram()[255]
    if solid(ai) < .6 * solid(traced):                      # AI missed the object: use the trace
        alpha = traced.filter(ImageFilter.GaussianBlur(max(1.5, crop.width / 900)))
    out = crop.convert('RGBA'); out.putalpha(alpha)
    bb = alpha.point(lambda v: 255 if v > 10 else 0).getbbox(); p = int(out.width * .01)
    out = out.crop((max(0, bb[0] - p), max(0, bb[1] - p), min(out.width, bb[2] + p), min(out.height, bb[3] + p)))
    out = out.resize((max(1, round(out.width * height / out.height)), height), Image.LANCZOS)
    out.save(os.path.join(cj.OUT, name + '.webp'), 'WEBP', quality=90, method=6)
    print(name, out.size, 'x4' if scale > 1 else 'x1', flush=True)


if __name__ == '__main__':
    only = sys.argv[1:]
    for name, (src, outline, extra) in cj.SPECS.items():
        if not only or name in only: hd_cut(name, src, [('poly', outline)] + extra, 1200)
    for name, (src, shapes) in cj.FRUITS.items():
        if not only or name in only: hd_cut(name, src, shapes, 480)
