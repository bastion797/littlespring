#!/usr/bin/env python3
"""Turn an art pack (PNGs on a magenta #FF00FF background) into the app's transparent webp art.

  python3 tools/art/build_pack.py /path/to/unzipped-pack

Animations: one folder per move (idle/, wave/, ...), frames in name order → img/art/buddy-<move>.webp
(256 px; + a still -poster.webp for people who turn off motion). All moves share one crop so the character
doesn't jump in size when the app swaps between them. Stills, teaching art and icons → img/art/*.webp.
"""
import json, os, sys
import numpy as np
from PIL import Image
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / 'img/art'
MOVES = {'idle': 140, 'talk': 110, 'wave': 110, 'point': 110, 'cheer': 100, 'read': 180, 'think': 150, 'sleep': 220, 'popin': 80,
         'talk-sleepy': 170, 'talk-train': 100, 'talk-eat': 110, 'talk-body': 110, 'talk-mind': 140, 'talk-hub': 110, 'talk-me': 120, 'talk-garden': 110}
# Dewey's crop from pack 9, so every later pack lines up with it exactly (same size, same spot)
CROP = (202, 339, 796, 933)
NO_STEADY = {'popin'}
HOLD = {'idle': {0: 900}, 'read': {0: 600}, 'sleep': {0: 600}, 'popin': {11: 1200}}


def key(path, tol=110, soft=60):
    """Remove the magenta background, un-mixing the pink fringe from soft edges."""
    im = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    M = np.array([255, 0, 255], np.float32)
    a = np.clip((np.sqrt(((im - M) ** 2).sum(-1)) - tol) / soft, 0, 1)
    fg = np.clip((im - (1 - a[..., None]) * M) / np.maximum(a, 1e-3)[..., None], 0, 255)
    return Image.fromarray(np.dstack([fg, a * 255]).astype(np.uint8), 'RGBA')


def steady(frames):
    """Separately generated frames drift in brightness and warmth, which flickers when the loop restarts.
    Match every frame's colors (per channel, on the character only) to the average of the whole animation."""
    arr = [np.asarray(f).astype(np.float32) for f in frames]
    stats = []
    for a in arr:
        m = a[..., 3] > 200; px = a[..., :3][m]
        stats.append((px.mean(0), px.std(0) + 1e-3))
    tm = np.mean([s[0] for s in stats], 0); ts = np.mean([s[1] for s in stats], 0)
    out = []
    for a, (m, sd) in zip(arr, stats):
        rgb = (a[..., :3] - m) / sd * ts + tm
        out.append(Image.fromarray(np.dstack([np.clip(rgb, 0, 255), a[..., 3]]).astype(np.uint8), 'RGBA'))
    return out


def bbox_union(imgs):
    b = [i.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox() for i in imgs]
    b = [x for x in b if x]
    return min(x[0] for x in b), min(x[1] for x in b), max(x[2] for x in b), max(x[3] for x in b)


def square(box, size, pad=0.04):
    l, t, r, btm = box
    s = max(r - l, btm - t) * (1 + pad * 2)
    cx, cy = (l + r) / 2, (t + btm) / 2
    s = min(s, size)
    x0 = min(max(cx - s / 2, 0), size - s); y0 = min(max(cy - s / 2, 0), size - s)
    return int(x0), int(y0), int(x0 + s), int(y0 + s)


def fit(im, px):
    """Crop to the art, pad to a square, scale to px."""
    box = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox() or (0, 0, *im.size)
    im = im.crop(box); s = max(im.size); c = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    c.paste(im, ((s - im.width) // 2, (s - im.height) // 2)); return c.resize((px, px), Image.LANCZOS)


def save_still(im, name, q=82):
    im.save(ART / f'{name}.webp', 'WEBP', quality=q, method=6)


# Sprig's animations (same framing as his existing anim-*.webp: 400 px, pot 280 px wide at y = 980 in the 1024 frames)
SPRIG = {'yawn': ('anim-yawn', 140), 'sleep-night': ('anim-sleepnight', 200), 'sleep-talk': ('anim-sleeptalk', 140)}
# Sprig's growth stages (folders idle-seed/, idle-sprout/, idle-leafy/, idle-bud/, idle-bloom/) → anim-idle-<stage>.webp
SPRIG.update({f'idle-{k}': (f'anim-idle-{k}', 140) for k in ['seed', 'sprout', 'leafy', 'bud', 'bloom']})
# Sprig asleep at each growth stage (folders sleep-seed/ … sleep-bloom/) → anim-sleep-<stage>.webp, a slow breathing loop
SPRIG.update({f'sleep-{k}': (f'anim-sleep-{k}', 300) for k in ['seed', 'sprout', 'leafy', 'bud', 'bloom']})
SPRIG_CROP = (14, 22, 1009, 1017)


def main(pack):
    pack = Path(pack); ART.mkdir(parents=True, exist_ok=True); made = []
    # pop-in changes from a leaf to Dewey, so averaging its colors across frames would tint him; leave it as drawn
    frames = {m: (lambda L: L if m in NO_STEADY else steady(L))([key(f) for f in sorted((pack / m).glob('*.png'))]) for m in MOVES if (pack / m).is_dir()}
    if frames:
        crop = CROP if frames[next(iter(frames))][0].width == 1024 else square(bbox_union([f for L in frames.values() for f in L]), frames[next(iter(frames))][0].width)
        for m, L in frames.items():
            F = [f.crop(crop).resize((256, 256), Image.LANCZOS) for f in L]
            d = [HOLD.get(m, {}).get(i, MOVES[m]) for i in range(len(F))]
            F[0].save(ART / f'buddy-{m}.webp', 'WEBP', save_all=True, append_images=F[1:], duration=d, loop=0, quality=80, method=6)
            save_still(F[0] if m != 'popin' else F[-1], f'buddy-{m}-poster')
            made.append(f'buddy-{m} ({len(F)} frames)')
    for folder, (name, ms) in SPRIG.items():
        if not (pack / folder).is_dir(): continue
        F = [f.crop(SPRIG_CROP).resize((400, 400), Image.LANCZOS) for f in steady([key(x) for x in sorted((pack / folder).glob('*.png'))])]
        F[0].save(ART / f'{name}.webp', 'WEBP', save_all=True, append_images=F[1:], duration=ms, loop=0, quality=80, method=6)
        save_still(F[0], f'{name}-poster'); made.append(f'{name} ({len(F)} frames)')
    # switch on Sprig's animated growth stages in the app
    st_new = sorted(k[5:] for k in SPRIG if k.startswith('idle-') and (pack / k).is_dir())
    if st_new:
        import re as _re2; f2 = ROOT / 'js/sprig2.js'; t2 = f2.read_text(); cur2 = set(_re2.findall(r"'([a-z]+)'", _re2.search(r'SPRIG_ANIM=new Set\(\[(.*?)\]\)', t2).group(1)))
        f2.write_text(_re2.sub(r'SPRIG_ANIM=new Set\(\[.*?\]\)', 'SPRIG_ANIM=new Set([' + ','.join(f"'{x}'" for x in sorted(cur2 | set(st_new))) + '])', t2, count=1))
    # switch on the new talking poses in the app
    tp = sorted(m for m in frames if m.startswith('talk-'))
    if tp:
        g = ROOT / 'js/guide.js'; import re as _re
        cur = set(_re.findall(r"'(talk-[a-z]+)'", _re.search(r'BUDDY_HAVE=new Set\(\[(.*?)\]\)', g.read_text()).group(1)))
        allp = sorted(cur | set(tp))
        g.write_text(_re.sub(r'BUDDY_HAVE=new Set\(\[.*?\]\)', 'BUDDY_HAVE=new Set([' + ','.join(f"'{x}'" for x in allp) + '])', g.read_text(), count=1))
    for f in sorted((pack / 'stills').glob('*.png')) if (pack / 'stills').is_dir() else []:
        if 'sheet' in f.stem: continue          # character reference sheet, not used in the app
        im = key(f)
        save_still(fit(im, 560) if im.width == im.height else im.crop(im.getchannel('A').getbbox()).resize((900, int(900 * im.height / im.width))), f.stem); made.append(f.stem)
    for f in sorted((pack / 'teaching').glob('*.png')) if (pack / 'teaching').is_dir() else []:
        save_still(fit(key(f), 420), f.stem); made.append(f.stem)
    for f in sorted((pack / 'icons').glob('*.png')) if (pack / 'icons').is_dir() else []:
        im = fit(key(f), 256); save_still(im, f'icon-{f.stem}'); made.append(f'icon-{f.stem}')
        if f.stem == 'buddy':
            fit(key(f), 192).save(ROOT / 'native/res-extra/drawable-nodpi/ls_buddy.png', optimize=True); made.append('ls_buddy.png (notification picture)')
    print(len(made), 'made:', ', '.join(made))


if __name__ == '__main__':
    main(sys.argv[1])
