"""Stacks the loose platter pieces the intro animates into one picture for the menu page: src/assets/menu/platter.webp."""
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2] / 'src/assets'
SRC = ROOT / 'intro'
ORDER = ('bed', 'eggplant', 'kofta1', 'kofta2', 'fries', 'chickenA', 'chickenB', 'chickenC', 'sauces')

boxes = json.loads((SRC / 'dish.json').read_text())
x0, y0, x1, _ = boxes['tray']
dish = Image.open(SRC / 'tray.webp').convert('RGBA')
k = dish.width / (x1 - x0)
for name in ORDER:
    a, b, c, d = boxes[name]
    piece = Image.open(SRC / f'{name}.webp').convert('RGBA').resize((round((c - a) * k), round((d - b) * k)), Image.LANCZOS)
    dish.alpha_composite(piece, (round((a - x0) * k), round((b - y0) * k)))
out = ROOT / 'menu/platter.webp'
out.parent.mkdir(exist_ok=True)
dish.save(out, quality=88, method=6)
print(out.name, dish.size, out.stat().st_size)
