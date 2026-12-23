"""Shared helpers for cutting sprites. Coordinates are in the units noted per file; K scales them to HD pixels."""
import json, pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parents[2]
HD, OUT = ROOT / 'tools/art/hd', ROOT / 'src/assets/intro'

def curve(pts, n=14):
    """Closed Catmull-Rom curve through pts: smooth edges without overshooting."""
    p, out = np.array(pts, float), []
    for i in range(len(p)):
        a, b, c, d = p[i - 1], p[i], p[(i + 1) % len(p)], p[(i + 2) % len(p)]
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out

def mask(size, pts, k, smooth=True, feather=.8):
    m = Image.new('L', (size[0] * 2, size[1] * 2), 0)
    ImageDraw.Draw(m).polygon([(x * k * 2, y * k * 2) for x, y in (curve(pts) if smooth else pts)], fill=255)
    m = m.resize(size, Image.BILINEAR)
    return m.filter(ImageFilter.GaussianBlur(feather)) if feather else m

def save(im, name, k, scale=1.0, q=88):
    """Trim, scale, write webp. Returns the trimmed box in source units."""
    bb = im.getbbox(); c = im.crop(bb)
    c = c.resize((round(c.width * scale), round(c.height * scale)), Image.LANCZOS)
    OUT.mkdir(parents=True, exist_ok=True); c.save(OUT / f'{name}.webp', quality=q, method=6)
    return [round(v / k, 1) for v in bb]

def dump(name, info):
    (OUT / f'{name}.json').write_text(json.dumps(info, indent=1) + '\n'); print(name, info)
