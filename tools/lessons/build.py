#!/usr/bin/env python3
"""Build data/courses.js from the course files here (nut.py, move.py, mind.py, sleep.py, cook.py, shop.py, aid.py, num.py).
  python3 tools/lessons/build.py
Lesson: [id, icon, title, cards, sources]. Card: ['d', text] Dewey says · ['p', heading, text] · ['q', question, choices, correct, why] · ['t', try this].
Every lesson needs 2+ questions, a try-this and at least one source. Also writes tools/lessons/REVIEW.md for checking."""
import json, sys, os
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
from nut import NUT; from move import MOVE; from mind import MIND; from sleep import SLEEP; from cook import COOK; from shop import SHOP; from aid import AID; from num import NUM
COURSES = [['nut', '🍎', 'Nutrition', 'What’s in food, how much you need, and eating in real life.', NUT],
           ['move', '💪', 'Exercise science', 'How muscles and hearts get fitter, and how to train safely.', MOVE],
           ['mind', '🧠', 'Mind and psychology', 'Habits, feelings, stress and motivation.', MIND],
           ['sleep', '🌙', 'Sleep and meditation', 'How sleep works, and calming your body and mind.', SLEEP],
           ['cook', '🍳', 'Cooking basics', 'Kitchen skills, food safety and cooking techniques.', COOK],
           ['shop', '🛒', 'Grocery shopping on a budget', 'Planning, prices and a pantry that makes cooking easy.', SHOP],
           ['aid', '🩹', 'First aid basics', 'What to do for everyday injuries, and when to call for help.', AID],
           ['num', '🩺', 'Your health numbers', 'Blood pressure, cholesterol, blood sugar and more, in plain words.', NUM]]
bad = []
for c in COURSES:
    for l in c[4]:
        q = [x for x in l[3] if x[0] == 'q']; t = [x for x in l[3] if x[0] == 't']
        if len(q) < 2 or not t or not l[4]: bad.append(l[0])
        for x in q:
            if not (0 <= x[3] < len(x[2])): bad.append(l[0] + ' answer')
if bad: sys.exit('incomplete lessons: ' + ', '.join(bad))
out = [[c[0], c[1], c[2], c[3], [[l[0], l[1], l[2], [list(x) for x in l[3]], [list(s) for s in l[4]]] for l in c[4]]] for c in COURSES]
root = os.path.dirname(os.path.dirname(H))
open(os.path.join(root, 'data/courses.js'), 'w').write('/* Littlespring · Dewey’s courses (made by tools/lessons/build.py from tools/lessons/*.py; edit those, not this). */\nwindow.LS_COURSES=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
  + '/* lesson pictures in img/lsn (cut by tools/art/build_lesson_art.py) */\nwindow.LS_LSNART=' + json.dumps(sorted(f[:-5] for f in os.listdir(os.path.join(root, 'img/lsn')) if f.endswith('.webp')) if os.path.isdir(os.path.join(root, 'img/lsn')) else []) + ';\n')
# a plain review list for Sebastian
R = ['# Dewey’s courses: review list', '', 'Every lesson, card by card, with its sources. Edit tools/lessons/*.py, then run `python3 tools/lessons/build.py`.', '']
for c in COURSES:
    R += [f'## {c[1]} {c[2]}', '', c[3], '']
    for i, l in enumerate(c[4], 1):
        R += [f'### {i}. {l[1]} {l[2]}', '']
        for x in l[3]:
            if x[0] == 'd': R.append(f'- **Dewey:** {x[1]}')
            elif x[0] == 'p': R.append(f'- **{x[1]}:** {x[2]}')
            elif x[0] == 'q': R.append(f'- **Question:** {x[1]} ' + ' / '.join(('**' + ch + '** ✓') if j == x[3] else ch for j, ch in enumerate(x[2])) + f' — {x[4]}')
            elif x[0] == 't': R.append(f'- **Try this:** {x[1]}')
        R += ['', 'Sources:'] + [f'- [{s[0]}]({s[1]})' for s in l[4]] + ['']
open(os.path.join(H, 'REVIEW.md'), 'w').write('\n'.join(R))
n = sum(len(c[4]) for c in COURSES); print(f'{len(COURSES)} courses, {n} lessons → data/courses.js and tools/lessons/REVIEW.md')
