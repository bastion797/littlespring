# Sprig's growth stages: idle animations

As you level up, Sprig grows: **Seed (level 1) → Sprout (2) → Sprig (3) → Leafy (5) → Budding (8) → In bloom (12)**. The app already shows each stage's still picture on Home and in the garden. These prompts make each stage **move** the way Sprig does now: breathing, swaying, blinking.

## What to upload with each prompt
- **The stage picture:** from `references/` (for example `grow-4-leafy.png`). This is the look to keep exactly.
- **The motion:** `references/MOTION-sprig-idle-current.png`, which shows Sprig's current idle animation.

## Format (same as Sprig's other animations)
- Separate numbered frames, **1024 × 1024**, flat magenta **#FF00FF** background, 16 frames, a seamless loop. An MP4 works too.
- The pot stays in the same place as in the reference picture: bottom of the pot near y = 980, centered.
- Put each stage in its own folder, named exactly: `idle-seed/`, `idle-sprout/`, `idle-leafy/`, `idle-bud/` and `idle-bloom/`.

**Every prompt ends with this:**
> Gentle, smooth, slow motion, no camera movement, no zoom, flat 2D cozy storybook sticker style matching the reference image exactly, same character design, colors and cocoa-brown outline, the pot stays still, solid flat magenta #FF00FF background, no text, no shadows on the background, seamless 16-frame loop.

## idle-seed
> The tiny seed character peeks out of the soil in its terracotta pot, as in the reference. It wiggles gently side to side, blinks once and gives a sleepy little smile, and the small sparkle above it twinkles. The pot stays still.

## idle-sprout
> The little green sprout with two small round leaves (as in the reference) sways softly as if in a breeze. Its leaves bob up and down out of step with each other. The pot stays still.

## idle-leafy
> The round leafy seedling character, with big broad leaves (as in the reference), breathes gently: its body rises and squashes slightly, its big leaves sway and flutter a little, it blinks once and its little arms wave slightly. The pot stays still.

## idle-bud
> The seedling character with a pink flower bud on top (as in the reference) breathes gently: its body rises and squashes slightly, its leaves sway and the bud nods softly. It blinks once and smiles. The pot stays still.

## idle-bloom
> The happy seedling character with a big pink five-petal flower on top (as in the reference) breathes gently and sways. The flower's petals flutter a little, the sparkles around it twinkle on and off, and it blinks once with a big smile. The pot stays still.

## Send back
Zip the five folders together and send the zip. I build them into the app, and each stage starts moving straight away.
