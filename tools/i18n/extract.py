#!/usr/bin/env python3
"""Collect every piece of English text the app can show, as translation keys -> tools/i18n/keys.json

Keys use {x} for anything filled in at run time (a name, a number from code) and {n} for numbers.
Sources: text between HTML tags and in placeholder/aria-label/title/alt inside the code's templates,
plus quoted sentences (toasts, tips, questions). Then run tools/i18n/check.py to see what's missing per language.
"""
import json, re
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
SKIP = {'js/changelog.js'}  # old release notes stay in English; the newest ones are translated by hand

def norm(s):
    s = re.sub(r'\s+', ' ', s).strip()
    s = re.sub(r'\$\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}', '{x}', s)
    s = re.sub(r'(?<![{\w])\d[\d,.]*', '{n}', s)
    return s

def good(s):
    t = re.sub(r'\{[xn]\}', '', s)
    if re.search(r'&&|\|\||\?\.|[a-z]\.[a-z]{2,}\b(?<!e\.g)|^\w+\(|\$\{', s): return False
    return len(re.findall(r'[A-Za-z]{2,}', t)) >= 1 and not re.search(r'[;=]|=>|\(\)|^[a-z]+[A-Z]\w*$|^[\w-]+$(?<=[a-z0-9-]{2})|\.(js|css|webp|png|mp3|json)\b|^#|--|\bvar\(|px\b', s)

keys = set()
def extract(src):
    # text between tags inside templates/strings
    for m in re.finditer(r'>([^<>`]{2,400}?)<', src):
        s = norm(m.group(1))
        if good(s) and not s.startswith('{x}') or (good(s) and len(s) > 4): keys.add(s)
    # whole sentences with bold words inside: the app translates them in one piece
    for m in re.finditer(r'>((?:[^<>`]|</?b>){0,400}?<b>(?:[^<>`]|</?b>){1,400}?)<(?!/?b>)', src):
        s = norm(m.group(1))
        if good(s) and re.search(r'[A-Za-z]{3}', re.sub(r'<[^>]+>|\{[xn]\}', '', s)): keys.add(s)
    for m in re.finditer(r'(?:placeholder|aria-label|title|alt)="([^"]{2,200})"', src):
        s = norm(m.group(1))
        if good(s): keys.add(s)
    # quoted sentences: start with a capital (or common lowercase word), have a space
    for m in re.finditer(r"'((?:[^'\\\n]|\\.){3,300})'|`([^`]{3,300})`|\"([^\"\\\n]{3,300})\"", src):
        s = m.group(1) or m.group(2) or m.group(3) or ''
        if ('<' in s or '>' in s) and (re.sub(r'</?(b|i|em|strong)>', '', s).count('<') or re.sub(r'</?(b|i|em|strong)>', '', s).count('>') or not re.search(r'</?b>', s)): continue
        s = norm(s.replace("\\'", "'"))
        if ' ' in s and good(s) and re.match(r'[A-Z“"(+✓0-9{]|[a-z]+ ', s): keys.add(s)
# plural endings like workout${n>1?'s':''}: collect both the singular and the plural sentence
PL = re.compile(r"\$\{[^{}`]*?\?\s*'(s|es|ies|)'\s*:\s*'(s|es|y|)'\s*\}")
for f in sorted((ROOT / 'js').glob('*.js')):
    rel = f'js/{f.name}'
    if rel in SKIP: continue
    raw = f.read_text()
    for src in {raw, PL.sub(lambda m: m.group(1), raw), PL.sub(lambda m: m.group(2), raw)}:
        extract(src)
keys = sorted(k for k in keys if 1 < len(k) < 400)
(ROOT / 'tools/i18n/keys.json').write_text(json.dumps(keys, ensure_ascii=False, indent=0))
print(len(keys), 'keys,', sum(map(len, keys)), 'characters')
