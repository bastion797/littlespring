#!/usr/bin/env python3
"""Builds js/app.bundle.js: the app's scripts in one file, so the app starts faster (one file to load instead of 111).

  python3 tools/bundle.py          # write js/app.bundle.js and js/load.js
  python3 tools/bundle.py --check  # exit 1 if they are out of date

The list of scripts, in order, lives in index.html between <!--app-scripts and -->. The tags there don't run (they're
inside an HTML comment); js/load.js loads the bundle instead. Add new scripts to that list, as before.

Separate files and one file behave a little differently, so the bundle keeps the separate-file behavior:
- top-level `const` and `let` become `var`. In separate files, a later file's names simply don't exist yet while an
  earlier file runs, so `typeof x` is safe; in one file they'd exist but be unusable until reached (a crash).
- if the bundle ever fails to start, js/load.js reloads once using the separate files, like before.
"""
import re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BLOCK = re.compile(r'<!--app-scripts\n(.*?)\n-->', re.S)


def sources():
    idx = (ROOT / 'index.html').read_text()
    m = BLOCK.search(idx)
    if not m: raise SystemExit('index.html has no <!--app-scripts … --> block')
    return re.findall(r'<script src="((?:js|data)/[^"]+)"></script>', m.group(1))


def bundle_text(files):
    out = ['/* Littlespring app scripts in one file. Built by tools/bundle.py from the list in index.html: edit those files, not this one. */\n'
           '// app.js waits to draw the first screen until every file has run (functions all exist early in one file).\nwindow.__lsBundling=1;\n']
    for f in files:
        src = (ROOT / f).read_text()
        src = re.sub(r'^(?:const|let)(?=\s)', 'var', src, flags=re.M)   # top-level declarations only (they start the line)
        out.append(f'\n/* ---- {f} ---- */\n{src}\n;\n')
    out.append('window.__lsBundling=0;route();\nwindow.__lsBundleOK=1;\n')
    return ''.join(out)


def loader_text(files):
    return ('/* Littlespring: loads the app scripts. Built by tools/bundle.py. One file normally; the separate files if the one\n'
            '   file failed to start in this session (js/load2.js notices and reloads). */\n'
            '(function(){var L=' + repr(files).replace("'", '"') + ';var w=function(s){document.write(\'<script src="\'+s+\'"><\\/script>\')};\n'
            ' var sep=false;try{sep=sessionStorage.getItem("ls_nobundle")==="1"}catch(e){}\n'
            ' if(sep){L.forEach(w)}else{w("js/app.bundle.js");w("js/load2.js")}})();\n')


def main():
    files = sources()
    want = {ROOT / 'js/app.bundle.js': bundle_text(files), ROOT / 'js/load.js': loader_text(files)}
    if '--check' in sys.argv:
        stale = [p.name for p, t in want.items() if not p.exists() or p.read_text() != t]
        print('out of date: ' + ', '.join(stale) if stale else 'bundle up to date')
        sys.exit(1 if stale else 0)
    for p, t in want.items(): p.write_text(t)
    print(f'js/app.bundle.js: {len(files)} scripts, {len(want[ROOT / "js/app.bundle.js"]) // 1024} KB')


if __name__ == '__main__':
    main()
