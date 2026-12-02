# Littlespring animation prompts

These are art animations that need an AI tool. Simple motion (bobbing, pop-ins, confetti, ring fills, page fades) is already built into the app with code.

## How to make them
- **Best tool:** an image-to-video AI such as Runway, Kling, Pika or Luma. Upload the matching still from your art pack (for example `sprig-cheer`) as the first frame, so Sprig stays on-model.
- **Background:** use solid **magenta #FF00FF**. I remove it to make the animation transparent. Don't use green, because Sprig is green.
- **Format:** square 1:1 or the size listed, 24 to 30 fps, seamless loop where noted, 2 to 4 seconds, MP4 is fine. I convert everything to small transparent animated WebP for the app.
- **Fallback:** if your tool can't animate, ask an image AI for a **sprite sheet**: 8 frames in one row, the same size each, same background. I can animate that with code.
- **Every prompt ends with this:**

> Gentle, smooth, slow motion, no camera movement, no zoom, flat 2D storybook illustration style matching the reference image exactly, same character design and colors, solid flat magenta #FF00FF background, no text, no shadows on the background.

---

## 1. App opening (splash)
**File:** `anim-splash` · 512 × 512 · 2 seconds · plays once
**Where:** shown for about 2 seconds when the app opens, then it fades into Home.
> An empty terracotta pot sits still. A tiny seed peeks out of the soil, then a small green bud pushes up, and two round leaves unfold one after the other. A cute round seedling face opens its eyes and smiles. It finishes with a small sparkle above the right leaf. Ends on a still frame.
**Reference:** `sprig-wave` (for the final look)

## 2. Sprig idle (breathing)
**File:** `anim-idle` · 400 × 400 · 3 seconds · seamless loop
**Where:** the Set up your goals card, the empty screens, and the Home header.
> The seedling character in its pot breathes gently: its round body rises and squashes slightly, its two leaves sway a little as if in a soft breeze, and it blinks once. It stays in place.
**Reference:** `sprig-wave`

## 3. Celebration
**File:** `anim-cheer` · 400 × 400 · 2.5 seconds · seamless loop
**Where:** the "Nice work" card after a workout or yoga flow, and when a badge unlocks.
> The seedling jumps up happily in its pot, both leaf arms raised, with a big open smile. Small orange and yellow confetti pieces pop out around it. It lands with a soft squash and bounces once.
**Reference:** `sprig-cheer`

## 4. Meditation breathing (synced to the timer)
**File:** `anim-meditate` · 400 × 400 · exactly 8 seconds · seamless loop
**Where:** during meditation and quick breathing, in place of the plain circle.
> The seedling sits with eyes closed in a calm meditation pose. Over 4 seconds it slowly breathes in: its body gently expands and its leaves lift. Over the next 4 seconds it breathes out: its body softens and its leaves lower. A faint soft glow pulses in time with the breath.
**Reference:** `sprig-meditate`

## 5. Sleeping
**File:** `anim-sleep` · 400 × 400 · 4 seconds · seamless loop
**Where:** the Sleep page, and on Home after a sleep entry is logged.
> The seedling naps in its pot with eyes closed and leaves drooped like a blanket. Its body slowly rises and falls with deep, slow breathing. One small round bubble floats up and gently pops.
**Reference:** `sprig-sleep`

## 6. Watering (water tracker)
**File:** `anim-water` · 400 × 400 · 2 seconds · plays once
**Where:** each time you tap "+1 glass".
> A small blue watering can tilts in from the top left and pours a short stream of water drops into the seedling's pot. The seedling closes its eyes happily, its leaves perk up, and a tiny sparkle appears.
**Reference:** `sprig-wave`

## 7. Treat unlocked
**File:** `anim-treat` · 560 × 420 · 2.5 seconds · plays once
**Where:** the moment you earn a treat meal.
> A plate with a pizza slice and a small cupcake slides in. A ribbon award badge spins once and lands beside it. The seedling pops up from behind the plate cheering, and a few confetti pieces fall.
**Reference:** `treat`

## 8. Growth stages (for a "Sprig grows with you" feature)
Six **still** images, not videos, 512 × 512 each, transparent or magenta background, in the same pot and style. Sprig would grow one stage with each level you reach, and I'd animate the change between stages with code.
> Use this base for all six, changing only the stage: "The same terracotta pot and cute seedling character as the reference, shown at growth stage: [STAGE]. Same camera angle and size of pot in every image."

1. `grow-1-seed`: just soil with a tiny seed peeking out and a small sparkle
2. `grow-2-sprout`: a tiny sprout with two small leaves and a sleepy happy face
3. `grow-3-sprig`: Sprig as in the reference, smiling
4. `grow-4-leafy`: Sprig a little taller with four leaves and a proud smile
5. `grow-5-bud`: Sprig with a small flower bud on top and an excited face
6. `grow-6-bloom`: Sprig with a fully bloomed persimmon-orange flower on top, glowing and joyful

## 9. Home header layers (gentle moving sunrise)
Five **still** layers, each 1600 × 600, transparent except the sky. I stack them and move them slowly with code for a calm living background.
1. `hero-sky`: just the warm sunrise sky gradient, with no hills and no sun
2. `hero-sun`: just the glowing sun with its soft halo, at the upper right
3. `hero-hills-back`: only the farthest soft peach hills
4. `hero-hills-front`: only the nearest persimmon and orange hills, plus small bushes
5. `hero-leaves`: only 4 or 5 small drifting leaves and sparkles, scattered
> Match the colors and style of the existing `hero-bg` image exactly. Each layer contains only the listed elements.

---

## Already added with code in version 6.0
- **Page changes:** a soft fade-and-slide when you switch pages, and the quick-add sheet slides up.
- **Sprig:** gently bobs on cards. The workout-done Sprig pops in with confetti falling.
- **Rings and badges:** the Today rings sweep in on load, and new badges pop in.
- **Reduced motion:** all motion turns off automatically if your phone's "reduce motion" setting is on.

Send the finished animations back in a zip, named as above, and I'll put them into the app.
