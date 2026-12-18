#!/usr/bin/env python3
"""Cut ChatGPT eating-out food sheets (food-NN.png, up to 8 photos in a 4x2 grid with white gaps) into one photo each.

  python3 tools/art/build_food_photos.py <folder with food-NN.png>

Writes img/fp/<photo key>.webp (320x320) and rewrites data/foodpics.js (the list of photo keys that exist).
tools/art/food-sheets.json says which photo each cell is (made by tools/art/food_prompts.js); js/foodpics.js decides
which foods share each photo."""
import glob, json, os, re, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_recipe_photos import cells, ROOT, SIZE

OUT = os.path.join(ROOT, 'img', 'fp')


def main(src):
    os.makedirs(OUT, exist_ok=True)
    plan = json.load(open(os.path.join(ROOT, 'tools/art/food-sheets.json')))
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
    chains = json.loads(re.search(r'THRIVE_CHAINS=(\[.*?\])', open(os.path.join(ROOT, 'data/brands.js')).read()).group(1))
    have = sorted(os.path.basename(p)[:-5] for p in glob.glob(os.path.join(OUT, '*.webp')))
    with open(os.path.join(ROOT, 'data/foodpics.js'), 'w') as fh:
        fh.write('/* Eating-out food photos that exist (img/fp/<key>.webp), made by tools/art/build_food_photos.py. js/foodpics.js picks the photo for a food. */\n')
        fh.write('window.FOOD_PICS=' + json.dumps(have, separators=(',', ':')) + ';\n')
        fh.write('window.FOOD_CHAINS=' + json.dumps(chains, ensure_ascii=False, separators=(',', ':')) + ';\n')
    n = sum(c.get('n', 0) for sh in plan['sheets'] for c in sh['cells'] if c['pic'] in have)
    print(f'{done} photos cut, {len(have)} in img/fp, about {n} foods have a photo')
    for p in problems: print('  check:', p)


if __name__ == '__main__':
    main(sys.argv[1])
