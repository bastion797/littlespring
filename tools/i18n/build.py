#!/usr/bin/env python3
"""Turn translation batches into the app's dictionary.

  python3 tools/i18n/build.py es            # merge tools/i18n/es/*.tsv (index<TAB>text, indices into keys.json at the time) -> i18n/es.json
Batches are converted to key->text right away (tools/i18n/es/done.json), so re-running extract.py later can't scramble them.
"""
import json, sys, re
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
lang = sys.argv[1]
D = ROOT / 'tools/i18n' / lang
done = D / 'done.json'
M = json.loads(done.read_text()) if done.exists() else {}
keys = json.loads((ROOT / 'tools/i18n/keys.json').read_text())
for f in sorted(D.glob('*.tsv')):
    for line in f.read_text().splitlines():
        if '\t' not in line: continue
        i, tr = line.split('\t', 1)
        if tr.strip() in ('', '-'): continue
        M[keys[int(i)]] = tr
    f.rename(f.with_suffix('.tsv.merged'))
done.write_text(json.dumps(M, ensure_ascii=False, indent=0, sort_keys=True))
(ROOT / 'i18n' / f'{lang}.json').write_text(json.dumps(M, ensure_ascii=False, separators=(',', ':'), sort_keys=True))
bad = [k for k, v in M.items() if sorted(re.findall(r'\{[xn]\}', k)) != sorted(re.findall(r'\{[xn]\}', re.sub(r'\{\d+\}', '{x}', v))) and not re.search(r'\{\d\}', v)]
print(f'{len(M)} translations in i18n/{lang}.json · {len(keys) - len([k for k in keys if k in M])} keys left', '· placeholder mismatches:' if bad else '', bad[:5])
