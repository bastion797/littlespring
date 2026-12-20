#!/usr/bin/env python3
"""Write the ChatGPT prompts for the lesson pictures (one per lesson, 6 per sheet).

  python3 tools/art/lesson_prompts.py [copy-to-folder]

Writes brand/littlespring-art-pack-21.md and tools/art/lesson-sheets.json (which lesson is in which cell).
Cut the finished sheets with tools/art/build_lesson_art.py."""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, 'tools/lessons'))
from build import COURSES

# One small scene per lesson. Sprig = little plant in a terracotta pot (never legs or feet). Dewey = green bookworm with round glasses.
SCENE = {
 'n1': 'an old-fashioned balance scale, one pan holding a red apple and a little bread roll, the other a tiny running shoe, perfectly level, with a small glowing energy spark above it',
 'n2': 'a plate with a boiled egg cut in half, a scoop of lentils, a piece of grilled fish and a cube of tofu, with Sprig beside it flexing a leaf like a tiny arm',
 'n3': 'a big generous bowl of colorful salad and a steaming bowl of vegetable soup next to a tiny handful of crackers, showing more food for fewer calories',
 'n4': 'a slice of whole-grain bread, a small bottle of olive oil, half an avocado, and a sugar cube on a teaspoon, arranged neatly',
 'n5': 'Dewey peering through a magnifying glass at a blank food label on the side of a cereal box (lines only, no readable words or numbers)',
 'n6': 'a tall glass of water with a lemon slice, a slice of watermelon and a cup of tea, with Sprig being watered from a small watering can and smiling',
 'n7': 'a small calm turtle next to a bowl of food with a spoon resting on a napkin, showing eating slowly',
 'n8': 'a round table seen from above with three plates of food being shared, a small dessert with two forks, and a folded to-go box',
 'n9': 'a glass of red wine, a small glass of beer and a short glass, with a tall glass of sparkling water with a lime wedge next to them',
 'm1': 'a small calendar page with a few days ticked, a pair of dumbbells and a walking shoe',
 'm2': 'Sprig in his pot lifting a tiny dumbbell with one leaf, a strong new leaf sprouting on top',
 'm3': 'two friendly dumbbells of different sizes and a sturdy wooden chair for chair squats, with a small pot of growing flowers',
 'm4': 'a heart shape with a gentle pulse line through it, next to a bicycle wheel and a running shoe',
 'm5': 'Sprig in his pot stretching both leaves up high like a morning stretch, a yoga mat rolled out beside him',
 'm6': 'Sprig resting in his pot on a cozy cushion with a little ice pack on one leaf and a cup of tea, looking relaxed',
 'm7': 'a winding garden path with little footprints, a walking shoe and a small plate with an empty fork, showing a walk after a meal',
 'm8': 'a small mirror and a dumbbell with a soft check mark, and a set of three steps going up, showing steady safe progress',
 'm9': 'a bathroom scale with a gentle wavy line above it going up and down but trending slowly downward, with a small flat plateau stone on the path',
 'p1': 'a tiny seedling growing on a stack of little check-marked tiles, each tile a bit bigger, showing habits building',
 'p2': 'two little signposts joined by an arrow, the first with a coffee cup on it and the second with a walking shoe, showing an if-then plan',
 'p3': 'Dewey holding a pencil and writing in a small open notebook, with a few soft feeling bubbles (a cloud, a heart, a little storm) floating out of the page',
 'p4': 'a small storm cloud turning into a calm blue sky with a rainbow, and a warm mug of tea in front',
 'p5': 'Sprig in his pot surfing calmly on top of a curling ocean wave, the wave carrying a small cookie on its crest',
 'p6': 'a little path with stepping stones, one stone wobbly and a small sprout still growing next to it, showing that one slip does not undo the path',
 'p7': 'Sprig in his pot giving himself a gentle hug with both leaves, little hearts around him',
 'p8': 'a small hill with a flag at the top and a winding trail of small footprints and flowers leading up to it',
 'p9': 'Sprig and Dewey side by side, Dewey resting a hand on the rim of Sprig\'s pot in support, a little heart between them',
 's1': 'a cozy bed with a fluffy pillow and a moon-shaped clock on the nightstand showing night time',
 's2': 'a gentle rolling wave-like line across a starry night sky, like the ups and downs of sleep stages, with a small moon',
 's3': 'a sun rising over a hill on one side and a coffee cup on the other, with a small clock in between',
 's4': 'a sleepy moon wearing a nightcap next to a plate with a small cookie and a bowl of fruit',
 's5': 'a glass of wine next to a crescent moon with tangled, uneven stars above it, showing restless sleep',
 's6': 'a warm bedside lamp, an open book, a cup of chamomile tea and a phone placed face down far away on a shelf',
 's7': 'Sprig in his pot meditating with closed eyes and leaves resting, a soft glow around him on a cushion',
 's8': 'Dewey breathing out a soft swirl of air in the shape of a gentle spiral, eyes closed, looking calm',
 's9': 'a small cushion beside a calendar with a little leaf drawn on each day, showing a daily meditation habit',
 'k1': 'a chef\'s knife on a wooden cutting board with a halved onion and neatly sliced carrots, a damp folded towel under the board',
 'k2': 'a sink with soap bubbles, a bar of soap, two separate cutting boards (one red, one green) and a fridge door with a snowflake',
 'k3': 'a food thermometer with a round dial poking into a roast chicken leg on a plate',
 'k4': 'a sheet pan of golden roasted vegetables (broccoli, carrot coins, potato chunks) spread out in one layer, fresh out of a warm oven',
 'k5': 'a bamboo steamer with bright green broccoli inside, a little puff of steam, and a ripe red tomato beside it',
 'k6': 'a pot of fluffy rice with a wooden spoon, a jar of dry beans and a small bowl of lentils',
 'k7': 'a lemon cut in half, a bunch of fresh basil, a garlic bulb and a small jar of spices, with a salt shaker set off to the side',
 'k8': 'a stack of glass meal-prep containers with lids, filled with food, and a small label with a pencil on top',
 'k9': 'Sprig wearing a tiny chef hat in his pot next to measuring cups, measuring spoons and small bowls of chopped ingredients set out in a row, and a recipe card with lines (no readable words)',
 'g1': 'a notepad shopping list with a pencil next to a small paper grocery bag with a carrot and a loaf of bread peeking out',
 'g2': 'two jars of different sizes on a store shelf, each with a blank price tag, and Dewey pointing at the smaller tag with a magnifying glass',
 'g3': 'an open freezer drawer with bags of frozen peas and berries next to a few cans of beans and tomatoes (no labels or words)',
 'g4': 'a bowl of lentils, a jar of dry beans, a carton of eggs and a jar of peanut butter grouped together',
 'g5': 'a milk carton and a box of crackers with blank date stickers, and a small calendar page beside them',
 'g6': 'a tidy fridge shelf with older food moved to the front and a banana and a loaf of bread going into a freezer bag',
 'g7': 'a small farmers-market crate of strawberries, corn, apples and a pumpkin, one for each season, with a little sale flag (no words)',
 'g8': 'a big sack of rice and a jar of oats next to a plain store-brand box and a fancy box, both without words, looking the same inside',
 'g9': 'an open pantry cupboard with neat jars of rice, pasta, oats, canned tomatoes, beans and a few spice jars',
 'a1': 'a friendly phone with a small red cross and a little heart above it, and a simple ambulance in the background',
 'a2': 'a small adhesive bandage being placed on a fingertip, with a bar of soap and running water from a tap',
 'a3': 'a hand under a gently running kitchen tap with cool blue water, a hot pan set safely aside on the stove',
 'a4': 'Dewey helping Sprig by gently patting his back, Sprig leaning forward in his pot, both looking calm and okay',
 'a5': 'a big red heart with two hands pressing on its center, and a small AED box with a heart and lightning bolt symbol',
 'a6': 'an ankle on a cushion, raised up, with a wrapped cold pack and an elastic bandage roll beside it',
 'a7': 'Sprig sitting up and leaning slightly forward in his pot, gently pinching his little nose with a leaf, a tissue box beside him',
 'a8': 'a glass of water, a sun hat, and a shady tree with a bench, with a bright sun in the sky',
 'a9': 'an open first aid kit box with bandages, gauze, tape, scissors, tweezers, gloves and a cold pack neatly inside',
 'h1': 'a clipboard with simple check boxes (no words), a stethoscope and a small heart, with Dewey wearing a tiny doctor\'s head mirror',
 'h2': 'a blood pressure cuff with a round gauge dial and a gentle heart beside it',
 'h3': 'Sprig sitting calmly in his pot at a small table with a blood pressure cuff on one leaf, a cup of tea set aside',
 'h4': 'a small bottle of olive oil, half an avocado, a bowl of oats and a handful of walnuts next to a simple heart',
 'h5': 'a blood sugar meter with a blank screen, a red blood drop and a calendar showing three months',
 'h6': 'a wrist with two fingers on the pulse, a little beating heart and a simple watch face',
 'h7': 'a soft measuring tape loosely curled around a small potted plant (Sprig\'s pot without Sprig) next to a bathroom scale',
 'h8': 'a gentle wavy line chart going up and down along a path, with a few small dots smoothed by one calm trend line',
 'h9': 'Dewey holding a small notebook with a few lines (no words) and a pen, talking with a kind doctor shown only as a white coat sleeve and a stethoscope',
}
STYLE = ('Cozy storybook sticker illustrations in the Littlespring style, matching the attached references: thick warm dark-brown '
         '(cocoa #2A1E17) outlines, soft painted shading, gentle highlights, warm palette of persimmon #D2461C, coral #FF8A4C, '
         'marigold #F5A524, cream #FFF2E6, sage green #2E7D52 and soft mint #A8D5BA. Simple, friendly, rounded shapes that read '
         'clearly at small sizes. If Sprig appears: a small cute plant with a round face and two leaf-arms in a terracotta pot, '
         'with NO legs or feet. If Dewey appears: a cute green bookworm with round glasses.')
GRID = ('One image, 1536 × 1024 pixels, made of 6 separate illustrations in a 3 by 2 grid (three on top, three below). '
        'Each illustration sits in the middle of its own equal cell, fills about 75% of the cell, and never touches the '
        'cell edges or another illustration. Flat pure magenta #FF00FF background everywhere, with no shadow, no ground, '
        'no frame and no lines between cells. No text, no letters, no numbers anywhere.')


def main(copy_to=None):
    lessons = [(c[2], l) for c in COURSES for l in c[4]]
    sheets = [lessons[i:i + 6] for i in range(0, len(lessons), 6)]
    plan, md = {}, []
    md += ['# Littlespring art pack 21: lesson pictures', '',
           f'Every one of Dewey’s {len(lessons)} lessons gets its own little picture, shown at the top of the lesson and on the Home lesson card. '
           f'**{len(sheets)} sheets of 6 pictures.** The app shows each picture as soon as its sheet is in place, so you can do a few at a time, in any order.', '',
           '## How to do it',
           '1. Open a new ChatGPT chat.',
           '2. Attach the three style pictures from the **references** folder (they show the Littlespring look) to your first message, together with Sheet 1’s prompt. Keep using the same chat for the other sheets so the look stays the same.',
           '3. If a picture looks wrong (for example Sprig has legs, or there are words in it), ask ChatGPT to redo just that one, in the same spot.',
           '4. Save each picture with its sheet name, like **lessons-01.png**.',
           '5. When you have a few, send them in the Littlespring project. They get cut out and put in the app.', '',
           '**The look is already described inside every prompt**, so you only copy one box per sheet. The pink background is on purpose: it gets cut away.', '']
    for n, sh in enumerate(sheets, 1):
        key = f'lessons-{n:02d}'
        plan[key] = [l[0] for _, l in sh]
        items = '; '.join(f'{i}) {SCENE[l[0]]}' for i, (_, l) in enumerate(sh, 1))
        courses = ', '.join(dict.fromkeys(c for c, _ in sh))
        md += [f'### Sheet {n} · save as {key}.png', '', f'{courses}: ' + ', '.join(f'“{l[2]}”' for _, l in sh), '', '```',
               f'{GRID} {STYLE} Pictures in order, top row left to right, then the bottom row: {items}.'
               + (' Leave the remaining cells as empty magenta.' if len(sh) < 6 else ''), '```', '']
    missing = [l[0] for _, l in lessons if l[0] not in SCENE]
    if missing: sys.exit('no scene for ' + ', '.join(missing))
    open(os.path.join(ROOT, 'brand/littlespring-art-pack-21.md'), 'w').write('\n'.join(md))
    json.dump(plan, open(os.path.join(ROOT, 'tools/art/lesson-sheets.json'), 'w'), indent=1)
    if copy_to:
        os.makedirs(copy_to, exist_ok=True)
        open(os.path.join(copy_to, 'lesson-picture-prompts.md'), 'w').write('\n'.join(md))
    print(len(sheets), 'sheets,', len(lessons), 'lessons')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else None)
