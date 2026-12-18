#!/usr/bin/env python3
"""Cut ChatGPT recipe sheets (recipes-NN.png, 8 photos in a 4x2 grid with white gaps) into one photo per recipe.

  python3 tools/art/build_recipe_photos.py <folder with recipes-NN.png>

Finds each photo by the white gaps (works even when a sheet has fewer than 8), crops it square, saves
img/rx/<picture key>.webp (320x320) and rewrites data/rxpics.js (recipe id -> picture key) for every photo in img/rx.
tools/art/recipe-sheets.json says which recipes each cell is for (made by tools/art/recipe_prompts.js)."""
import json, os, sys, glob
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'img', 'rx')
SIZE = 320


def runs(mask, min_len):
    out, start = [], None
    for i, v in enumerate(list(mask) + [False]):
        if v and start is None: start = i
        elif not v and start is not None:
            if i - start >= min_len: out.append((start, i))
            start = None
    return out


def cells(im):
    a = np.asarray(im.convert('RGB')).astype(int)
    content = (a.min(axis=2) < 236)            # not white
    rows = runs(content.mean(axis=1) > 0.04, 120)
    found = []
    for (y0, y1) in rows:
        cols = runs(content[y0:y1].mean(axis=0) > 0.25, 120)
        for (x0, x1) in cols: found.append((x0, y0, x1, y1))
    return found


def main(src):
    os.makedirs(OUT, exist_ok=True)
    plan = json.load(open(os.path.join(ROOT, 'tools/art/recipe-sheets.json')))
    done, problems = 0, []
    for sh in plan['sheets']:
        f = os.path.join(src, sh['file'])
        if not os.path.exists(f): continue
        im = Image.open(f).convert('RGB')
        boxes = cells(im)
        if len(boxes) != len(sh['cells']):
            problems.append(f"{sh['file']}: found {len(boxes)} photos, expected {len(sh['cells'])}")
            if len(boxes) < len(sh['cells']): continue
        for box, cell in zip(boxes, sh['cells']):
            x0, y0, x1, y1 = box
            w, h = x1 - x0, y1 - y0; s = min(w, h); inset = 4
            cx, cy = x0 + w // 2, y0 + h // 2
            ph = im.crop((cx - s // 2 + inset, cy - s // 2 + inset, cx + s // 2 - inset, cy + s // 2 - inset)).resize((SIZE, SIZE), Image.LANCZOS)
            ph.save(os.path.join(OUT, cell['pic'] + '.webp'), 'WEBP', quality=72, method=6)
            done += 1
    # recipe id -> picture key, for every photo that exists
    have = {os.path.basename(p)[:-5] for p in glob.glob(os.path.join(OUT, '*.webp'))}
    m = {}
    for sh in plan['sheets']:
        for c in sh['cells']:
            if c['pic'] in have:
                for i in c['ids']: m[i] = c['pic']
    with open(os.path.join(ROOT, 'data/rxpics.js'), 'w') as fh:
        fh.write('/* Recipe photos (img/rx/<key>.webp), made by tools/art/build_recipe_photos.py: recipe id -> photo. Recipes that only swap the protein share one. */\n')
        fh.write('window.RX_PICS=' + json.dumps(m, separators=(',', ':')) + ';\n')
    print(f'{done} photos cut, {len(have)} in img/rx, {len(m)} recipes have a photo')
    for p in problems: print('  check:', p)


if __name__ == '__main__':
    main(sys.argv[1])
