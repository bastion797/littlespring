#!/usr/bin/env python3
"""Find foods that appear more than once across the food lists, and pick the one to keep.
  node tools/food/dump.js > /tmp/foods.json && python3 tools/food/dedupe.py /tmp/foods.json
Writes data/fooddupes.js: window.THRIVE_DUPES = {"removed name": "kept name", ...}.
The raw lists stay untouched; loadBigFoods() skips the removed names, and lookups by a removed name
(saved food logs, meal plans) are sent to the kept one.

Rules (never merges two different brands, and keeps both when the numbers say they're different):
 1. Same name apart from punctuation, case, curly quotes, hyphens or "McDonalds/McDonald's" spelling → one.
 2. USDA's version of a chain item vs the chain's own label (data/brands.js) → keep the label.
 3. "Feta cheese" vs "Cheese, feta": same words in another order, simple foods only (no with/and/no/or...),
    one of them from the hand-made base list → keep the base entry. Between USDA's two tables (ingredients and
    dishes), the same only when calories per gram agree within 10%.
 4. Same brand, same words in another order → one, only when calories are within 10% (else likely a different size).
Which one is kept, in order: base list > chain label > USDA ingredient > USDA dish; within a list, the first.
"""
import json, re, sys, collections
RANK = {'base': 0, 'brand': 1, 'ing': 2, 'dish': 3}
GUARD = re.compile(r'\b(with|w|and|no|or|not|without|excluding|including|ns|plus|except|from|made|than)\b')

def brand_of(n):
    m = re.search(r'\(([^()]*(?:\([^()]*\))?[^()]*)\)\s*$', n)
    return m.group(1) if m else ''

def flat(n):
    n = n.lower().replace('’', "'").replace('‘', "'").replace('“', '"').replace('”', '"')
    n = re.sub(r"'s\b", 's', n).replace("'", '').replace('.', '')
    n = re.sub(r'[^a-z0-9]+', ' ', n)
    return re.sub(r'\s+', ' ', n).strip()

def bag(n):
    return tuple(sorted(flat(n).split()))

def kc(r):
    """kcal per gram when grams are known, else per listed portion"""
    g = r[5] if len(r) > 5 and isinstance(r[5], (int, float)) and r[5] > 0 else 0
    return (r[2] / g, True) if g else (r[2], False)

def close(a, b, tol=.10):
    (x, xg), (y, yg) = kc(a), kc(b)
    if xg != yg: return True        # different bases (per gram vs per portion): can't compare, trust the name
    if max(x, y) == 0: return True
    return abs(x - y) / max(x, y) <= tol

def main(path):
    o = json.load(open(path))
    vis, seen = [], set()
    for k in ['base', 'ing', 'dish', 'brand']:
        for r in o[k]:
            l = r[0].lower()
            if l in seen: continue          # exact names are already skipped when the lists merge
            seen.add(l); vis.append((k, r))
    drop, why = {}, collections.Counter()
    def merge(group, reason):
        group = sorted(group, key=lambda x: (RANK[x[0]], ugly(x[1][0])))
        keep = group[0][1][0]
        for k, r in group[1:]:
            if r[0] != keep and r[0] not in drop and keep not in drop:
                drop[r[0]] = keep; why[reason] += 1
    # 1 + 2: same text apart from punctuation (brand label vs USDA's chain item falls in here too)
    g = collections.defaultdict(list)
    for k, r in vis: g[flat(r[0])].append((k, r))
    for v in g.values():
        if len(v) < 2: continue
        brands = {flat(brand_of(r[0])) for k, r in v if k == 'brand'}
        if len(brands) > 1: continue                      # different brands: keep all
        if any(k == 'brand' for k, _ in v) and any(k != 'brand' for k, _ in v):
            merge(v, 'chain label kept over USDA estimate')
        elif all(k == 'brand' for k, _ in v) and not all(close(v[0][1], x[1]) for x in v[1:]):
            continue                                       # same brand, same name, numbers far apart: keep both
        else:
            merge(v, 'same name, different punctuation')
    # 3 + 4: same words in another order
    g = collections.defaultdict(list)
    for k, r in vis:
        if r[0] in drop: continue
        g[bag(r[0])].append((k, r))
    for v in g.values():
        if len(v) < 2: continue
        names = [r[0] for _, r in v]
        if any(GUARD.search(flat(n)) for n in names): continue
        if any(Counter_dup(flat(n).split()) for n in names): continue   # "spicy ... spicy" style repeats change the meaning
        kinds = {k for k, _ in v}
        if kinds == {'brand'}:
            if len({flat(brand_of(r[0])) for _, r in v}) == 1 and all(close(v[0][1], x[1]) for x in v[1:]):
                merge(v, 'same brand, words reordered')
        elif 'base' in kinds and 'brand' not in kinds:
            merge(v, 'base food kept over USDA wording')
        elif 'brand' not in kinds and all(close(v[0][1], x[1]) for x in v[1:]):
            merge(v, 'two USDA tables, same food')
    out = 'data/fooddupes.js'
    open(out, 'w').write('/* Littlespring · duplicate foods (made by tools/food/dedupe.py; do not edit by hand).\n'
                         '   Removed name → the entry kept in its place. The raw lists are untouched. */\n'
                         'window.THRIVE_DUPES=' + json.dumps(dict(sorted(drop.items())), ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(f'{len(drop)} duplicates →', dict(why))
    return drop

def ugly(n):
    """how messy a name looks, so the tidier of two same-list names is kept"""
    return (len(re.findall(r"[’‘][A-Z]|\s{2,}|\bNs\b", n)) * 2 + n.count('‘') * 3 + n.count(' N ') + sum(w.isupper() and len(w) > 3 for w in n.split()))

def Counter_dup(words):
    c = collections.Counter(words); return any(n > 1 for w, n in c.items() if len(w) > 2)

if __name__ == '__main__':
    d = main(sys.argv[1])
