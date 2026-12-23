"""Food photos for the pages, from source/. They arrived about 400 px wide. hd/<name>.jpg is the same photo enlarged four times
(Real-ESRGAN x4plus); some of the plain enlargement is mixed back in, so the food keeps its own texture."""
from common import *
DEST = ROOT / 'src/assets/photos'; DEST.mkdir(parents=True, exist_ok=True)
for name, wide in {'sauce-white': 1000, 'sauce-hot': 1000, 'trays': 1300, 'platter-logo': 800}.items():
    im = Image.open(ROOT / f'tools/art/source/{name}.jpg').convert('RGB'); size = (wide, round(im.height * wide / im.width))
    out = im.resize(size, Image.LANCZOS); hd = HD / f'{name}.jpg'
    if hd.exists(): out = Image.blend(Image.open(hd).convert('RGB').resize(size, Image.LANCZOS), out, .4)
    out.save(DEST / f'{name}.webp', quality=88, method=6); print(name, size, 'enlarged' if hd.exists() else 'plain')
