# Littlespring art pack 9: Dewey, Sprig's bookworm friend (the helper)

A new character: a little bookworm caterpillar who is Sprig's best friend. He floats in the corner of every page on a tiny leaf. Tapping him opens quick add and help, and he points at things when he shows you around. On Home and in the garden, Sprig stays the star.

**Name:** Dewey. The prompts call him "the bookworm" so the art AI doesn't try to write his name.

**Parts, in order:**
- **A.** Character sheet. Make this first; every later prompt attaches it.
- **B.** 9 animations
- **C.** 7 stills
- **D.** 1 friends scene
- **E.** 2 icons

**Attach as style references every time:**
- `anim-idle-poster.webp` (Sprig, for the outline weight, shading and palette)
- `sprig-wave.webp`
- after Part A is done, **your finished `buddy-sheet.png`**
- for animations, also the previous frame you made

---

## Who he is (paste this into every prompt)

> **The bookworm:** a small, cute caterpillar in the same storybook style as Sprig: thick warm dark-brown outline, soft painted shading, gentle highlights, warm friendly colors.
> - **Body:** 5 round, chubby segments in a soft mint-teal, getting a little smaller toward the tail, with a cream belly. The head is the biggest segment, about as wide as Sprig's pot.
> - **Face:** big shiny dark eyes, rosy orange cheeks and a small happy smile. He wears tiny round brass reading glasses.
> - **Head:** two short antennae, each ending in a tiny green leaf bud, so he matches Sprig.
> - **Arms:** two small stubby front arms for waving and pointing. The other legs are tiny nubs.
> - **His leaf:** he always rides a small floating green leaf, curled up at the tip like a little boat. There is no ground under it.
> - **Personality:** curious, kind and a little nerdy. He loves reading and helping.
> - **Shape:** simple and bold enough to read at 60 px wide. No thin details, no text.
> - **Background:** flat #FF00FF magenta, with no shadow on the background.

---

## Part A: Character sheet

**`buddy-sheet.png` (2400 × 1200, magenta background)**

> Character model sheet for the bookworm described above, all on his floating leaf:
> - **Top row:** front view, three-quarter view, side view and back view.
> - **Bottom row:** six head-and-shoulders expressions: happy, talking (mouth open), surprised, thinking (one arm to chin), sleepy (eyes half closed) and proud (eyes closed, big smile).
>
> Use the same proportions and colors in every view. Leave even spacing and no labels.

Check this one carefully before going on: everything else copies it.

---

## Part B: Animations (9)

Same rules as Sprig's animations:
- Separate numbered frames, **1024 × 1024 px**, flat #FF00FF magenta.
- **The leaf's bottom is at y = 900, centered at x = 512.** The leaf is about 520 px wide and the bookworm sits on it.
- Keep his size identical in every frame and every animation.
- The last frame of a looping animation must lead smoothly back into frame 1.
- Name the files `buddy-<animation>-01.png` … and zip each animation separately.

| Animation | Frames | Loops? | What happens | Where it shows |
|---|---|---|---|---|
| `idle` | 16 | yes | He floats gently: the leaf and he rise about 14 px and settle. He blinks once (frames 9–10), his antennae sway and his glasses glint once | Always, in the page corner |
| `talk` | 8 | yes | Mouth opens and closes as if chatting; one arm makes a small friendly gesture | When his speech bubble shows |
| `wave` | 12 | no | Raises an arm and waves hello twice, then returns to the idle pose | When you open a new page for the first time |
| `point` | 12 | no | Turns toward the right, leans forward on the leaf and points with one arm. Frames 9–12 hold the pointing pose | When he shows you where to tap (we mirror it for the left) |
| `cheer` | 12 | no | Hops up off the leaf with both arms up and lands; small gold sparkles burst around him | After you finish a guide step |
| `read` | 16 | yes | Reads a tiny open book. He turns a page (frames 8–10) and pushes his glasses up (frames 13–14) | When he's been idle a while, and on the Help page |
| `think` | 12 | yes | Taps his chin, looks up; a small "?" puff appears, then turns into a tiny glowing lightbulb | While searching Help, and on "What should I do next?" |
| `sleep` | 16 | yes | Curled up on his leaf in a little striped nightcap, breathing slowly; a small "z" floats up and fades | At night |
| `popin` | 12 | no | The leaf drifts in rolled up like a scroll, then unrolls and he pops up out of it with a happy face | The very first time he appears |

---

## Part C: Stills (1024 × 1024, magenta background, leaf bottom at y = 900)

| File | Pose | Where it shows |
|---|---|---|
| `buddy-hello.png` | Front view, smiling, one arm waving | Main portrait in menus |
| `buddy-book.png` | Holding a small open book, peeking over it | Help page header |
| `buddy-magnify.png` | Holding a big magnifying glass up to one eye, which looks huge through it | "Where do I find…?" and the Help search |
| `buddy-checklist.png` | Holding a little paper scroll checklist with green ticks | Getting-started guide |
| `buddy-plus.png` | Holding up a round orange token with a white "+" on it, like showing it off | Quick add |
| `buddy-map.png` | Holding open a tiny folded map, pointing at a spot on it | Show me / directions |
| `buddy-party.png` | Wearing a tiny party hat, confetti around him, arms up | Guide complete |

---

## Part D: Friends scene

**`buddy-and-sprig.png` (1800 × 1200)**

Use the same cloud-shaped vignette style as the section scenes, with flat #FF00FF outside the cloud. Attach `mind.webp` and `scene-habits.webp` for the style, plus `anim-idle-poster.webp` and your `buddy-sheet.png`.

> A cozy storybook scene inside a soft cloud-shaped vignette:
> - Sprig, the little sprout in a terracotta pot (exactly as in the reference), sits on a sunny windowsill in a cottage reading nook.
> - The bookworm sits on the pot's rim on his leaf, reading a small book aloud to Sprig. Sprig listens happily.
> - Around them: a stack of tiny books, a cup of tea and a potted fern, with warm afternoon light and the garden visible outside.
> - Keep the characters large and in the center, with the same outline and lighting as the other scenes.

This one is used on the welcome screen and at the top of Help.

---

## Part E: Icons (512 × 512, magenta background, same style as the app's emoji)

| File | Icon |
|---|---|
| `buddy.png` | The bookworm's head with glasses and leaf-bud antennae, front view, filling the frame |
| `help.png` | A round green leaf with a cream "?" on it |

---

## Fitting phones and PC

- On phones he shows at about 70 px; on PC at about 100 px. Bold shapes and the thick outline keep him readable at both sizes.
- The animations are drawn at 1024 px, so they stay sharp on high-resolution screens.
- Keep him and his leaf inside the middle 80% of every frame. Nothing should touch the frame edges.

---

## Part F: Dewey teaching each part of the app (24 stills)

Dewey shows up beside every tip and every "Show me". Each picture shows him doing or holding the thing he's explaining, so you can tell at a glance what the tip is about.

**Format:** same as Part C:
- 1024 × 1024, magenta background, leaf bottom at y = 900, centered.
- Dewey is the same size in every picture.
- The prop is held up near his face so it reads at small sizes.

Attach `buddy-sheet.png` and `buddy-hello.png` every time.

**Prompt (fill in the pose):**
> The bookworm from the attached character sheet, on his floating leaf, same size and style: **[pose]**. He's mid-explanation, looking toward the viewer with a friendly, helpful face. Use flat #FF00FF magenta background, no text.

| File | Pose | Used for |
|---|---|---|
| `teach-workout.png` | Lifting a tiny dumbbell over his head, proud | Starting a workout |
| `teach-plan.png` | Holding a small clipboard with a workout list, pencil behind his antenna | Changing your plan, swapping exercises |
| `teach-progress.png` | Pointing at a little rising bar chart on a card | Strength progress and records |
| `teach-walk.png` | Wearing tiny sneakers, mid-stride, with a little map pin | Walks and steps |
| `teach-timer.png` | Holding a round stopwatch | The timer |
| `teach-food.png` | Holding a fork in one arm and a small bowl of salad in the other | Logging food |
| `teach-barcode.png` | Holding a phone up to a small cereal box, with a green scan line | Scanning barcodes |
| `teach-voice.png` | Holding a tiny microphone, mouth open, little sound waves | Say what you ate |
| `teach-mealplan.png` | Reading an open recipe book with a little calendar page sticking out | Meal plan and recipes |
| `teach-grocery.png` | Pulling a tiny shopping basket of vegetables, holding a list | Grocery list and pantry |
| `teach-water.png` | Hugging a glass of water nearly as big as he is, a droplet on his cheek | Water |
| `teach-weight.png` | Standing on a tiny bathroom scale on his leaf, peering at the number | Logging weight |
| `teach-sleep.png` | In his nightcap, holding a little crescent-moon pillow, yawning | Logging sleep |
| `teach-yoga.png` | Balancing in a simple yoga pose on his leaf, eyes closed | Yoga |
| `teach-care.png` | Holding a small first-aid box with a heart on it | Pain, meds and the emergency card |
| `teach-photos.png` | Holding a little camera to his eye | Progress photos |
| `teach-meditate.png` | Floating calmly with eyes closed, a soft glow around him | Meditate and breathing |
| `teach-mood.png` | Holding up a round smiley-face card, beaming | Mood check-ins |
| `teach-habits.png` | Ticking a box on a small checklist with a big pencil | Habits |
| `teach-journal.png` | Writing in a tiny notebook with a leaf bookmark | Gratitude and journal |
| `teach-stats.png` | Pointing at a little line chart with a stick, like a teacher | Stats, reports and vitals |
| `teach-garden.png` | Holding a tiny watering can with a few leaves floating up | Sprig's garden and leaves |
| `teach-settings.png` | Holding a small wrench next to a round gear | Settings, reminders and tabs |
| `teach-sync.png` | Holding a phone in one arm and a laptop in the other, a little heart between them | Sync and backup |
