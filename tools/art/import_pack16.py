#!/usr/bin/env python3
"""Art packs 14, 15 and 16 (December 2026): the 'finished' folder from the Next art round → app art.

  python3 tools/art/import_pack16.py /path/to/unzipped/finished

stills/ → img/art/still-<name>.webp (magenta removed, trimmed, at most 640 px)
          night-screen and morning-report are full-bleed scenes → img/art/<name>.webp
dewey/  → img/art/coach-<x>.webp (420 px, like the teaching art) and dewey read-record → img/art/still-read-record.webp
emoji/  → img/emo/<name>.webp (96 px)
widget/ → native/res-extra/drawable-nodpi/ls_sprig_*.webp (one shared crop, so Sprig doesn't jump between frames)
          card-today / card-quick → native/res-extra/drawable-nodpi/ls_card_*.9.png (nine-patch: corners and vine stay sharp)
"""
import sys
import numpy as np
from PIL import Image
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from build_pack import key  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
ART, EMO, NAT = ROOT / 'img/art', ROOT / 'img/emo', ROOT / 'native/res-extra/drawable-nodpi'


def trim(im, pad=8):
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 8)
    if not len(xs): return im
    x0, y0, x1, y1 = max(0, xs.min() - pad), max(0, ys.min() - pad), min(im.width, xs.max() + pad + 1), min(im.height, ys.max() + pad + 1)
    return im.crop((x0, y0, x1, y1))


def fit(im, mx):
    im = im.copy(); im.thumbnail((mx, mx), Image.LANCZOS); return im


def square(im, size):
    im = fit(im, size); c = Image.new('RGBA', (size, size)); c.paste(im, ((size - im.width) // 2, (size - im.height) // 2)); return c


def nine(src, out, w, stretch_x, stretch_y):
    """A nine-patch: a 1 px border whose black marks say which rows and columns may stretch."""
    im = key(src)
    im = trim(im, 0).resize((w, round(w * im.height / im.width)), Image.LANCZOS)
    W, H = im.size
    c = Image.new('RGBA', (W + 2, H + 2), (0, 0, 0, 0)); c.paste(im, (1, 1))
    px = c.load()
    for x in range(int(W * stretch_x[0]), int(W * stretch_x[1])): px[x + 1, 0] = (0, 0, 0, 255)
    for y in range(int(H * stretch_y[0]), int(H * stretch_y[1])): px[0, y + 1] = (0, 0, 0, 255)
    # content area (right and bottom lines): nearly the whole card, so the widget's own padding decides the spacing
    for x in range(int(W * 0.03), int(W * 0.97)): px[x + 1, H + 1] = (0, 0, 0, 255)
    for y in range(int(H * 0.03), int(H * 0.97)): px[W + 1, y + 1] = (0, 0, 0, 255)
    c.save(out, optimize=False)


def main(F):
    F = Path(F)
    if (F / 'finished').is_dir(): F = F / 'finished'
    ART.mkdir(parents=True, exist_ok=True); EMO.mkdir(parents=True, exist_ok=True); NAT.mkdir(parents=True, exist_ok=True)
    n = 0
    for p in sorted((F / 'stills').glob('*.png')):
        if p.stem in ('night-screen', 'morning-report'):
            im = Image.open(p).convert('RGB'); im.thumbnail((720, 1600) if p.stem == 'night-screen' else (960, 480), Image.LANCZOS)
            im.save(ART / f'{p.stem}.webp', quality=82, method=6)
        else:
            fit(trim(key(p)), 640).save(ART / f'still-{p.stem}.webp', quality=88, method=6)
        n += 1
    for p in sorted((F / 'dewey').glob('*.png')):
        name = 'still-read-record' if p.stem == 'read-record' else p.stem
        fit(trim(key(p)), 420 if p.stem.startswith('coach') else 640).save(ART / f'{name}.webp', quality=88, method=6); n += 1
    for p in sorted((F / 'emoji').glob('*.png')):
        square(trim(key(p), 4), 96).save(EMO / f'{p.stem}.webp', quality=90, method=6); n += 1
    W = F / 'widget'
    poses = sorted(W.glob('sprig-*.png'))
    if poses:
        keyed = {p.stem: key(p) for p in poses}
        box = None
        for im in keyed.values():
            a = np.asarray(im)[..., 3]; ys, xs = np.where(a > 8)
            b = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
            box = b if box is None else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
        box = (max(0, box[0] - 6), max(0, box[1] - 6), box[2] + 6, box[3] + 6)
        for s, im in keyed.items():
            fit(im.crop(box), 384).save(NAT / f'ls_{s.replace("-", "_")}.webp', quality=90, method=6); n += 1
    if (W / 'card-today.png').exists():
        nine(W / 'card-today.png', NAT / 'ls_card_today.9.png', 600, (0.08, 0.55), (0.40, 0.88)); n += 1
    if (W / 'card-quick.png').exists():
        # the little leaf at the left end would stretch with the bar: lift it out as its own picture and paint cream under it
        src = Image.open(W / 'card-quick.png').convert('RGB'); L = (55, 125, 195, 265)
        leaf = src.crop(L); tmp = NAT / '_leaf.png'; leaf.save(tmp); fit(trim(key(tmp), 2), 128).save(NAT / 'ls_quick_leaf.webp', quality=90, method=6); tmp.unlink()
        clean = src.copy(); clean.paste(src.crop((L[0] + 220, L[1], L[2] + 220, L[3])), (L[0], L[1]))
        tmp = NAT / '_quick.png'; clean.save(tmp); nine(tmp, NAT / 'ls_card_quick.9.png', 800, (0.22, 0.80), (0.46, 0.54)); tmp.unlink(); n += 2
    print(f'{n} pictures imported')


if __name__ == '__main__':
    main(sys.argv[1])
