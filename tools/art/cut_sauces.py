"""The three sauce cups from the close-up photo, laid out in the platter's own units (photo x2, 798 wide)."""
from common import *
S = Image.open(HD / 'logo-closeup.png').convert('RGB'); K = 2.0; size = (round(798 * K), round(1002 * K))
sheet = Image.new('RGBA', size)
#        source ellipse in HD px: cx, cy, rx, ry      where it lands on the platter: x, y, diameter
cups = [((957, 1726, 128, 129), (452, 190, 128), (1.12, 1.19, 1.3)), ((1143, 1600, 117, 126), (576, 205, 128), (1.08, 1.12, 1.16)), ((1221, 1385, 110, 114), (668, 294, 128), (1.05, 1, 1))]
for (cx, cy, rx, ry), (x, y, d), gain in cups:
    box = [round(v) for v in (cx - rx, cy - ry, cx + rx, cy + ry)]; c = S.crop(box); c = Image.fromarray((np.asarray(c) * gain).clip(0, 255).astype('uint8')); m = Image.new('L', (c.width * 3, c.height * 3), 0)
    ImageDraw.Draw(m).ellipse([6, 6, m.width - 7, m.height - 7], fill=255); w = round(d * K); c = c.resize((w, w), Image.LANCZOS).convert('RGBA'); c.putalpha(m.resize((w, w), Image.LANCZOS))
    sh = Image.new('RGBA', size); ImageDraw.Draw(sh).ellipse([x*K - w/2 - 4, y*K - w/2 + 8, x*K + w/2 + 4, y*K + w/2 + 18], fill=(30, 14, 4, 150)); sheet = Image.alpha_composite(sheet, sh.filter(ImageFilter.GaussianBlur(9)))
    ring = Image.new('RGBA', c.size); d2 = ImageDraw.Draw(ring); d2.ellipse([2, 2, w - 3, w - 3], outline=(255, 253, 248, 255), width=11); d2.ellipse([12, 12, w - 13, w - 13], outline=(150, 120, 95, 90), width=3); c = Image.alpha_composite(c, ring)
    sheet.alpha_composite(c, (round(x * K - w / 2), round(y * K - w / 2)))
info = json.loads((OUT / 'dish.json').read_text()); info['sauces'] = save(sheet, 'sauces', K, 1000 / (768 * K), 84); dump('dish', info)
