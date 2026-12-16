"""Step 2 of the USDA grocery list: turn the products from usda_branded_extract.py into food rows
in the app's format: [name, portion, kcal, protein, section, grams, [], [net carbs, sugar, fat, fiber, sodium mg, caffeine mg], barcode]
(per serving). Cleans shouty names, drops package sizes and repeats, skips products with impossible numbers.
  python3 tools/food/usda_branded_rows.py <products.jsonl> <rows.json>"""
import json, re, sys
SMALL = {'and', 'or', 'with', 'of', 'in', 'on', 'for', 'the', 'a', 'an', 'to', 'by', 'from', 'w/', 'n', "'n'"}
KEEP_UP = {'BBQ', 'USA', 'II', 'III', 'XL', 'PB', 'PB&J', 'BLT', 'IPA', 'CBD', 'TV', 'GF', 'DHA', 'MCT', 'NY', 'KC'}
def tcase(s):
    if not s:
        return s
    letters = [c for c in s if c.isalpha()]
    if letters and sum(c.isupper() for c in letters) / len(letters) < 0.6:
        return s  # already mixed case: trust it
    out = []
    for i, w in enumerate(s.lower().split(' ')):
        W = w.upper()
        if W.strip(',.()') in KEEP_UP:
            out.append(W)
        elif i and w in SMALL:
            out.append(w)
        else:
            # capitalise each part of hyphenated / slashed words; keep "'s" lower
            out.append(re.sub(r"(^|[-/(&\"])([a-z])", lambda m: m.group(1) + m.group(2).upper(), w))
    return ' '.join(out)

SIZE = re.compile(r"[\s,\-–]*\(?\s*\d+(?:\.\d+)?\s*(?:-\s*\d+(?:\.\d+)?\s*)?(?:fl\.?\s*oz|oz|ounces?|g|grams?|kg|ml|l|lbs?|ct|count|pk|pack|gal|gallons?|qt|quarts?|pt|pints?|liters?|litres?|pieces?|servings?|bags?|cans?|bottles?|boxes?|jars?)\.?\b.*$", re.I)
PKG = re.compile(r",\s*(?:re-?sealable\s+)?(?:bag|bottle|can|carton|box|jar|tub|pouch|pack|package|container|canister|tray)s?\s*$", re.I)
OWNER_JUNK = re.compile(r",?\s*\b(inc|llc|l\.l\.c|ltd|limited|corp|corporation|company|co|incorporated|usa|us|holdings|group|foods? company)\b\.?", re.I)

def clean_desc(d, brand):
    d = re.sub(r'\s+', ' ', d).strip()
    # "FAIRWAY, SIMPLY ..." / "Pepperidge Farm Goldfish ..." : brand repeated at the start
    b = brand.lower()
    if b and d.lower().startswith(b) and len(d) > len(b) + 2:
        d = d[len(b):].lstrip(' ,-:')
    d = PKG.sub('', d)
    d = SIZE.sub('', d)
    d = PKG.sub('', d).strip(' ,-')
    # drop trailing comma pieces that only repeat words already in the name ("GRAVY, CHICKEN" when it says chicken)
    parts = [p.strip() for p in d.split(',') if p.strip()]
    while len(parts) > 1:
        head = ' '.join(parts[:-1]).lower()
        words = re.findall(r"[a-z0-9']+", parts[-1].lower())
        if words and all(w in head for w in words):
            parts.pop()
        else:
            break
    seen = []
    for p in parts:
        if p.lower() not in [s.lower() for s in seen]:
            seen.append(p)
    return ', '.join(seen)

UNIT = {'ONZ': 'oz', 'OZ': 'oz', 'OZA': 'fl oz', 'GRM': 'g', 'G': 'g', 'MLT': 'ml', 'ML': 'ml', 'CUP': 'cup', 'TBSP': 'tbsp', 'TSP': 'tsp'}
def portion(hh, g, su):
    h = re.sub(r'\s+', ' ', hh or '').strip()
    m = re.match(r'^(\d+(?:\.\d+)?|\d+/\d+|\d+ \d+/\d+)\s*([A-Za-z][A-Za-z .]*?)\s*(?:\(.*\))?$', h)
    if m:
        n, u = m.group(1), m.group(2).strip().rstrip('.')
        u = UNIT.get(u.upper(), u.lower())
        if re.fullmatch(r'\d+\.\d+', n):
            n = str(round(float(n), 2)).rstrip('0').rstrip('.')
        if len(u) <= 24 and not re.search(r'\d', u):
            return f'{n} {u}'
    unit = 'ml' if su in ('MLT', 'ml', 'ML') else 'g'
    return f'{g:g} {unit}' if g else '100 g'

SECTION = [(r'\bbars?\b|oil|candy|chocolate|snack|chip|nut|seed|cookie|spread|sauce|dressing|condiment|soup', 'Pantry'), (r'beverage|drink|soda|water|juice|tea|coffee|wine|beer|alcohol|smoothie|shake', 'Drinks'),
           (r'milk|yogurt|cheese|cream|butter|egg|dairy', 'Dairy & eggs'), (r'frozen|ice cream', 'Frozen'),
           (r'meat|poultry|chicken|turkey|beef|pork|sausage|hotdog|bacon|fish|seafood|shellfish|jerky', 'Meat & fish'),
           (r'fruit|vegetable|produce|salad|herbs? fresh', 'Produce'),
           (r'bread|bagel|roll|bun|tortilla|cereal|grain|rice|pasta|flour|cracker|muffin|pastr|cake|croissant', 'Grains & bread'),
           ]
def section(cat):
    c = cat.lower()
    for pat, s in SECTION:
        if re.search(pat, c):
            return s
    return 'Pantry'

def r1(x):
    return None if x is None else round(x * 10) / 10

def main(src, out):
    rows, names = [], {}
    skipped = 0
    for line in open(src, encoding='utf-8'):
        d = json.loads(line)
        k100 = d.get('k', d.get('k2', d.get('k3')))
        p, c, f = d.get('p'), d.get('c'), d.get('f')
        if k100 is None and None not in (p, c, f):
            k100 = 4 * p + 4 * c + 9 * f
        if k100 is None or p is None or not (0 <= k100 <= 902) or not (0 <= p <= 100) or (c is not None and c > 100) or (f is not None and f > 100):
            skipped += 1; continue
        if None not in (p, c, f):
            at = 4 * p + 4 * c + 9 * f
            if abs(at - k100) > max(60, 0.35 * max(at, k100)):
                skipped += 1; continue  # the label numbers don't add up
        brand = tcase(OWNER_JUNK.sub('', d.get('bn') or d.get('bo') or '').strip(' ,'))
        desc = tcase(clean_desc(d.get('d') or '', d.get('bn') or d.get('bo') or ''))
        desc = re.sub(r'(\w)- (\w)', r'\1-\2', clean_desc(desc, brand))
        if not desc or len(desc) < 2:
            skipped += 1; continue
        if len(desc) > 80:
            desc = desc[:80].rsplit(' ', 1)[0].rstrip(' ,&-')
        brand = brand[:40]
        name = desc + (f' ({brand})' if brand and brand.lower() not in desc.lower() else '')
        try:
            g = float(d.get('ss') or 0)
        except ValueError:
            g = 0
        if not (0 < g < 2000):
            g = 100.0; por = '100 g'
        else:
            por = portion(d.get('hh'), round(g, 1), d.get('su'))
        m = g / 100
        nv = lambda key: None if d.get(key) is None else d[key] * m
        cb, fb = nv('c'), nv('fb')
        nut = [None if cb is None else max(0, cb - (fb or 0)), nv('s'), nv('f'), fb, None if d.get('na') is None else round(d['na'] * m), None if d.get('caf') is None else d['caf'] * m]
        row = [name, por, round(k100 * m), round(p * m * 10) / 10, section(d.get('cat') or ''), round(g, 1), [], [None if v is None else r1(v) for v in nut], d['g']]
        key = name.lower()
        if key in names:  # same name: keep the newest record
            j = names[key]
            if d['id'] > rows[j][-1]:
                rows[j] = row + [d['id']]
            continue
        names[key] = len(rows)
        rows.append(row + [d['id']])
    rows = [r[:-1] for r in rows]
    print(f'{len(rows)} foods, {skipped} skipped', file=sys.stderr)
    json.dump(rows, open(out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
