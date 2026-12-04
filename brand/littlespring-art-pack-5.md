# Littlespring art pack 5: PC art, garden decorations, Sprig animations (redo)

Paste the **Style block** from art pack 4 at the top of every request. Attach **sprig-wave.webp** (the outlined Sprig) and **mind.webp** (the pond scene) as references every time.

---

## Part A: PC tab banners (6 stills)

On a PC the tab banners are very wide (about 5:1), so the current ones get cropped and Sprig's leaves are cut off.

**Format:**
- 2400 × 520 px, PNG.
- Sprig sits in the **right quarter**, smaller than in the phone banners. The pot is about 150 px wide and its bottom is about 50 px above the bottom edge. Sprig's leaves must stay at least 40 px below the top edge.
- The **left 60% is calm** (sky, wall, soft background) because the title goes there in white.
- Same scene, colors and pose as the matching phone banner (attach it). No text.

**File names:** `tab-wide-train.png`, `tab-wide-eat.png`, `tab-wide-body.png`, `tab-wide-mind.png`, `tab-wide-hub.png`, `tab-wide-me.png`.

**Prompt (add after the style block):**

> Repaint the attached banner as an ultra-wide 2400×520 version: same scene, colors, lighting and Sprig pose. Move Sprig into the right quarter and make Sprig smaller so the whole plant, leaves included, fits with space above. Extend the calm background across the left 60%. No text.

---

## Part B: Sprig's garden decorations (16 small stills)

These sit along the bottom of the Home scene, and show bigger in the garden shop.

**Format:**
- 512 × 512 px, flat **#FF00FF magenta** background, one object per image, centered.
- The object fills about 80% of the image.
- It sits on a tiny patch of grass or snow with a soft shadow under it.
- Same soft painted style as the Home scene layers. **Dark-brown outlines like Sprig's** keep them readable at small sizes.

| File | Object |
|---|---|
| `garden-flowers.png` | A small flower bed with three tulips (pink, yellow, red) |
| `garden-mushroom.png` | A ring of three red-capped mushrooms with white dots |
| `garden-ladybug.png` | A cute round ladybug sitting on a clover leaf |
| `garden-lantern.png` | A red paper lantern on a short wooden post, softly glowing |
| `garden-bench.png` | A little wooden garden bench |
| `garden-chime.png` | A glass wind chime hanging from a curved wooden hook |
| `garden-butterfly.png` | An orange-and-blue butterfly resting on a daisy |
| `garden-basket.png` | A woven picnic basket with a checkered cloth and an apple |
| `garden-bunny.png` | A small cream bunny sitting, ears up |
| `garden-birdhouse.png` | A wooden birdhouse on a post with a little bluebird on the roof |
| `garden-fairy.png` | A short fence section with warm fairy lights strung along it |
| `garden-telescope.png` | A small brass telescope on a wooden tripod |
| `garden-snowsprig.png` | A snowman shaped like Sprig: a snowball body in a little pot, with twig leaves and a scarf |
| `garden-tulipcrown.png` | A small arch covered in pink blossoms |
| `garden-sunflower.png` | One giant sunflower, taller than the other items |
| `garden-pumpkin.png` | A round orange pumpkin with a curly vine |

---

## Part C: Sprig animations (redo, to match the outlined art)

The frames you sent are lovely, but that Sprig is a different style from the one in the app. It has no dark outline, it's rounder and more yellow, and there's a fuzzy seam where the body meets the pot. In cheer, Sprig also flies out of the pot.

Mixing the two styles would make the app look inconsistent, so these prompts lock the style to the outlined Sprig.

**Rules for every frame** (same as before, plus style rules):
1. 1024 × 1024 px, flat #FF00FF magenta background, pot 280 px wide, bottom at y = 980, centered.
2. **Match the attached Sprig exactly:**
   - a dark-brown outline about 6 px thick around everything
   - a pale sage-green body and darker green leaves
   - a terracotta pot with a darker rim band
   - two dot eyes, pink cheeks and a small smile
3. **Sprig always stays inside the pot.** The body's bottom edge is always hidden behind the pot rim. For hops, the whole pot and Sprig move together (the pot can lift up to 40 px, then land back exactly at y = 980).
4. Draw each frame at full size. Don't upscale small drawings, because the app shows these sharp on high-density screens.

**Prompt template:**

> Using the attached outlined Sprig as the exact style and character reference, draw frame N of 16 of the "<anim>" animation, 1024×1024 on flat #FF00FF magenta. Pot 280 px wide, bottom at y=980, centered. Thick dark-brown outline like the reference. Sprig stays in the pot. Pose for this frame: …

The poses are the same as in art pack 4, Part B (idle, cheer, sleep, wave, giggle, levelup). Make **idle** and **cheer** first.

**Tip:** Send ChatGPT the previous frame along with the reference each time, and ask it to change only the pose. That keeps the style from drifting.
