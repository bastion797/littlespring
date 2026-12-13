#!/usr/bin/env python3
"""Merge food translations into i18n/<lang>-food.json.
Usage: python3 tools/i18n/food/food_build.py es"""
import json, glob, os, sys
D = os.path.dirname(os.path.abspath(__file__)); R = D + '/../../..'
lang = sys.argv[1] if len(sys.argv) > 1 else 'es'
K = json.load(open(D + '/keys.json'))
def load(pat, keys):
    out = {}
    for f in sorted(glob.glob(f'{D}/{lang}/{pat}-*.tsv')):
        for ln, l in enumerate(open(f, encoding='utf-8'), 1):
            l = l.rstrip('\n')
            if not l.strip(): continue
            i, _, t = l.partition('\t')
            if not i.isdigit() or not t.strip(): sys.exit(f'{f}:{ln} bad line: {l!r}')
            out[keys[int(i)]] = t.strip()
    return out
full = load('full', K['full']); seg = load('seg', K['seg']); steps = load('steps', K.get('steps', []))
# text-keyed additions (English<TAB>translation), safe to append to without regenerating keys.json: new recipes go here
def load_text(name):
    out = {}; f = f'{D}/{lang}/text-{name}.tsv'
    if os.path.exists(f):
        for ln, l in enumerate(open(f, encoding='utf-8'), 1):
            l = l.rstrip('\n')
            if not l.strip(): continue
            a, _, b = l.partition('\t')
            if not a.strip() or not b.strip(): sys.exit(f'{f}:{ln} bad line: {l!r}')
            out[a.strip()] = b.strip()
    return out
full.update(load_text('full')); steps.update(load_text('steps')); seg.update(load_text('seg'))
# UI dictionary already has some (takeout, a few foods); include them so the food file is complete on its own
ui = json.load(open(f'{D}/../{lang}/done.json'))
for n in K['full']:
    if n not in full and n in ui: full[n] = ui[n]
mf = [n for n in K['full'] if n not in full]; ms = [s for s in K['seg'] if s not in seg]
json.dump({'full': full, 'seg': seg, 'steps': steps}, open(f'{R}/i18n/{lang}-food.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(f'{lang}: full {len(full)}/{len(K["full"])} seg {len(seg)}/{len(K["seg"])} steps {len(steps)}/{len(K.get("steps",[]))}; missing full {mf[:10]} seg {ms[:10]}')
print('size', os.path.getsize(f'{R}/i18n/{lang}-food.json'))
