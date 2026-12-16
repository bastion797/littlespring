"""Step 1 of the USDA grocery list: read the USDA FoodData Central "Branded Foods" CSV download
(public domain, https://fdc.nal.usda.gov/download-datasets) and write one JSON line per current product.
  python3 tools/food/usda_branded_extract.py <unzipped folder> <out.jsonl>
Keeps the newest record for each barcode, skips discontinued products. Nutrients are per 100 g (or 100 ml)."""
import csv, json, sys
csv.field_size_limit(10**8)
src, out = sys.argv[1], sys.argv[2]
NUT = {'1008': 'k', '2047': 'k2', '2048': 'k3', '1003': 'p', '1005': 'c', '2000': 's', '1004': 'f', '1079': 'fb', '1093': 'na', '1057': 'caf'}
best = {}
for r in csv.DictReader(open(src + '/branded_food.csv', encoding='utf-8')):
    if r['discontinued_date']:
        continue
    g = r['gtin_upc'].strip().lstrip('0')
    if not g.isdigit():
        continue
    i = int(r['fdc_id'])
    if g not in best or i > best[g][0]:
        best[g] = (i, {'g': g, 'bn': r['brand_name'].strip(), 'bo': r['brand_owner'].strip(), 'sb': r['subbrand_name'].strip(),
                       'ss': r['serving_size'], 'su': r['serving_size_unit'], 'hh': r['household_serving_fulltext'].strip(),
                       'cat': r['branded_food_category'].strip()})
P = {i: d for i, d in best.values()}
print('products', len(P), file=sys.stderr)
for r in csv.DictReader(open(src + '/food.csv', encoding='utf-8')):
    i = int(r['fdc_id'])
    if i in P:
        P[i]['d'] = r['description'].strip()
n = 0
with open(src + '/food_nutrient.csv', encoding='utf-8') as fh:
    rd = csv.reader(fh); next(rd)
    for row in rd:
        k = NUT.get(row[2])
        if not k:
            continue
        i = int(row[1])
        if i in P:
            try:
                P[i][k] = float(row[3])
            except ValueError:
                pass
        n += 1
with open(out, 'w', encoding='utf-8') as o:
    for i, d in P.items():
        d['id'] = i
        o.write(json.dumps(d, ensure_ascii=False) + '\n')
