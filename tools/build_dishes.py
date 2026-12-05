#!/usr/bin/env python3
"""Build data/dishes.js from the USDA FNDDS survey foods (FoodData Central JSON, public domain).
  python3 tools/build_dishes.py /path/to/surveyDownload.json
Same row format as data/ingredients.js: [name, portion, kcal, protein, section, grams, [[portion, grams]...], [carbs, sugar, fat, fiber, sodium]]
"""
import json, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
SEC = [(r'baby|formula|human milk', None), (r'water', 'Drinks'), (r'coffee|tea|soft drink|juice|drink|beer|wine|liquor|smoothie|milk shake|water', 'Drinks'),
       (r'milk|yogurt|cheese|cream|butter|egg', 'Dairy & eggs'), (r'chicken|turkey|beef|pork|lamb|fish|shellfish|seafood|meat|bacon|sausage|frankfurter|liver', 'Meat & fish'),
       (r'bread|roll|bagel|tortilla|cereal|oatmeal|grits|rice|pasta|noodle|cracker|pancake|biscuit', 'Grains & bread'),
       (r'fruit|apple|banana|berries|citrus|grape|mango|melon|peach|pear|pineapple|strawberr', 'Produce'), (r'vegetable|potato|carrot|broccoli|spinach|cabbage|onion|tomato|corn|lettuce|bean|string|olive|starchy', 'Produce'),
       (r'nut|seed', 'Pantry'), (r'sauce|condiment|dressing|oil|jam|sugar|syrup|mayonnaise|mustard|margarine|dip|gravy', 'Pantry'), (r'cookie|cake|pie|candy|ice cream|pudding|doughnut|pastr|gelatin|chip|pretzel|popcorn|snack|bar', 'Snacks')]
ITEM = re.compile(r'^1 (piece|sandwich|taco|burrito|slice|item|enchilada|tamale|pupusa|empanada|roll|patty|egg|order|bun|burger|link|fillet|breast|thigh|leg|drumstick|wing|can|bottle|tortilla|dumpling|stick|bar|packet|container|arepa|samosa|spring roll|egg roll)', re.I)
GOOD = re.compile(r'^1 (cup|piece|sandwich|taco|burrito|slice|serving|medium|large|small|item|bowl|enchilada|tamale|pupusa|empanada|roll|patty|egg|order|bun|burger|pizza|link|fillet|breast|thigh|leg|drumstick|wing|can|bottle|tortilla|dumpling|stick|bar|packet|container)', re.I)
def main(src):
    d = json.load(open(src))['SurveyFoods']
    old = set()
    try: old = {x[0].lower() for x in json.loads(re.search(r'=(\[.*\]);?\s*$', (ROOT / 'data/ingredients.js').read_text(), re.S).group(1))}
    except Exception: pass
    rows = []
    for f in d:
        cat = f['wweiaFoodCategory']['wweiaFoodCategoryDescription']; c = cat.lower()
        sec = next((s for p, s in SEC if re.search(p, c)), 'Other')
        if sec is None or re.search(r'baby|infant', f['description'], re.I): continue
        N = {n['nutrient']['number']: n.get('amount', 0) or 0 for n in f['foodNutrients']}
        P = [(p.get('portionDescription', ''), p.get('gramWeight', 0)) for p in f.get('foodPortions', []) if p.get('gramWeight')]
        P = [(re.sub(r'\s+', ' ', a).strip(), g) for a, g in P if a and not a.lower().startswith('quantity not specified')]
        pick = next((p for p in P if ITEM.match(p[0])), None) or next((p for p in P if GOOD.match(p[0])), None) or next((p for p in P if p[0].startswith('1 ') and 'fl oz' not in p[0] and p[0] != '1 oz'), None) or ('100 g', 100)
        g = pick[1] / 100
        r = lambda k, dp=1: round(N.get(k, 0) * g, dp)
        name = f['description'].strip()
        if name.lower() in old: continue
        rows.append([name, re.sub(r', any size', '', pick[0])[:40], round(N.get('208', 0) * g), r('203'), sec, round(pick[1], 1), [[re.sub(r', any size', '', a)[:40], round(b, 1)] for a, b in P if a != pick[0]][:6], [r('205'), r('269'), r('204'), r('291'), round(N.get('307', 0) * g)]])
    out = ROOT / 'data/dishes.js'
    out.write_text('/* Littlespring dishes and everyday foods from the USDA Food and Nutrient Database for Dietary Studies (FNDDS 2021-2023), public domain. Same row format as ingredients.js. */\nwindow.THRIVE_FOODS3=' + json.dumps(rows, separators=(',', ':'), ensure_ascii=False) + ';\n')
    print(len(rows), 'foods ·', out.stat().st_size // 1024, 'KB')
main(sys.argv[1])
