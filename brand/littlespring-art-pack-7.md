# Littlespring art pack 7: Sprig’s garden, rebuilt

## The idea

The garden becomes one painted place: Sprig’s own little garden. Decorations stop being stickers on top of it. Each one is **painted into a fixed spot in the scene**, with the right size, perspective, lighting and shadows. When you unlock one, it grows into its spot with a little sparkle, and after that it looks like it was always part of the painting.

**How it’s built:**
- **One base painting**, the empty garden, made in several looks:
  - a **default** look
  - **4 seasonal** looks
  - **10 holiday** looks
- Every look has **exactly the same layout**: the same tree, pond, cottage, path and fence, in the same places. Only the colors, weather and seasonal touches change.
- The garden has **12 spots** where decorations can go. Each spot holds one decoration at a time, and you choose which one shows. For example, the bench nook can have a bench, a swing or a hammock.
- Each decoration is painted **once, in its spot, on the default garden**. The app blends it into whichever look is showing. It matches the lighting and time of day, and adds small motion: swaying, flickering lights, rippling water.
- Sprig stands in the middle of the path, animated, and isn’t part of these paintings.

**Garden looks in the app:**
- **Auto** (the default) follows the season and switches to holiday looks on those days.
- **Default** is the classic garden all year.
- You can also pick any look you’ve unlocked.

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

## Style block (paste first, every time)

> Littlespring garden art. Soft, cozy, hand-painted children’s-book style, the same as the attached Littlespring scenes. Warm painted light from the upper left, gentle gradients, soft textured brushwork, rounded friendly shapes. No hard black outlines on the scenery; decorations may have a soft dark-brown outline like the Littlespring icons. No text, letters or numbers anywhere.

**Attach these references:**
- `scene-habits.webp` and `scene-yoga.webp` for style
- `garden-spot-map.png` for layout (sent with this pack)

---

## Part A: The default garden (make this first, everything else copies it)

**`garden-default.png`, 2400 × 1350 px**

> Paint Sprig’s garden in late spring on a sunny afternoon, following the attached layout map exactly. Each labeled box on the map is an area of the garden. Paint the area itself, not a box, and don’t write any labels.
> - **S4 Big tree** (left): a large friendly oak with one long, low, bare-ish branch reaching right (for swings and lanterns later)
> - **S10 Sky**: open blue sky with a few soft clouds
> - **S8 Hilltop**: a gentle grassy hill in the back right, bare on top
> - **S7 Cottage porch**: Sprig’s round flower-pot-shaped cottage with a round wooden door, two round windows and a small plain porch step
> - **S6 Fence line**: a short wooden picket fence running right, plain
> - **S3 Bench nook**: a flat mossy patch of grass under the tree branch, empty
> - **S12 Veg patch**: a small rectangle of tilled brown soil, empty
> - **S11 Visitors**: a soft clearing of short grass
> - **S1 Pond**: a small round pond with a few stones around the edge, plain water
> - **S5 Flower bed**: a low stone-edged garden bed with soil and a little green
> - **S9 Corner**: a grassy corner with a couple of pebbles
> - **S2 Path**: the start of a stepping-stone path leading from the bottom edge up to the cottage door
> - **Sprig circle**: keep the middle of the path open and uncluttered (Sprig stands there)
>
> The empty spots should look calm and natural, not missing anything. 2400×1350, no text.

**Check before moving on:** every area from the map is in the right place. Everything after this is made from this exact picture, so it’s worth getting right.

---

## Part B: Seasonal and holiday looks (14 repaints of the default garden)

**Prompt (attach `garden-default.png`):**

> Repaint the attached garden as the <look> version. Keep the layout IDENTICAL: same tree, pond, cottage, fence, path, hill and spot positions, same sizes, same camera. Change only colors, weather, light and the small themed touches listed. Keep the Sprig circle in the middle of the path clear. 2400×1350, no text.

| File | Look | Themed touches |
|---|---|---|
| `garden-spring.png` | Spring | Cherry blossoms on the big tree, pale green grass, tiny crocuses, a soft morning glow |
| `garden-summer.png` | Summer | Deep green, full tree, bright sky, dragonflies over the pond, golden light |
| `garden-autumn.png` | Autumn | Orange and red tree, fallen leaves on the path and pond, warm low sun |
| `garden-winter.png` | Winter | Snow on the ground, roof, fence and branches, frozen pond edge, pale blue sky, soft snowfall |
| `garden-newyear.png` | New Year (Dec 31 – Jan 2) | Night sky with gentle fireworks, string lights on the fence, snow |
| `garden-lunarny.png` | Lunar New Year | Red paper lanterns on the tree branch, plum blossoms, red ribbons on the door |
| `garden-valentines.png` | Valentine’s (Feb 10–14) | Pink and red heart garlands on the fence, little heart-shaped flowers, a soft pink sky |
| `garden-stpatricks.png` | St. Patrick’s (Mar 14–17) | Clovers everywhere, a little rainbow over the hill, green ribbons |
| `garden-springfest.png` | Spring festival / Easter | Painted eggs hidden in the grass, pastel bunting, tulips |
| `garden-july4.png` | Independence Day (Jul 1–4) | Red, white and blue bunting on the fence and porch, a summer evening sky with small fireworks |
| `garden-halloween.png` | Halloween (Oct 24–31) | Dusk orange-purple sky, carved smiling pumpkins on the step, friendly bats, cobweb-free and cute (not scary) |
| `garden-thanksgiving.png` | Thanksgiving week | Corn stalks by the door, a harvest basket, gourds, warm amber light |
| `garden-holidays.png` | Winter holidays (Dec 18–30) | Snow, a wreath on the door, warm lit windows, string lights on the tree, a calm evening |
| `garden-birthday.png` | Your birthday | Colorful bunting across the fence, balloons tied to the porch, confetti on the path |

---

## Part C: Decorations (painted into their spots)

### How to make each one

1. Attach `garden-default.png`. Always use that same file, never a previous result.
2. Ask:
   > Edit the attached garden: add ONLY a <decoration> in the <spot> area, sized and placed to fit naturally there, with matching light and a soft contact shadow. Change nothing else in the picture: same size, same framing, every other pixel as close to unchanged as possible. 2400×1350.
3. Save it with the file name from the table.

I’ll compare each result with the default garden to cut out only the new decoration and its shadow. That’s why changing nothing else matters. If ChatGPT shifts or redraws the whole picture, ask it to “try again and keep the rest of the image unchanged”.

**Spot areas** on the 2400 × 1350 canvas (left, top, right, bottom):

| Spot | Area |
|---|---|
| S1 Pond | 40, 920 → 600, 1300 |
| S2 Path | 1070, 1150 → 1500, 1340 |
| S3 Bench nook | 530, 640 → 930, 860 |
| S4 Big tree | 40, 140 → 500, 700 |
| S5 Flower bed | 1700, 1010 → 2350, 1310 |
| S6 Fence line | 1500, 560 → 2380, 740 |
| S7 Cottage porch | 1000, 400 → 1420, 740 |
| S8 Hilltop | 1700, 300 → 2300, 500 |
| S9 Corner | 640, 1110 → 1000, 1330 |
| S10 Sky | 700, 40 → 1650, 320 |
| S11 Visitors | 640, 890 → 1020, 1070 |
| S12 Veg patch | 1480, 770 → 1900, 980 |

### C1. Garden shop decorations (24, bought with leaves 🍃)

| File | Spot | Decoration |
|---|---|---|
| `deco-lilypads.png` | S1 | Lily pads with a little frog sitting on one |
| `deco-koi.png` | S1 | Two orange-and-white koi in the pond, with gentle ripples |
| `deco-bridge.png` | S1 | A small arched wooden bridge over the pond edge |
| `deco-pathlanterns.png` | S2 | Four small stone lanterns along both sides of the path |
| `deco-arch.png` | S2 | A wooden garden arch over the path, with climbing vines |
| `deco-bench.png` | S3 | A wooden garden bench |
| `deco-swing.png` | S3 | A rope swing with a wooden seat hanging from the tree branch |
| `deco-hammock.png` | S3 | A striped hammock |
| `deco-birdhouse.png` | S4 | A birdhouse on the tree trunk, with a bluebird |
| `deco-treehouse.png` | S4 | A tiny treehouse in the branches, with a rope ladder |
| `deco-tulips.png` | S5 | The flower bed full of tulips in pink, yellow and red |
| `deco-roses.png` | S5 | Rose bushes in the bed |
| `deco-fairylights.png` | S6 | Warm fairy lights strung along the fence |
| `deco-climbingroses.png` | S6 | Climbing roses on the fence |
| `deco-birdfeeder.png` | S6 | A bird feeder on a post by the fence, with two little birds |
| `deco-wreath.png` | S7 | A leafy wreath on the round door |
| `deco-rocker.png` | S7 | A small rocking chair on the porch, with a knitted blanket |
| `deco-windmill.png` | S8 | A small wooden windmill on the hill |
| `deco-telescope.png` | S8 | A brass telescope on a tripod on the hilltop |
| `deco-mushrooms.png` | S9 | A ring of red-capped mushrooms |
| `deco-stonelantern.png` | S9 | A mossy stone lantern |
| `deco-kite.png` | S10 | A diamond kite with a ribbon tail in the sky |
| `deco-bunny.png` | S11 | A cream bunny sitting in the clearing |
| `deco-carrots.png` | S12 | Rows of carrots and lettuces growing in the patch |

### C2. Seasonal decorations (16, earned by finishing that season’s event)

| File | Season | Spot | Decoration |
|---|---|---|---|
| `deco-ducklings.png` | Spring | S1 | A mother duck with three ducklings on the pond |
| `deco-blossomswing.png` | Spring | S3 | A swing wrapped in cherry blossoms |
| `deco-butterflies.png` | Spring | S11 | A cluster of colorful butterflies over the clearing |
| `deco-nest.png` | Spring | S4 | A bird’s nest with blue eggs on the branch |
| `deco-sunflowers.png` | Summer | S5 | Tall sunflowers filling the bed |
| `deco-lemonade.png` | Summer | S7 | A small lemonade stand by the porch |
| `deco-hotairballoon.png` | Summer | S10 | A tiny striped hot-air balloon far off in the sky |
| `deco-hedgehog.png` | Summer | S11 | A hedgehog snuffling in the grass |
| `deco-pumpkins.png` | Autumn | S12 | A pumpkin patch with curly vines |
| `deco-scarecrow.png` | Autumn | S12 | A friendly scarecrow with a straw hat |
| `deco-leafpile.png` | Autumn | S9 | A big pile of autumn leaves with a rake |
| `deco-fox.png` | Autumn | S11 | A curious little fox sitting politely |
| `deco-snowsprig.png` | Winter | S9 | A snowman shaped like Sprig, with a scarf |
| `deco-sled.png` | Winter | S3 | A red wooden sled leaning on the nook |
| `deco-cardinal.png` | Winter | S4 | Two red cardinals on the branch |
| `deco-icelanterns.png` | Winter | S2 | Glowing ice lanterns along the path |

### C3. Holiday keepsakes (10, earned by visiting the garden during the holiday)

| File | Holiday | Spot | Decoration |
|---|---|---|---|
| `deco-sparklers.png` | New Year | S8 | Two gentle sparklers planted on the hilltop |
| `deco-redlanterns.png` | Lunar New Year | S4 | A string of red paper lanterns on the branch |
| `deco-heartbench.png` | Valentine’s | S3 | A bench with a heart-shaped back |
| `deco-clovers.png` | St. Patrick’s | S9 | A patch of big four-leaf clovers with a tiny pot of gold |
| `deco-eggs.png` | Spring festival | S11 | A woven basket of painted eggs |
| `deco-bunting.png` | Independence Day | S6 | Red, white and blue bunting on the fence |
| `deco-jackolantern.png` | Halloween | S7 | A cute carved pumpkin with a smile on the porch step |
| `deco-cornucopia.png` | Thanksgiving | S12 | A harvest cornucopia spilling fruit |
| `deco-ornamenttree.png` | Winter holidays | S9 | A small potted pine with ornaments and a star |
| `deco-balloons.png` | Your birthday | S7 | A bunch of balloons tied to the porch |

---

## Uploading

Zip them by part:
- `garden-bases.zip`: Part A and Part B
- `decorations-shop.zip`: C1
- `decorations-seasonal.zip`: C2
- `decorations-holiday.zip`: C3

**What I’ll build once they’re in:**
- The garden page with the painted scene and the choice of looks: Auto, Default or any you’ve unlocked.
- The 12 spots with “choose what goes here”.
- The grow-in unlock moment, and gentle motion for each decoration.
- Seasonal and holiday unlocks.
- The same garden, with your decorations, on Home.
