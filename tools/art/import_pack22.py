#!/usr/bin/env python3
"""Art pack 22 (food noise): cut the 3 by 2 sheet into five emoji pictures and two bigger stills.

  python3 tools/art/import_pack22.py /path/to/food-noise-01.png
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from build_pack import key, ROOT
from PIL import Image
sheet = key(sys.argv[1])
W, H = sheet.width // 3, sheet.height // 2
def cell(i):
    c = sheet.crop(((i % 3) * W, (i // 3) * H, (i % 3 + 1) * W, (i // 3 + 1) * H))
    return c.crop(c.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
def save(c, size, path, pad=.03):
    s = int(max(c.size) * (1 + pad * 2)); o = Image.new('RGBA', (s, s)); o.paste(c, ((s - c.width) // 2, (s - c.height) // 2))
    o.resize((size, size), Image.LANCZOS).save(ROOT / path, 'WEBP', quality=88, method=6); print(path, (ROOT / path).stat().st_size)
for i, n in enumerate(['thought', 'music', 'clock', 'hug', 'peek']):
    save(cell(i), 96, f'img/emo/{n}.webp')
save(cell(3), 384, 'img/art/still-hug.webp'); save(cell(5), 384, 'img/art/still-dewey-listen.webp')
