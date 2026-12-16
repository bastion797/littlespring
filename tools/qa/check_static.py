"""Checks that need no browser: code parses, every file is in the offline list, versions line up, known Android pitfalls."""
import re, shutil, subprocess
from lib import ROOT


def run(R, ci=False):
    R.sec('Code and release checks')
    idx = (ROOT / 'index.html').read_text()
    sw = (ROOT / 'sw.js').read_text()
    scripts = re.findall(r'<script src="(js/[^"]+)"', idx)
    # 13.2: the app scripts load as one file (js/app.bundle.js); their list stays in index.html inside <!--app-scripts -->
    blk = re.search(r'<!--app-scripts\n(.*?)\n-->', idx, re.S)
    inbundle = re.findall(r'<script src="(js/[^"]+)"', blk.group(1)) if blk else []
    p = subprocess.run(['python3', str(ROOT / 'tools/bundle.py'), '--check'], capture_output=True, text=True)
    R.check('the one-file app (js/app.bundle.js) is up to date with its scripts', p.returncode == 0, (p.stdout + p.stderr).strip()[-200:])
    R.check('no top-level const or let left in the one-file app', not re.search(r'^(?:const|let)\s', (ROOT / 'js/app.bundle.js').read_text(), re.M))
    css = re.findall(r'<link rel="stylesheet" href="([^"]+)"', idx)
    R.check('every script in index.html exists', all((ROOT / s).exists() for s in scripts), [s for s in scripts if not (ROOT / s).exists()])
    missing = [s for s in [x for x in scripts if x not in inbundle] + ['js/app.bundle.js', 'js/load2.js'] + css if f"'./{s}'" not in sw and f'"./{s}"' not in sw]
    R.check('every script and stylesheet is cached for offline use (sw.js)', not missing, missing)
    # 14.13: one missing file in sw.js FILES makes the whole offline install fail (js/wonder2.js was removed in 14.9 but stayed listed)
    swf = re.findall(r"'\./([^']+)'", re.search(r'const FILES = \[(.*?)\];', sw, re.S).group(1))
    R.check('every file sw.js caches for offline use exists', all((ROOT / f).exists() for f in swf), [f for f in swf if not (ROOT / f).exists()])
    if shutil.which('node'):
        bad = []
        for s in scripts + ['sw.js', 'native/apply-native.js']:
            p = subprocess.run(['node', '--check', str(ROOT / s)], capture_output=True, text=True)
            if p.returncode:
                bad.append(s + ': ' + p.stderr.strip().splitlines()[-1][:120])
        R.check('all JavaScript parses', not bad, bad)
    # feature upkeep: every feature file is listed in tools/qa/features.json with Help, badges, Privacy, art and Spanish
    if shutil.which('node'):
        import json as _json
        p = subprocess.run(['node', str(ROOT / 'tools/qa/upkeep.js')], capture_output=True, text=True)
        try:
            for title, ok, info in _json.loads(p.stdout):
                R.check(title, ok, info)
        except Exception:
            R.check('feature upkeep check runs', False, (p.stderr or p.stdout)[-300:])
    app = (ROOT / 'js/app.js').read_text()
    ver = re.search(r"const APP_VER='([^']+)'", app).group(1)
    top = re.search(r"\['([0-9.]+)'", (ROOT / 'js/changelog.js').read_text()).group(1)
    R.check(f'app version ({ver}) matches the newest What’s new entry ({top})', ver == top, f'{ver} vs {top}')
    # web files changed but the offline cache name didn't: phones would keep the old version
    try:
        rng = ['HEAD~1', 'HEAD'] if ci else ['HEAD']
        ch = subprocess.run(['git', 'diff', '--name-only', *rng], cwd=ROOT, capture_output=True, text=True).stdout.split()
        web = [f for f in ch if re.match(r'^(js/|css/|index\.html|img/|snd/|data/)', f)]
        if web:
            d = subprocess.run(['git', 'diff', *rng, '--', 'sw.js'], cwd=ROOT, capture_output=True, text=True).stdout
            R.check('offline cache name was bumped for changed web files', "const CACHE=" in d or 'CACHE' in d, f'{len(web)} web files changed, sw.js CACHE not bumped')
    except Exception:
        pass
    # Android: whole numbers from the page arrive as Integer, which call.getLong ignores (the lock-timing bug)
    jv = ''.join(p.read_text() for p in (ROOT / 'native/android-src').glob('*.java'))
    R.check('Android code reads numbers with num(), not call.getLong', 'call.getLong(' not in jv, 'use num(call, "key", default) instead')
    R.check('Android code never shows the fingerprint prompt off the main thread', 'BiometricPrompt' not in jv or 'runOnUiThread' in jv)
    R.check('no stray console.log left in the app', not re.search(r'console\.log\(', ''.join((ROOT / s).read_text() for s in scripts)))
