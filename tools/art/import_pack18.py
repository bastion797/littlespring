#!/usr/bin/env python3
"""Art pack 18: the tall side scenes for big screens.

  python3 tools/art/import_pack18.py /path/to/unzipped/finished

side/sky-<time>.png      → img/side/sky-<time>.webp (full-bleed)
side/<area>-<season>.png → img/side/<area>-<season>.webp (magenta removed)
Then lists every scene that's in place in SIDEART (js/wide.js), so the app switches to them.
"""
import re, sys
from PIL import Image
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from build_pack import key  # noqa: E402
ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'img/side'


def main(F):
    F = Path(F)
    if (F / 'finished').is_dir(): F = F / 'finished'
    src = F / 'side' if (F / 'side').is_dir() else F
    OUT.mkdir(parents=True, exist_ok=True)
    for p in sorted(src.glob('*.png')):
        if p.stem.startswith('sky-'):
            im = Image.open(p).convert('RGB')
        else:
            im = key(p)
        im = im.resize((600, round(600 * im.height / im.width)), Image.LANCZOS)
        im.save(OUT / f'{p.stem}.webp', quality=82, method=6); print(' ', p.stem)
    names = sorted(f.stem for f in OUT.glob('*.webp'))
    w = ROOT / 'js/wide.js'; s = w.read_text()
    s = re.sub(r"const SIDEART=new Set\(\[.*?\]\);", 'const SIDEART=new Set([' + ','.join(f"'{n}'" for n in names) + ']);', s, count=1)
    w.write_text(s); print(len(names), 'side pictures in SIDEART')


if __name__ == '__main__':
    main(sys.argv[1])
