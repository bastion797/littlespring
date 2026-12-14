#!/usr/bin/env python3
"""Art pack 17: wide art for big windows (up to 21:9 ultrawide).

  python3 tools/art/import_pack17.py /path/to/unzipped/finished

stills/night-screen-wide.png → img/art/night-screen-wide.webp
home-wide/<layer>.png        → img/home/wide/<layer>.webp, e.g. far-winter.png, sky-night.png

Each Home layer comes back from the art AI wider, with the original scene somewhere in it. This finds the original
inside the new picture (template matching at many sizes), scales and shifts the new picture so the original lands
exactly where the app expects it, and pastes the original's own pixels back over that spot with soft edges. That way
the wide layers line up with each other, with the lit windows and with Sprig's garden pieces.

Canvas: 5120 × 1100. The original (1600 × 600) becomes 2933 × 1100 and sits at x = 1531, so that with the app's
"fit to height, 70% across" placement it lands on screen exactly where the narrow layer did.
The cottage (mid-*) and lit-windows layers need no art: they are the original with empty space around it.
"""
import sys
import numpy as np
import cv2
from PIL import Image
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from build_pack import key  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
HOME, WIDE, ART = ROOT / 'img/home', ROOT / 'img/home/wide', ROOT / 'img/art'
CW, CH = 5120, 1100
OW = round(1600 * CH / 600)          # 2933
OX = round(0.70 * (CW - OW))         # 1531
MAG = (255, 0, 255)


def on_magenta(rgba):
    bg = Image.new('RGBA', rgba.size, MAG + (255,)); bg.alpha_composite(rgba); return bg.convert('RGB')


def locate(big_rgb, orig_rgb):
    """Where (and how big) the original sits inside the new picture: (scale of original, x, y, score)."""
    B = cv2.cvtColor(np.asarray(big_rgb), cv2.COLOR_RGB2GRAY)
    best = None
    for frac in np.linspace(0.55, 1.0, 46):            # the original's height as a share of the new picture's height
        h = int(B.shape[0] * frac); w = int(h * orig_rgb.width / orig_rgb.height)
        if w >= B.shape[1] or h < 50: continue
        T = cv2.cvtColor(np.asarray(orig_rgb.resize((w, h), Image.LANCZOS)), cv2.COLOR_RGB2GRAY)
        r = cv2.matchTemplate(B, T, cv2.TM_CCOEFF_NORMED)
        _, sc, _, loc = cv2.minMaxLoc(r)
        if best is None or sc > best[3]: best = (h / orig_rgb.height, loc[0], loc[1], sc)
    return best


def feather(w, h, edge):
    a = np.ones((h, w), np.float32)
    ramp = np.linspace(0, 1, edge, dtype=np.float32)
    a[:, :edge] *= ramp; a[:, -edge:] *= ramp[::-1]
    return a


def home_layer(src, name):
    orig = Image.open(HOME / f'{name}.webp').convert('RGBA')
    sky = name.startswith('sky-')
    new = Image.open(src).convert('RGB')
    s, x, y, score = locate(new, orig.convert('RGB') if sky else on_magenta(orig))
    if score < 0.5:
        print(f'  ! {name}: the original scene was not found in the new picture (match {score:.2f}); check it by eye'); return False
    k = CH / (orig.height * s)                          # scale the new picture so the original becomes 1100 tall
    M = np.float32([[k, 0, OX - x * k], [0, k, -y * k]])
    arr = cv2.warpAffine(np.asarray(new), M, (CW, CH), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
    gap_l, gap_r = OX - x * k, (new.width - x) * k - (CW - OX)
    if gap_l > 2 or gap_r < -2: print(f'  ! {name}: not quite wide enough, edges were stretched by {max(0, gap_l):.0f} / {max(0, -gap_r):.0f} px')
    wide = Image.fromarray(arr)
    if not sky:
        tmp = WIDE / f'_{name}.png'; wide.save(tmp); wide = key(tmp); tmp.unlink()
    else:
        wide = wide.convert('RGBA')
    # the original's own pixels go back on top, fading in over 120 px at its sides
    o = orig.resize((OW, CH), Image.LANCZOS)
    W = np.asarray(wide).astype(np.float32); O = np.asarray(o).astype(np.float32)
    a = feather(OW, CH, 120)[..., None]
    reg = W[:, OX:OX + OW]
    W[:, OX:OX + OW] = reg * (1 - a) + O * a
    Image.fromarray(W.clip(0, 255).astype(np.uint8), 'RGBA').save(WIDE / f'{name}.webp', quality=82, method=6)
    print(f'  {name}: match {score:.2f}')
    return True


def padded(name):
    """Layers that are one object in the middle (the cottage, the lit windows) need no new art: just room around them."""
    o = Image.open(HOME / f'{name}.webp').convert('RGBA').resize((OW, CH), Image.LANCZOS)
    c = Image.new('RGBA', (CW, CH)); c.paste(o, (OX, 0)); c.save(WIDE / f'{name}.webp', quality=82, method=6)


def main(F):
    F = Path(F)
    if (F / 'finished').is_dir(): F = F / 'finished'
    WIDE.mkdir(parents=True, exist_ok=True)
    done = []
    n = F / 'stills' / 'night-screen-wide.png'
    if n.exists():
        im = Image.open(n).convert('RGB'); im.thumbnail((3840, 1620), Image.LANCZOS); im.save(ART / 'night-screen-wide.webp', quality=80, method=6)
        print('  night-screen-wide'); done.append('night-screen-wide')
    for p in sorted((F / 'home-wide').glob('*.png')):
        if (HOME / f'{p.stem}.webp').exists() and home_layer(p, p.stem): done.append(p.stem)
    if any(d != 'night-screen-wide' for d in done):
        for n in ['windows'] + [f'mid-{x}' for x in ('spring', 'summer', 'autumn', 'winter')]: padded(n); done.append(n)
    print('home layers for HOMEWIDE in js/anim.js:', [d for d in done if d != 'night-screen-wide'])


if __name__ == '__main__':
    main(sys.argv[1])
