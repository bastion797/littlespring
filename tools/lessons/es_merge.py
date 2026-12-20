"""Pair each English course string with its Spanish copy (the *_es.py files), card by card, and add them to tools/i18n/es/done.json."""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from build import COURSES
from nut_es import NUT_ES; from move_es import MOVE_ES; from mind_es import MIND_ES; from sleep_es import SLEEP_ES; from cook_es import COOK_ES
HEAD = {'nut': ('Nutrición', 'Qué hay en la comida, cuánto necesitas y cómo comer en la vida real.'),
        'move': None, 'mind': None, 'sleep': None}
ES = {'nut': NUT_ES, 'move': MOVE_ES, 'mind': MIND_ES, 'sleep': SLEEP_ES, 'cook': COOK_ES}
NAMES = {'Nutrition': 'Nutrición', 'Exercise science': 'Ciencia del ejercicio', 'Mind and psychology': 'Mente y psicología', 'Sleep and meditation': 'Sueño y meditación', 'Cooking basics': 'Cocina básica'}
pairs = {}
def add(en, es):
    if en in pairs and pairs[en] != es: print('different Spanish for one English string:', en[:60])
    pairs[en] = es
for c in COURSES:
    cid, _, name, blurb, lessons = c
    if cid not in ES: continue  # newer courses: Spanish added straight to done.json
    es = ES[cid]; assert len(es) == len(lessons), cid
    add(name, NAMES[name])
    for l, (t, cards) in zip(lessons, es):
        add(l[2], t)
        assert len(cards) == len(l[3]), (l[0], len(cards), len(l[3]))
        for a, b in zip(l[3], cards):
            assert a[0] == b[0], (l[0], a[0], b[0])
            if a[0] in 'dt': add(a[1], b[1])
            elif a[0] == 'p': add(a[1], b[1]); add(a[2], b[2])
            elif a[0] == 'q':
                add(a[1], b[1]); assert len(a[2]) == len(b[2]), (l[0], a[1])
                for x, y in zip(a[2], b[2]): add(x, y)
                add(a[4], b[3])
print(len(pairs), 'pairs')
if __name__ == '__main__' and len(sys.argv) > 1:
    blurbs = json.loads(sys.argv[1]); pairs.update(blurbs)
    p = os.path.join(os.path.dirname(__file__), '../i18n/es/done.json'); d = json.load(open(p))
    new = {k: v for k, v in pairs.items() if k not in d}; print("kept", len(pairs) - len(new), "existing"); d.update(new); json.dump(d, open(p, 'w'), ensure_ascii=False, indent=0, sort_keys=True)
    print('done.json now', len(d))
