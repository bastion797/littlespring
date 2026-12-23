#!/usr/bin/env python3
"""The app's own files, for the Android app (15.0). The APK carries a copy of the web app, so it starts offline and a bad
web push can't break it; afterwards it updates itself with only the files that changed (native WebUpdate.java).

  python3 tools/webfiles.py copy native/web       # copy the files the APK carries, plus web-files.json and start.html
  python3 tools/webfiles.py manifest OUTDIR       # write web-version.json and web-files.json.gz (published by QA)
  python3 tools/webfiles.py list                  # print what goes where (for checking)

Every file is named with its git blob hash (first 16 hex digits of sha1("blob <size>\\0" + bytes)), so the phone can
check that each file it downloads is exactly the one in that commit, and only fetch files whose hash changed.
Run it from a clean checkout: the hashes come from git (`git ls-files -s`).

What the APK carries: every web file except the folders below. ONLINE folders are big and only needed now and then
(the USDA grocery list, long soundscapes, the photo-reading tool): the phone loads them from the website when needed
and keeps a copy (their hashes are in the list too, so a changed file is fetched again).
"""
import gzip, json, os, re, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKIP = ('vendor/speech/', 'tools/', 'brand/', 'native/', '.github/', '.gitignore', 'README.md', 'CREDITS.md', 'FEEDBACK.md')
ONLINE = ['data/usda/', 'snd/scape/', 'vendor/tesseract/']
# vendor/speech (private voice, 150 MB) is only for computers; phones use their own private voice, so it's left out completely.
# The APK opens this page first; it then opens index.html. (The Android code swaps in an updated index.html only once
# it is in charge of loading files, which is a moment after the very first page request.)
START = ('<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
         '<title>Littlespring</title><style>html,body{margin:0;height:100%;background:#FFF2E6}</style></head><body>'
         '<script>location.replace("/index.html"+location.search+location.hash)</script></body></html>\n')


def git(*a):
    return subprocess.run(['git', *a], cwd=ROOT, check=True, capture_output=True, text=True).stdout


def files():
    """{path: hash16} for every web file in git (including ONLINE ones)."""
    out = {}
    for line in git('ls-files', '-s', '-z').split('\0'):
        if not line: continue
        meta, path = line.split('\t', 1)
        mode, sha, stage = meta.split()
        if mode == '160000' or path.startswith(SKIP): continue
        out[path] = sha[:16]
    return dict(sorted(out.items()))


def app_ver():
    m = re.search(r"APP_VER='([^']*)'", (ROOT / 'js/app.js').read_text())
    return m.group(1) if m else '?'


def manifest():
    return {'v': 1, 'sha': git('rev-parse', 'HEAD').strip(), 'time': int(git('log', '-1', '--format=%ct').strip()),
            'ver': app_ver(), 'online': ONLINE, 'files': files()}


def is_online(p):
    return p.startswith(tuple(ONLINE))


def check_clean(F):
    """The hashes come from git, so the copied files must be exactly what git has."""
    dirty = [l[3:] for l in git('status', '--porcelain').splitlines() if l[3:] in F]
    if dirty: raise SystemExit('webfiles: these files have changes git doesn\'t have yet (commit them first): ' + ', '.join(dirty[:10]))


def copy(dest):
    M = manifest()
    check_clean(M['files'])
    dest = Path(dest)
    if dest.exists(): shutil.rmtree(dest)
    n = size = 0
    for p in M['files']:
        if is_online(p): continue
        d = dest / p
        d.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / p, d)
        n += 1; size += d.stat().st_size
    (dest / 'web-files.json').write_text(json.dumps(M, separators=(',', ':')))
    (dest / 'start.html').write_text(START)
    print(f'webfiles: copied {n} files ({size // (1 << 20)} MB) for version {M["ver"]} ({M["sha"][:7]}) to {dest}')


def write_manifest(outdir):
    M = manifest()
    out = Path(outdir); out.mkdir(parents=True, exist_ok=True)
    (out / 'web-files.json.gz').write_bytes(gzip.compress(json.dumps(M, separators=(',', ':')).encode(), 9))
    (out / 'web-version.json').write_text(json.dumps({k: M[k] for k in ('v', 'sha', 'time', 'ver')}))
    print(f'webfiles: list of {len(M["files"])} files for {M["ver"]} ({M["sha"][:7]}) in {out}')


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'list'
    if cmd == 'copy': copy(sys.argv[2] if len(sys.argv) > 2 else ROOT / 'native/web')
    elif cmd == 'manifest': write_manifest(sys.argv[2])
    elif cmd == 'list':
        F = files(); inn = [p for p in F if not is_online(p)]
        sz = lambda L: sum((ROOT / p).stat().st_size for p in L if (ROOT / p).exists()) // (1 << 20)
        print(f'in the APK: {len(inn)} files, {sz(inn)} MB; online: {len(F) - len(inn)} files, {sz([p for p in F if is_online(p)])} MB')
    else: raise SystemExit(__doc__)


if __name__ == '__main__':
    main()
