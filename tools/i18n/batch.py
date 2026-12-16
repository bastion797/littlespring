#!/usr/bin/env python3
"""Split what's left to translate into batches, check finished batches, and merge them.

  python3 tools/i18n/batch.py make  <lang> [--words 2600]   # write work batches for app text and food
  python3 tools/i18n/batch.py check <lang> [batch files…]    # placeholders, HTML tags and coverage, per batch
  python3 tools/i18n/batch.py merge <lang>                   # check, then build i18n/<lang>.json and i18n/<lang>-food.json
  python3 tools/i18n/batch.py status <lang>                  # how much is done

Work batches live in tools/i18n/work/<lang>/<kind>-NN.txt, one "index<TAB>English" per line. A translator writes
tools/i18n/work/<lang>/<kind>-NN.tsv with the same indexes: "index<TAB>translation". Kinds:
  ui     app text   (indexes into tools/i18n/keys.json)
  tfull  food names added later by text (new recipes, restaurant menus), from food/es/text-full.tsv
  tsteps recipe steps added the same way
  xui    more app text, found on screen (indexes into tools/i18n/extra-keys.json)
  full   food names (indexes into tools/i18n/food/keys.json "full")
  seg    pieces of the big USDA food names ("seg")
  steps  recipe steps ("steps")
The set of app strings to translate is the set Spanish translates (Spanish leaves brand and person names alone).
Glossary for each language: tools/i18n/GLOSSARY-<lang>.md. See tools/i18n/README.md for the whole routine.
"""
import json, re, sys, shutil, subprocess
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
I = ROOT / 'tools/i18n'
KEYS = json.loads((I / 'keys.json').read_text())
FK = json.loads((I / 'food/keys.json').read_text())
# app text Spanish picked up from the screen (tools/i18n/check.py) that the code scan doesn't list; kind "xui"
XK = json.loads((I / 'extra-keys.json').read_text()) if (I / 'extra-keys.json').exists() else []
ES = json.loads((I / 'es/done.json').read_text())
# food added later by English text (new recipes, restaurant menus): kinds "tfull" and "tsteps", from Spanish's text-*.tsv
def _txt(name):
    f = I / 'food/es' / f'text-{name}.tsv'
    return [l.split('\t', 1)[0].strip() for l in f.read_text().splitlines() if '\t' in l] if f.exists() else []
TX = {'tfull': _txt('full'), 'tsteps': _txt('steps')}
PH = re.compile(r'\{[xn]\}|\{add\}|\{d\}')
TAG = re.compile(r'</?\w+>')


def keyset(kind):
    return KEYS if kind == 'ui' else XK if kind == 'xui' else TX[kind] if kind in TX else FK[kind]


def todo(kind, lang):
    """Indexes still to translate for one kind."""
    K = keyset(kind)
    if kind in ('ui', 'xui'):
        done = json.loads((I / lang / 'done.json').read_text()) if (I / lang / 'done.json').exists() else {}
        want = [i for i, k in enumerate(K) if k in ES and ES[k] != k]
    else:
        f = ROOT / f'i18n/{lang}-food.json'
        done = json.loads(f.read_text()).get(kind.lstrip('t'), {}) if f.exists() else {}
        want = list(range(len(K)))
    W = I / 'work' / lang
    # text already in a batch (by its English, so a changed key list can't hide or repeat anything)
    have = set()
    for t in W.glob(f'{kind}-*.txt'):
        for l in t.read_text().splitlines():
            if '\t' in l: have.add(l.split('\t', 1)[1])
    return [i for i in want if K[i] not in done and K[i] not in have]


def make(lang, words=2600):
    W = I / 'work' / lang
    W.mkdir(parents=True, exist_ok=True)
    for kind in ('ui', 'xui', 'full', 'seg', 'steps', 'tfull', 'tsteps'):
        K, L = keyset(kind), todo(kind, lang)
        # number new batches after every batch already here (finished, merged or not), so none is overwritten
        used = [int(re.match(r'\d+', f.name.split('-', 1)[1]).group()) for f in W.glob(f'{kind}-*') if re.match(rf'{kind}-\d+', f.name)]
        n0 = max(used) + 1 if used else 0
        cur, w, B = [], 0, []
        cap = words * (3 if kind == 'seg' else 1)   # food pieces are one or two words each
        for i in L:
            cur.append(i); w += len(K[i].split())
            if w >= cap: B.append(cur); cur, w = [], 0
        if cur: B.append(cur)
        for n, b in enumerate(B):
            (W / f'{kind}-{n0 + n:02d}.txt').write_text('\n'.join(f'{i}\t{K[i]}' for i in b))
        print(f'{kind}: {len(L)} to translate in {len(B)} batch(es)')


def check_file(f):
    kind = f.name.split('-')[0]
    src = f.with_suffix('.txt')
    # the batch's own list says which English each number means
    K = {int(a): b for a, _, b in (l.partition('\t') for l in src.read_text().splitlines() if '\t' in l)} if src.exists() else dict(enumerate(keyset(kind)))
    want = [int(l.split('\t')[0]) for l in src.read_text().splitlines()] if src.exists() else []
    got, bad = {}, []
    for n, l in enumerate(f.read_text().splitlines(), 1):
        if not l.strip(): continue
        if '\t' not in l or not l.split('\t', 1)[0].isdigit(): bad.append((n, 'line')); continue
        i, t = l.split('\t', 1); got[int(i)] = t
    for i, t in got.items():
        e = K[i]
        if not t.strip(): bad.append((i, 'empty')); continue
        if sorted(PH.findall(e)) != sorted(PH.findall(re.sub(r'\{\d+\}', '{x}', t))) and not re.search(r'\{\d\}', t): bad.append((i, 'placeholder'))
        if sorted(TAG.findall(e)) != sorted(TAG.findall(t)): bad.append((i, 'tag'))
    miss = [i for i in want if i not in got]
    extra = [i for i in got if want and i not in want]
    ok = not bad and not miss and not extra
    print(f'{"✓" if ok else "✗"} {f.name}: {len(got)}/{len(want)}' + ('' if ok else f'  missing {miss[:8]} extra {extra[:5]} problems {bad[:8]}'))
    return ok


def check(lang, files=None):
    W = I / 'work' / lang
    fs = [Path(x) for x in files] if files else sorted(W.glob('*.tsv'))
    return all([check_file(f) for f in fs])


def merge(lang):
    W = I / 'work' / lang
    if not check(lang): sys.exit('Fix the batches above first.')
    # app text: hand the batches to build.py, which keeps a key->text done.json
    D = I / lang; D.mkdir(exist_ok=True)
    # app text: each batch goes to build.py as miss-<tag>.tsv with its own English list (from the batch's .txt),
    # so a key list that changed since the batch was made can't scramble it
    for f in sorted(list(W.glob('ui-*.tsv')) + list(W.glob('xui-*.tsv'))):
        src = {int(a): b for a, _, b in (l.partition('\t') for l in f.with_suffix('.txt').read_text().splitlines() if '\t' in l)}
        rows = [(src[int(a)], t) for a, _, t in (l.partition('\t') for l in f.read_text().splitlines() if '\t' in l)]
        tag = f.stem.replace('-', '')
        (D / f'miss-keys-{tag}.json').write_text(json.dumps([e for e, _ in rows], ensure_ascii=False))
        (D / f'miss-{tag}.tsv').write_text('\n'.join(f'{n}\t{t}' for n, (_, t) in enumerate(rows)) + '\n')
    # strings Spanish keeps as they are (names) stay as they are here too
    done = json.loads((D / 'done.json').read_text()) if (D / 'done.json').exists() else {}
    for k, v in ES.items():
        if k == v and k not in done: done[k] = k
    (D / 'done.json').write_text(json.dumps(done, ensure_ascii=False, indent=0, sort_keys=True))
    subprocess.run([sys.executable, str(I / 'build.py'), lang], check=True)
    for f in sorted(list(W.glob('ui-*.tsv')) + list(W.glob('xui-*.tsv'))): f.rename(f.with_suffix('.tsv.merged'))
    # food: English<TAB>translation lines appended to tools/i18n/food/<lang>/text-<kind>.tsv (by text, like app text)
    FD = I / 'food' / lang; FD.mkdir(exist_ok=True)
    for kind, out in (('full', 'full'), ('seg', 'seg'), ('steps', 'steps'), ('tfull', 'full'), ('tsteps', 'steps')):
        lines = []
        for f in sorted(W.glob(f'{kind}-*.tsv')):
            src = {int(a): b for a, _, b in (l.partition('\t') for l in f.with_suffix('.txt').read_text().splitlines() if '\t' in l)}
            lines += [src[int(i)] + '\t' + t for i, _, t in (l.partition('\t') for l in f.read_text().splitlines() if l.strip())]
            f.rename(f.with_suffix('.tsv.merged'))
        if lines:
            with open(FD / f'text-{out}.tsv', 'a') as o: o.write('\n'.join(lines) + '\n')
    if (I / lang / 'done.json').exists():
        subprocess.run([sys.executable, str(I / 'food/food_build.py'), lang], check=True)


def status(lang):
    for kind in ('ui', 'xui', 'full', 'seg', 'steps', 'tfull', 'tsteps'):
        L = todo(kind, lang)
        print(f'{kind}: {len(L)} left')


if __name__ == '__main__':
    a = sys.argv[1:]
    if len(a) < 2: sys.exit(__doc__)
    cmd, lang = a[0], a[1]
    if cmd == 'make': make(lang, int(a[a.index('--words') + 1]) if '--words' in a else 2600)
    elif cmd == 'check': sys.exit(0 if check(lang, a[2:] or None) else 1)
    elif cmd == 'merge': merge(lang)
    elif cmd == 'status': status(lang)
    else: sys.exit(__doc__)
