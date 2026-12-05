#!/usr/bin/env python3
"""List every food-related name that needs translating.
Writes tools/i18n/food/keys.json:
  full: whole names (common foods, recipe names, recipe ingredients, takeout)
  steps: recipe steps (each sentence group as written)
  seg:  comma pieces of the big USDA lists (ingredients.js, dishes.js); the app joins translated pieces at run time.
Translations go in tools/i18n/food/<lang>/{full,seg}-N.tsv as "index<TAB>translation"."""
import json, subprocess, os, re
R = os.path.dirname(os.path.abspath(__file__)) + '/../../..'
js = r"""
global.window=global;const fs=require('fs');
for(const f of ['foods','ingredients','dishes','recipes','recipes2'])eval(fs.readFileSync('%s/data/'+f+'.js','utf8'));
const W=fs.readFileSync('%s/js/wellbeing.js','utf8');const m=W.match(/const TAKEOUT=(\[[\s\S]*?\n\]);/);const TK=m?eval(m[1]):[];
console.log(JSON.stringify({core:THRIVE_FOODS.map(f=>f[0]),rx:THRIVE_RX,tk:TK.map(t=>t[0]),big:[...THRIVE_FOODS2,...THRIVE_FOODS3].map(f=>f[0])}));
""" % (R, R)
D = json.loads(subprocess.check_output(['node', '-e', js]))
rx = D['rx']
full, seen = [], set()
def add(s):
    s = s.strip()
    if s and s not in seen: seen.add(s); full.append(s)
for n in D['core']: add(n)
for r in rx:
    add(r[1] if isinstance(r, list) else r['name'])
ing = []
for r in rx:
    if isinstance(r, list) and len(r) > 8:
        for part in str(r[8]).split(';'):
            p = part.split('|')
            if len(p) > 1: ing.append(p[1])
for n in ing: add(n)
for n in D['tk']: add(n)
seg, ss = [], {}
for n in D['big']:
    for s in n.split(','):
        k = s.strip().lower()
        if k and k not in ss: ss[k] = 1; seg.append(k)
steps, sseen = [], set()
for r in rx:
    if isinstance(r, list) and len(r) > 9:
        for st in str(r[9]).split('|'):
            st = st.strip()
            if st and st not in sseen: sseen.add(st); steps.append(st)
json.dump({'full': full, 'seg': seg, 'steps': steps}, open(R + '/tools/i18n/food/keys.json', 'w'), ensure_ascii=False, indent=0)
print('full', len(full), 'seg', len(seg), 'steps', len(steps), 'ingredients', len(set(ing)))
