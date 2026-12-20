#!/usr/bin/env python3
"""Cut ChatGPT lesson sheets (lessons-NN.png: 6 pictures in a 3x2 grid on magenta #FF00FF) into one picture per lesson.

  python3 tools/art/build_lesson_art.py <folder with lessons-NN.png>

Splits each sheet into 6 equal cells, cuts away the magenta, trims, saves img/lsn/<lesson id>.webp (up to 480 px),
then reruns tools/lessons/build.py, which lists the pictures in data/courses.js (LS_LSNART) so the app shows them.
tools/art/lesson-sheets.json says which lesson is in which cell (made by tools/art/lesson_prompts.py)."""
import json, os, sys, glob, subprocess
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build_pack import key
OUT = os.path.join(ROOT, 'img', 'lsn'); MAX = 480


def main(src):
    os.makedirs(OUT, exist_ok=True)
    plan = json.load(open(os.path.join(ROOT, 'tools/art/lesson-sheets.json')))
    n = 0
    for f in sorted(glob.glob(os.path.join(src, '**', 'lessons-*.png'), recursive=True)):
        name = os.path.splitext(os.path.basename(f))[0]
        if name not in plan: print('skipped (not a known sheet):', f); continue
        im = key(f); W, H = im.size
        for i, lid in enumerate(plan[name]):
            c = im.crop((W * (i % 3) // 3, H * (i // 3) // 2, W * (i % 3 + 1) // 3, H * (i // 3 + 1) // 2))
            box = c.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
            if not box: print('empty cell:', name, i + 1, lid); continue
            c = c.crop(box); pad = int(max(c.size) * .03)
            p = Image.new('RGBA', (c.width + pad * 2, c.height + pad * 2), (0, 0, 0, 0)); p.paste(c, (pad, pad))
            p.thumbnail((MAX, MAX), Image.LANCZOS)
            p.save(os.path.join(OUT, lid + '.webp'), 'WEBP', quality=86, method=6); n += 1
    print(n, 'lesson pictures saved to img/lsn')
    subprocess.run([sys.executable, os.path.join(ROOT, 'tools/lessons/build.py')], check=True)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '.')
