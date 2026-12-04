# Littlespring art pack 8: garden expansions

Sprig’s garden grows sideways. Next to the main garden (pack 7) sit **10 new areas**, and each opens when you start using a part of the app. You swipe left and right between them. Each area has a garden gate at its edges, so moving between them feels like walking through the garden.

Every area shows progress: things **grow, fill up or move in** as you keep going.

**Before you start:**
- Paste the **Style block from art pack 7** first, every time.
- Attach `scene-habits.webp` and `garden-default.png` (once you have it) as style references, so everything looks like the same world.

**Two kinds of art in this pack:**
- **Area paintings and stage layers.** Each area has a base painting, **2400 × 1350**. Things that grow or appear in a fixed place are made the same way as the pack 7 decorations. Attach that area’s base painting **every time** and ask ChatGPT to *add only that thing, changing nothing else*. I cut out just the new part.
- **Small pieces.** Things the app places many times (stones, plants, trophies, flags) are single objects, **512 × 512 on flat #FF00FF magenta**, with a soft contact shadow and the same warm light from the upper left.

**Every base painting has:**
- a **leafy hedge arch on the left edge and on the right edge** at the same height (the gates between areas)
- the middle-bottom of the path kept clear for Sprig
- the same daytime, late-spring look as the default garden, unless noted otherwise

**Edit prompt** (for every stage layer):

> Edit the attached <area> painting: add ONLY <thing>, in the <place> area, sized and lit to fit naturally, with a soft contact shadow. Keep everything else in the image unchanged: same size and framing. 2400×1350, no text.

---

## Works on PC and phone

These paintings are made once and used on both screens:

- **On a PC**, the whole 2400 × 1350 painting shows at once, wide across the page, sharp on large and high-resolution monitors. 2400 px is enough for a 1200 px-wide garden on a 2× screen.
- **On a phone**, the garden shows at a comfortable height and you **drag sideways to look around**, like a little panorama. Nothing gets cut off; you just pan to it.

To make both work, every painting should follow these rules:
1. Keep anything important at least **60 px from every edge**.
2. Spread interesting things across the **whole width**. The phone view starts on the middle third (around Sprig), so the middle should look good on its own.
3. Keep the horizon at about the same height (around y = 560) in every painting, so swiping between areas feels seamless on both screens.
4. Paint at the full 2400 × 1350 size. **Don’t upscale a smaller image**, because the PC shows every detail.

---

## 1. Walking trail (opens after your first walk)

**`exp-trail.png`:** A meadow with a dirt trail starting at the left gate. The trail winds in gentle S-curves toward rolling hills and a far-off lighthouse on the horizon, past the right gate. Wildflowers along the edges.

| File | What appears | Unlocks at |
|---|---|---|
| `trail-1.png` … `trail-5.png` | The trail gets longer and more worn in 5 steps. Each picture shows more of the path (stage 1 just past the gate, stage 5 reaching the hills). Make each one from the base. | 10, 50, 150, 300 and 600 miles walked |
| `trail-sign-10mi.png` | A wooden signpost carved with a tiny shoe (no text) | 10 miles |
| `trail-sign-manhattan.png` | A signpost with a little city skyline carving | 13 miles, the length of Manhattan |
| `trail-sign-marathon.png` | A signpost with a medal carving | 26.2 miles |
| `trail-bench.png` | A rest bench beside the trail | 100 miles |
| `trail-picnic.png` | A picnic blanket with a basket by the trail | 250 miles |
| `trail-lighthouse-lit.png` | The far lighthouse glowing warm | 500 miles |

## 2. Badge walk (opens with your first badge)

**`exp-badgewalk.png`:** A garden walk of **30 empty round stepping-stone spots** (soft dirt circles in the grass). They wind from the left gate to a small stone archway on the right. Low hedges, little lanterns.

**Small pieces:**

| File | Piece |
|---|---|
| `stone-1.png`, `stone-2.png`, `stone-3.png` | A round flat stepping stone, seen from the same angle as the walk, smooth top, mossy edge. Three slightly different shapes. I carve each badge’s picture into the top. |

## 3. Orchard (opens after 3 days of logging food)

**`exp-orchard.png`:** A sunny orchard with **4 empty planting circles** of soil (back-left, back-right, front-left, front-right), a wooden fruit crate and a low stone wall.

| File | Spot | Stage | Unlocks at |
|---|---|---|---|
| `orch-<spot>-1.png` | each spot | Sapling | A tree is planted each time you reach 7, 30, 60 and 120 days of food logging |
| `orch-<spot>-2.png` | each spot | Young tree | Grows over the next 2 weeks of logging |
| `orch-<spot>-3.png` | each spot | Full tree in blossom | 4 more weeks |
| `orch-<spot>-4.png` | each spot | Full tree with fruit (`bl` apples, `br` pears, `fl` peaches, `fr` cherries) | Weeks you hit your protein goal |

Use `bl`, `br`, `fl` and `fr` for `<spot>` (back-left, back-right, front-left, front-right). That makes 16 layers.

## 4. Greenhouse (opens when you add your first habit)

**`exp-greenhouse.png`:** Inside a cozy glass greenhouse, with sunbeams through the panes. Two wooden shelves hold **8 empty terracotta pots**, 4 per shelf, all evenly spaced. A watering can sits on the floor.

**Small pieces** (one plant per habit; I place them in the pots):

| Files | Plant | Stages |
|---|---|---|
| `plant-fern-1..4.png` | Fern | 1 seedling, 2 small, 3 bushy, 4 lush with a new curl |
| `plant-tulip-1..4.png` | Tulip | 1 shoot, 2 leaves, 3 bud, 4 bloom |
| `plant-cactus-1..4.png` | Little cactus | 1 nub, 2 small, 3 round, 4 with a pink flower |
| `plant-herb-1..4.png` | Basil | 1 sprout, 2 small, 3 bushy, 4 tall and full |

Each plant is shown **without a pot**, from the soil line up, at the size that fits the pots in the greenhouse painting. A habit grows one stage for each week you keep it. A missed week just pauses it, so plants never die.

## 5. Starry meadow (opens after 7 nights of sleep logged)

**`exp-meadow.png`:** The **night version** of a gentle meadow. A deep indigo sky with a soft milky way, a crescent moon, rolling hills and tall grass. Sprig’s little sleeping hammock stands between two posts. Leave the sky mostly empty. The app adds a star and fireflies for each good night of sleep.

| File | What appears | Unlocks at |
|---|---|---|
| `meadow-lantern.png` | A glowing paper lantern on a post | A 14-night streak of 7+ hours |
| `meadow-telescope.png` | A small telescope on the hill | 30 good nights |
| `meadow-campfire.png` | A tiny campfire with a log seat | 60 good nights |
| `meadow-shootingstar.png` | A shooting star streak (sky only) | 100 good nights |

## 6. Zen pond (opens after your first meditation)

**`exp-zen.png`:** A calm Japanese-style pond with raked sand around it, a small wooden deck, bamboo and a maple. There is one **flat rock on the left shore** where a stone stack will grow. Calm water with space for lotus flowers.

| File | What appears | Unlocks at |
|---|---|---|
| `zen-cairn-1..5.png` | A stone stack on the flat rock, with 2, 4, 6, 8 and 10 stones | Every 2 hours of meditation |
| `zen-lotus-1..3.png` | Lotus flowers on the pond: 1 small bud, then 3 open, then 6 open | 1, 4 and 12 weeks with mostly good moods |
| `zen-koi.png` | Two calm koi | 25 meditation sessions |
| `zen-chime.png` | A bamboo wind chime on the deck | 50 sessions |

## 7. Sprig’s training yard (opens after your first workout)

**`exp-yard.png`:** A sunny wooden-fenced yard with packed earth and grass edges. On the right is a **long empty wooden trophy shelf** under a little roof. Open space for equipment on the left and in the middle.

| File | What appears | Unlocks at |
|---|---|---|
| `yard-mat.png` | A rolled-out yoga mat | 1 workout |
| `yard-logbench.png` | A log bench | 10 workouts |
| `yard-rope.png` | A climbing rope hanging from a tree branch | 25 workouts |
| `yard-tire.png` | A big tire to flip | 50 workouts |
| `yard-pullup.png` | A wooden pull-up bar between two posts | 75 workouts |
| `yard-beam.png` | A low balance beam | 100 workouts |
| `yard-sandbag.png` | A hanging sandbag | 150 workouts |
| `yard-wall.png` | A small climbing wall with colorful holds | 200 workouts |

**Small pieces (personal-record trophies on the shelf):** `trophy-bronze.png`, `trophy-silver.png` and `trophy-gold.png`. Each is a small trophy cup shaped like a leaf, sized for the shelf. A new trophy appears for each record, and every 10 bronze trophies become a silver one.

## 8. Water well (opens after 3 days hitting your water goal)

**`exp-well.png`:** A stone wishing well with a little wooden roof and bucket. Next to it is an **empty stone basin** (a small pond with dry pebbles), reeds and a path.

| File | What appears | Unlocks at |
|---|---|---|
| `well-water-1..5.png` | The basin filling with water: 20%, 40%, 60%, 80%, then full and sparkling | Every 5 days you hit your water goal |
| `well-frog.png` | A frog on a lily pad | Full basin |
| `well-dragonflies.png` | Two dragonflies | 30 water days |
| `well-ducks.png` | A little duck pair | 60 water days |
| `well-fountain.png` | A small bubbling fountain spout | 100 water days |

## 9. Festival plaza (opens after your first seasonal event)

**`exp-plaza.png`:** A cobbled village square with **4 empty wooden booths**: spring (left), summer, autumn and winter (right). Above them, a long empty rope with space for 10 small flags. A fountain sits in the middle.

| File | What appears | Unlocks at |
|---|---|---|
| `plaza-spring.png` | The spring booth decorated: blossoms, an egg basket, pastel cloth | Finishing a spring event |
| `plaza-summer.png` | The summer booth: sunflowers, lemonade, a striped awning | Finishing a summer event |
| `plaza-autumn.png` | The autumn booth: pumpkins, leaves, apple cider | Finishing an autumn event |
| `plaza-winter.png` | The winter booth: snow, lights, cocoa mugs, a tiny tree | Finishing a winter event |

**Small pieces:** `flag-newyear.png`, `flag-lunarny.png`, `flag-valentines.png`, `flag-stpatricks.png`, `flag-springfest.png`, `flag-july4.png`, `flag-halloween.png`, `flag-thanksgiving.png`, `flag-holidays.png` and `flag-birthday.png`. Each is a triangle pennant hanging straight down, with a small symbol for its holiday and no text. One appears on the rope for each holiday keepsake you earn.

## 10. Animal meadow (opens at a 2-week workout streak)

**`exp-animals.png`:** A soft rolling meadow with a little stream, a hollow log, a big rock, a small pine and wildflowers. There’s plenty of open grass.

| File | Animal | Moves in at | Spot |
|---|---|---|---|
| `animal-bunny.png` | Bunny family (2) | 2-week streak | front-left grass |
| `animal-squirrel.png` | Squirrel with an acorn | 4-week streak | on the hollow log |
| `animal-owl.png` | Owl | 14 nights of sleep logged | in the small pine |
| `animal-hedgehog.png` | Hedgehog | 30 days of food logged | by the rock |
| `animal-turtle.png` | Turtle | 30 meditation sessions | by the stream |
| `animal-fox.png` | Fox curled up | 8-week streak | middle grass |
| `animal-deer.png` | Deer with a fawn | 3-month streak | back meadow |
| `animal-heron.png` | Heron | 100 water days | in the stream |
| `animal-badger.png` | Badger | 100 workouts | by the log |
| `animal-bear.png` | A small friendly bear cub | 6-month streak | back-right by the trees |

Animals stay as long as their streak continues. If a streak ends, the animal goes for a little walk and comes back when you start again.

---

## Counts

| Kind | Count |
|---|---|
| Area paintings | 10 |
| Stage layers | 76 |
| Small pieces | 32 |

## Uploading

Zip **each area separately**, for example `exp-trail.zip` or `exp-orchard.zip`, with the base painting, its layers and any small pieces inside. Send them in any order: each area works on its own.
