# Littlespring art pack 4: tab banners and high-resolution Sprig

Four parts:
- **Part D:** the Home scene, which changes with the season and the time of day.
- **Part C (start here):** section scenes in the same style as the Meditate pond art.
- **Part A:** six tab banner scenes. These are still images, which ChatGPT can make.
- **Part B:** Sprig animations redrawn at high resolution with locked framing. These are sprite sheets, not video.

Paste the **Style block** at the top of every request.

---

## Style block (paste first, every time)

> Littlespring app art. Soft, cozy, hand-painted children's-book style with gentle gradients, warm light and clean shapes. There are no hard black outlines; edges are defined by soft, darker tones of the same color.
>
> The mascot is **Sprig**, a small round pale-green seedling. Sprig has:
> - a smooth bean-shaped body
> - two tiny dot eyes, rosy cheeks and a small smile
> - two leaves on a short stem on top of its head
> - a terracotta clay pot with a rim
>
> Match the attached reference of Sprig exactly: same proportions, same face, same leaf shape and same pot. Attach anim-idle-poster.webp or sprig-wave.webp as the reference.

---

## Part A: Tab banners (6 stills)

**Format for all six:**
- 1536 × 640 px, landscape.
- Sprig stands in the **right third** of the image.
- The **left 55% is a calm, uncluttered area** of the scene (sky, wall or soft background) because the tab title sits there in white text. Keep it mid-to-dark so white text is readable.
- There is no text anywhere in the image.
- Sprig's pot is about 150 px wide, and its bottom sits about 80 px above the bottom edge.
- Export as PNG.

| File name | Tab | Scene prompt (add after the style block) |
|---|---|---|
| `tab-train.png` | Train | Sprig in a sunny little garden gym at golden hour: tiny wooden dumbbells, a jump rope coiled on the grass, warm orange sky. Sprig flexes one leaf proudly. Palette: warm orange to burnt red. |
| `tab-eat.png` | Eat | Sprig in a cozy kitchen corner wearing a tiny chef hat, stirring a small pot. There are fresh vegetables, a loaf of bread and a bowl of fruit on the counter, with soft steam rising. Palette: honey yellow to amber. |
| `tab-body.png` | Body | Sprig doing a gentle side stretch on a little yoga mat in a bright greenhouse. There is a soft pillow, and a moon and sun hang as window ornaments (sleep and daytime). Palette: sage green to deep leaf green. |
| `tab-mind.png` | Mind | Sprig meditating with eyes closed on a cushion by a still pond at dusk. There are floating lily pads, fireflies and a soft glow around Sprig. Palette: periwinkle blue to soft indigo. |
| `tab-hub.png` | Hub | Sprig as a friendly little doctor with a tiny stethoscope and a clipboard, in a bright clinic nook. There are a heart-shaped poster (no words), a plant on a shelf and a water glass. Palette: coral pink to raspberry. |
| `tab-me.png` | Me | Sprig waving hello on a windowsill in a cozy bedroom. There is a shelf of small trophies and medal ribbons, a framed leaf, and a soft lamp. Palette: lavender to plum. |

When you upload these, I'll convert them to WebP and switch each tab from the placeholder Sprig to the full scene. That switch is a one-line change.

---

## Part B: High-resolution Sprig animations (sprite sheets)

ChatGPT can't make video, so each animation is a **grid of numbered still frames**. I'll stitch the frames into smooth animations and add in-between frames where needed.

**Hard rules for every frame of every animation.** These rules are what keep Sprig the same size everywhere.

1. Each frame is **1024 × 1024 px** on a flat **#FF00FF magenta** background, with no shadow on the background.
2. **The pot never moves or changes size.** The pot is **280 px wide**, its bottom edge is at **y = 980**, and it is centered at **x = 512**. Only Sprig's body, face and leaves move. If the pot moves, the animation will jitter.
3. Sprig's body top (excluding leaves) is never higher than y = 300, so nothing is cropped when Sprig jumps or stretches.
4. Same lighting in every frame (soft light from the upper left), with no lighting or color drift.
5. Number the frames in small gray text in a corner **outside** the 1024 squares, or send each frame as a separate file named `idle-01.png`, `idle-02.png` and so on. Separate files are best.

**Request template** (after the style block):

> Draw a sprite sequence of Sprig, frames 1–N, for the animation described below. Follow these rules exactly:
> - every frame 1024×1024
> - flat #FF00FF background
> - pot fixed: 280 px wide, bottom at y=980, centered
> - only Sprig's body, face and leaves move
> - frame 1 and frame N must connect seamlessly so the loop is smooth
>
> Deliver each frame as a separate PNG named `<anim>-01.png` … `<anim>-NN.png`.

| Animation | Frames | What happens |
|---|---|---|
| **idle** (loops) | 16 | A gentle breathing bob. The body rises about 12 px and squashes slightly at the bottom. The leaves sway left and right a little out of sync. Sprig blinks once at frames 9–10. Calm and slow. |
| **cheer** (plays when tapped) | 16 | Frames 1–3: Sprig anticipates, squashing down. Frames 4–8: Sprig hops up about 60 px (the pot stays put) with both leaves thrown up and eyes happy and closed (^ ^). Frames 9–12: Sprig lands with a small squash. Frames 13–16: Sprig settles back to the exact idle frame 1 pose. |
| **sleep** (loops) | 16 | Eyes closed, the body slowly rises and falls (deep breathing), and the leaves droop slightly. A small "z" bubble drifts up and fades over frames 4–14. |
| **wave** (plays when tapped) | 12 | One leaf waves hello three times and Sprig smiles bigger. It ends exactly on idle frame 1. |
| **giggle** (plays when tapped) | 12 | Sprig wiggles side to side about 10° with eyes squeezed shut and laughing. It ends on idle frame 1. |
| **levelup** | 16 | Sprig spins once on the spot (the body turns, the pot stays still), then strikes a proud pose with sparkles bursting around its leaves. It ends on a held proud pose. |

**Order to make them in:** idle first, then cheer. These two show on Home every day. Sleep, wave, giggle and levelup can follow.

**Tip:** If ChatGPT drifts on the pot size or position, re-attach frame 1 and say: "Keep the pot pixel-identical to this frame; only redraw Sprig above the pot rim."

---

## Uploading

Zip each animation's frames separately (`idle.zip`, `cheer.zip`, …) and the six tab PNGs together (`tabs.zip`). I'll handle the rest:
- keying out the magenta
- consistent framing
- adding in-between frames to 24–30 fps
- lossless WebP at 400–512 px display size, sharp on high-density phone screens

---

## Part C: Section scenes like the Meditate art

These match the Meditate pond scene: a full little painted world inside a soft, cloud-shaped vignette, with Sprig as the star. Each one sits at the top of its tab's main section, the way the pond sits on Meditate.

Attach **mind.webp** (the pond scene) as the style reference along with Sprig.

**Format for all of them:**
- 1800 × 1200 px (3:2), exported as PNG.
- The scene is painted inside a **soft, puffy cloud-shaped vignette** that fades or rounds off at the edges, exactly like the pond scene. Everything outside the cloud is flat **#FF00FF magenta**, so I can cut it out cleanly.
- Sprig sits in the **left-center third**, about the same size as in the pond scene. Its pot is about 260 px wide.
- Warm, glowing light; a few small foreground details (flowers, stones, leaves) overlapping the cloud edge for depth.
- No text, no words on signs or posters.

**Request template** (after the style block):

> Paint a scene in exactly the same style, framing and cloud-shaped vignette as the attached pond scene, 1800×1200, with flat #FF00FF magenta outside the cloud. Sprig (match the attached reference exactly) is the main character, about the same size and position as in the pond scene. Scene: …

| File name | Where it shows | Scene |
|---|---|---|
| `scene-train.png` | Train → Today | Sprig on a grassy hilltop at sunrise beside a tiny wooden dumbbell rack and a coiled jump rope, mid-flex with one leaf raised, a little sweat sparkle. Orange and pink sky, distant hills, a winding path. |
| `scene-eat.png` | Eat → Food log | Sprig in a tiny chef hat at a wooden kitchen counter by an open window, stirring a steaming pot. Baskets of tomatoes, carrots and herbs, a loaf of bread, warm lamplight, a garden visible outside. |
| `scene-body.png` | Body → Weight | Sprig doing a gentle side stretch on a small mat in a sunlit greenhouse, surrounded by potted plants and hanging vines, soft morning light through glass panes. |
| `scene-sleep.png` | Body → Sleep | Sprig asleep in its pot tucked under a tiny knitted blanket on a windowsill, crescent moon and stars outside, a small glowing nightlight mushroom, deep blue and violet tones. |
| `scene-yoga.png` | Body → Yoga | Sprig balancing in a tree pose (one leaf up) on a mossy rock by a waterfall, mist and ferns, soft green and teal light. |
| `scene-mood.png` | Mind → Mood | Sprig sitting on a hill under a sky that shifts from a little rain cloud on one side to a rainbow and sun on the other, wildflowers in the grass. |
| `scene-habits.png` | Mind → Habits | Sprig watering a small row of seedlings in a garden bed, each seedling a little bigger than the last, a watering can and stepping stones, late afternoon gold light. |
| `scene-hub.png` | Hub → Overview | Sprig as a friendly little doctor with a tiny stethoscope and clipboard on a cozy porch of a small cottage clinic, a heart-shaped wreath on the door (no words), flower boxes, soft coral sunset. |
| `scene-me.png` | Me → Settings | Sprig waving from a cozy treehouse window, a shelf of small trophies and ribbons inside, a string of warm fairy lights, lavender evening sky. |

Start with **Train, Eat, Body and Hub** so every tab has a scene; Sleep, Yoga, Mood, Habits and Me can follow.

When you upload them, I'll cut out the magenta, size them like the pond scene, and place each one at the top of its section.

---

## Part D: Home scene (seasons × times of day, animated)

Home's top card becomes Sprig's little garden home. It changes with the **season** (spring, summer, autumn, winter) and the **time of day** (morning, day, sunset, night).

Instead of 16 separate paintings, the scene is painted as **stacked layers**. The app mixes them, so:
- each season only needs its landscape painted once
- each time of day only needs its sky painted once
- the layers drift at different speeds, so the scene feels alive

**Animation is handled in the app.** The layers slide gently, the sun and moon float, and the stars twinkle. Seasonal particles also fall or drift: petals in spring, fireflies in summer, leaves in autumn and snow in winter. Window light switches on at sunset. You only make the still layers.

**Format for every layer:**
- **2400 × 900 px** (8:3), PNG. This is twice the size of the current layers, so it stays sharp.
- Every layer except the sky has a flat **#FF00FF magenta** background where it's see-through.
- All layers line up exactly when stacked. The ground line is the same in every season.
- **Keep it calm in the top-left half.** The card's text ("This week", "Target hit") sits top-left and the progress ring sits on the right. Put the detail in the **bottom 40%** and along the edges.
- Same soft, hand-painted style as the Meditate pond scene. Attach **mind.webp** and the current **hero-bg.webp** as references.

**Request template** (after the style block):

> Paint ONE layer of a stacked parallax scene, 2400×900. It must line up exactly with the attached previous layers. Same style as the attached pond scene. Everything that isn't part of this layer is flat #FF00FF magenta. Layer: …

Make one season first, check it looks right, then ask ChatGPT to "repaint this exact layer for [season]" using the first one as the reference. Doing it that way keeps everything lined up.

### Sky layers (4, one per time of day; no magenta, fills the whole image)

| File | Sky |
|---|---|
| `home-sky-morning.png` | Soft dawn: pale peach at the horizon rising to light blue, a few pink-lit wisps of cloud. |
| `home-sky-day.png` | Bright clear blue with big soft white clouds. |
| `home-sky-sunset.png` | Warm orange and coral at the horizon, fading up to dusky purple. This is close to the current Home colors. |
| `home-sky-night.png` | Deep indigo to navy, a faint milky band, no moon (the moon is its own layer). |

### Sun and moon (4, magenta background)

| File | Content |
|---|---|
| `home-sun-morning.png` | Soft pale-gold sun low on the left with a gentle glow. |
| `home-sun-day.png` | Bright warm sun high on the right with soft rays. |
| `home-sun-sunset.png` | Large orange sun half-sunk near the horizon on the right, with a glow. |
| `home-moon-night.png` | Crescent moon high on the right with a soft halo, plus about 30 small stars scattered in the upper half. |

### Far hills (4, one per season, magenta above)

| File | Content |
|---|---|
| `home-far-spring.png` | Rolling hills fresh with green and dotted with pink blossom trees. |
| `home-far-summer.png` | Lush deep-green hills with a winding river and tiny distant trees. |
| `home-far-autumn.png` | Hills in orange, red and gold with patchwork fields. |
| `home-far-winter.png` | Snow-covered hills with soft blue shadows and frosted pines. |

### Sprig's home (4, one per season, magenta around it)

This is the middle layer: Sprig's little world, on the **right half**, lower part of the image. It includes:
- a tiny round-roofed cottage shaped like a flower pot, with a round door and two windows
- a winding stone path
- a small fence
- a garden bed
- a mailbox
- one tree beside the cottage

Sprig itself is **not** in this layer; it lives in the card as the tappable avatar.

| File | Season details |
|---|---|
| `home-mid-spring.png` | Tree in pink blossom, tulips in the bed, a bird's nest. |
| `home-mid-summer.png` | Full green tree, sunflowers and tomatoes in the bed, a little watering can. |
| `home-mid-autumn.png` | Tree in orange and red, pumpkins by the door, a pile of leaves. |
| `home-mid-winter.png` | Bare tree with snow on branches, snow on the roof, a tiny snow-Sprig by the fence, a wreath on the door. |

Also make **one extra layer**, `home-windows.png`. It shows just the two cottage windows and the door glowing warm yellow (lamp light), with a soft glow around them and magenta everywhere else. The app fades this in at sunset and night.

### Foreground (4, one per season, magenta above)

This layer sits across the very bottom edge, about the bottom 20% of the image. It has grass and plants that frame the card, with a few taller pieces at the far left and far right corners.

| File | Content |
|---|---|
| `home-front-spring.png` | Fresh grass, daisies, clover, a small butterfly resting on a flower. |
| `home-front-summer.png` | Tall lush grass, wildflowers, a ladybug. |
| `home-front-autumn.png` | Golden grass, fallen leaves, small mushrooms, an acorn. |
| `home-front-winter.png` | Snow drifts, a few frosted grass tips, small holly sprigs with red berries. |

### Optional particles (4, magenta background)

If you don't make these, I'll draw them in code.

`home-fx-spring.png` (6 petals), `home-fx-summer.png` (6 fireflies), `home-fx-autumn.png` (6 leaves) and `home-fx-winter.png` (6 snowflakes). Each is a single row of 6 separate small items, about 120 px each, with space between them.

**Order to make them in:**
1. The 4 skies, the 4 suns and moon, and the **winter** set (far, mid, front), since it's December, plus `home-windows.png`.
2. The other three seasons.

The app picks the season from the date and the time of day from the clock. Late night uses the night set.
