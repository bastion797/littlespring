#!/usr/bin/env python3
"""Get a release ready in one step: bumps the version, the offline cache and adds the What's new entry.

  python3 tools/release.py "Short title" "First change in plain words" "Second change" ...
  python3 tools/release.py --major "Big update" "..."        # 12.3 → 13.0 instead of 12.3 → 12.4
  python3 tools/release.py --cache-only                       # just bump the offline cache (tiny fix, no What's new line)

Then run:  python3 tools/qa/qa.py quick   and push.
"""
import datetime, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
APP, SW, CL = ROOT / 'js/app.js', ROOT / 'sw.js', ROOT / 'js/changelog.js'


def js_str(s):
    return "'" + s.replace('\\', '\\\\').replace("'", '’') + "'"


def bump_cache():
    s = SW.read_text()
    n = int(re.search(r"littlespring-v(\d+)", s).group(1)) + 1
    SW.write_text(re.sub(r"littlespring-v\d+", f'littlespring-v{n}', s, count=1))
    return n


def main(a):
    if not a or a[0] in ('-h', '--help'):
        print(__doc__); return
    if a[0] == '--cache-only':
        print(f'Offline cache → littlespring-v{bump_cache()}'); return
    major = a[0] == '--major'
    if major: a = a[1:]
    if len(a) < 2:
        sys.exit('Give a title and at least one change.')
    title, items = a[0], a[1:]
    app = APP.read_text()
    old = re.search(r"const APP_VER='([^']+)'", app).group(1)
    M, m = (old.split('.') + ['0'])[:2]
    new = f'{int(M) + 1}.0' if major else f'{M}.{int(m) + 1}'
    app = re.sub(r"const APP_VER='[^']+',APP_NOTE='[^']*'", f"const APP_VER='{new}',APP_NOTE={js_str(title)}", app, count=1)
    APP.write_text(app)
    cl = CL.read_text()
    entry = f" [{js_str(new)},'{datetime.date.today().isoformat()}',{js_str(title)},[{','.join(js_str(i) for i in items)}]],\n"
    CL.write_text(cl.replace('const CHANGES=[\n', 'const CHANGES=[\n' + entry, 1))
    n = bump_cache()
    print(f'Version {old} → {new} · offline cache → littlespring-v{n} · What’s new: “{title}” ({len(items)} lines)')


if __name__ == '__main__':
    main(sys.argv[1:])
    import subprocess  # 13.2: keep the one-file app (js/app.bundle.js) in step with the new version
    subprocess.run([sys.executable, str(ROOT / 'tools/bundle.py')], check=False)
