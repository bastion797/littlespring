"""Step 3 of the USDA grocery list: split the rows into small files the app fetches only when you search.
  python3 tools/food/usda_branded_build.py <rows.json> <release date, e.g. 2026-10-29>
Writes data/usda/:
  meta.json      {n, per, keys, date}: row count, rows per file, the word-index file names
  r/<k>.json     rows k*per … k*per+per-1 (rows are sorted shortest name first, so a smaller number ranks higher)
  i/<prefix>.json {word: "row numbers"}: every word of every name, row numbers as base-36 gaps ("3,a,1z")
  b/<last 3 digits>.json {barcode without leading zeros: row number}
Words: lower case, accents dropped, split on anything that isn't a letter or digit (the app does the same)."""
import json, os, re, shutil, sys, unicodedata
from collections import defaultdict
PER, MAXB = 250, 120_000
STOP = {'and', 'with', 'the', 'of', 'in', 'a', 'an', 'or', 'for', 'to', 'on', 'by', 'w'}
def fold(s):
    return unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()
def words(name):
    return {w for w in re.split(r'[^a-z0-9]+', fold(name)) if w and w not in STOP and (len(w) > 1 or w.isdigit())}
def b36(n):
    d = '0123456789abcdefghijklmnopqrstuvwxyz'; s = ''
    while True:
        n, r = divmod(n, 36); s = d[r] + s
        if not n: return s

rows, date = json.load(open(sys.argv[1], encoding='utf-8')), sys.argv[2]
rows.sort(key=lambda r: (len(r[0]), r[0].lower()))
out = 'data/usda'
shutil.rmtree(out, ignore_errors=True)
for d in ('r', 'i', 'b'):
    os.makedirs(f'{out}/{d}')
post, bar = defaultdict(list), defaultdict(dict)
for i, r in enumerate(rows):
    for w in words(r[0]):
        post[w].append(i)
    g = r[8]
    bar[g[-3:].rjust(3, '0')][g] = i
def enc(ids):
    prev, o = -1, []
    for i in ids:
        o.append(b36(i - prev - 1)); prev = i
    return ','.join(o)
P = {w: enc(ids) for w, ids in post.items()}
# group words by prefix; split a group into longer prefixes while its file is too big
def size(ws):
    return sum(len(w) + len(P[w]) + 6 for w in ws)
groups, todo = {}, defaultdict(list)
for w in P:
    todo[w[:2]].append(w)
while todo:
    k, ws = todo.popitem()
    if size(ws) <= MAXB or all(len(w) <= len(k) for w in ws):
        groups[k] = ws; continue
    short = [w for w in ws if len(w) <= len(k)]
    if short:
        groups[k + '_'] = short  # words that are exactly the prefix
    for w in ws:
        if len(w) > len(k):
            todo[w[:len(k) + 1]].append(w)
for k, ws in groups.items():
    json.dump({w: P[w] for w in sorted(ws)}, open(f'{out}/i/{k}.json', 'w'), separators=(',', ':'))
for k in range(0, len(rows), PER):
    json.dump([r[:8] for r in rows[k:k + PER]], open(f'{out}/r/{k // PER}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
for k, m in bar.items():
    json.dump(m, open(f'{out}/b/{k}.json', 'w'), separators=(',', ':'))
json.dump({'n': len(rows), 'per': PER, 'date': date, 'keys': sorted(groups)}, open(f'{out}/meta.json', 'w'), separators=(',', ':'))
print(len(rows), 'rows,', len(groups), 'word files,', len(bar), 'barcode files', file=sys.stderr)
