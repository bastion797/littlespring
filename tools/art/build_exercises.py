#!/usr/bin/env python3
"""Put new exercise animations into the app.

  python3 tools/art/build_exercises.py /path/to/folder

The folder holds one file per exercise, named by its slug (see brand/exercise-animation-pack.md), as a GIF,
MP4/WEBM/MOV, or animated WEBP: e.g. goblet-squat.gif, cat-cow.mp4. Each becomes img/<slug>.webp: 512 x 512,
white background, looping, at most 15 fps and about 4 seconds, so the app stays small. Existing files are replaced.
"""
import subprocess, sys, tempfile, json, re
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'img'


def slugs():
    s = (ROOT / 'js/core.js').read_text()
    names = re.findall(r"^X\('[^']+','([^']+)'", s, re.M)
    return {re.sub(r'^-+|-+$', '', re.sub(r'[^a-z0-9]+', '-', n.lower().replace('’', '').replace("'", ''))): n for n in names}


def from_frames(frames, durs, out):
    F = []
    for f in frames:
        f = f.convert('RGBA'); bg = Image.new('RGBA', f.size, (255, 255, 255, 255)); bg.alpha_composite(f)
        w, h = bg.size; s = max(w, h); sq = Image.new('RGB', (s, s), 'white'); sq.paste(bg.convert('RGB'), ((s - w) // 2, (s - h) // 2))
        F.append(sq.resize((512, 512), Image.LANCZOS))
    # keep at most ~15 fps
    avg = sum(durs) / len(durs) if durs else 66
    step = max(1, round(66 / max(avg, 1)))
    F, durs = F[::step], [sum(durs[i:i + step]) for i in range(0, len(durs), step)]
    F[0].save(out, 'WEBP', save_all=True, append_images=F[1:], duration=[max(40, d) for d in durs], loop=0, quality=72, method=6)


def convert(src, out):
    if src.suffix.lower() in ('.gif', '.webp'):
        im = Image.open(src); fr, du = [], []
        for i in range(getattr(im, 'n_frames', 1)):
            im.seek(i); fr.append(im.copy()); du.append(im.info.get('duration', 80) or 80)
        return from_frames(fr, du, out)
    with tempfile.TemporaryDirectory() as td:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(src), '-t', '6', '-vf', 'fps=15,scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:white', f'{td}/f%04d.png'], check=True)
        P = sorted(Path(td).glob('f*.png')); from_frames([Image.open(p) for p in P], [66] * len(P), out)


def main(folder):
    S = slugs(); done, skip = [], []
    for f in sorted(Path(folder).iterdir()):
        if f.suffix.lower() not in ('.gif', '.webp', '.mp4', '.webm', '.mov'): continue
        if f.stem not in S: skip.append(f.name); continue
        convert(f, OUT / f'{f.stem}.webp'); done.append(f.stem)
    # make sure the app knows these have pictures
    t = (ROOT / 'js/training.js').read_text(); m = re.search(r'HAVE_GIF=new Set\((\[.*?\])\)', t); have = set(json.loads(m.group(1))) | set(done)
    (ROOT / 'js/training.js').write_text(t[:m.start(1)] + json.dumps(sorted(have)) + t[m.end(1):])
    print(f'{len(done)} animations updated' + (f'; names not recognised (check the slug): {", ".join(skip)}' if skip else ''))


if __name__ == '__main__':
    main(sys.argv[1])
