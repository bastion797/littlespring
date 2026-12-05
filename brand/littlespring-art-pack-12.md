# Littlespring art pack 12: Sprig's bedtime (3 animations)

Right now Sprig uses his older sleep animation in the garden at night. These three give him a proper evening routine that matches Dewey's nightcap naps. The app already switches the garden to sleeping at your bedtime; when these arrive:

- **`yawn`** plays during your wind-down time, before bedtime
- **`sleep-night`** loops from bedtime until 6 AM, replacing the current one
- **`sleep-talk`** plays when you tap him at night: he half-wakes, mumbles, and dozes off again

**Attach as style references every time:**
- `anim-idle-poster.webp` (stubby Sprig, his current look)
- `anim-sleep-poster.webp` (his current sleep pose)
- a frame of Dewey's `talk-sleepy` (so the nightcaps match)
- the previous frame you made

---

## Paste into every prompt

> **Sprig:** the small, stubby seedling in a terracotta pot from the attached reference, in the same storybook style: thick warm dark-brown outline, soft painted shading, gentle highlights. A round pale-green bean-shaped body with rosy cheeks and a small smile, two leaves on top, two tiny stubby arms, sitting in a terracotta pot. Simple and bold enough to read at 60 px wide. No text except a tiny "z" where asked.
>
> **Frames:** separate numbered frames, 1024 × 1024 px, flat #FF00FF magenta background with no shadow. The pot is 280 px wide, its bottom at y = 980, centered at x = 512, exactly like the reference. Keep Sprig's size, position, colors and lighting **identical in every frame**; only the face, leaves, arms and nightcap move. The last frame leads smoothly back into frame 1 if it loops.

Name the files `<animation>-01.png` and so on, and zip each animation in a folder with its name.

---

## The 3 animations

| Folder | Frames | Loops? | Prompt (after the block above) |
|---|---|---|---|
| `yawn` | 12 | yes | Evening wind-down. Sprig is drowsy: eyelids heavy and half-closed, leaves drooping a little. Frames 3–6 he stretches both arms up and gives a big round yawn, frames 7–9 he rubs one eye with a stubby arm, frames 10–12 he settles back, blinking slowly. Warm, cozy, not sad. |
| `sleep-night` | 16 | yes | Fast asleep for the night. He wears a soft striped nightcap in cream and sage green with a little pom-pom, the same style as Dewey's, and a tiny knitted cream blanket is tucked over the rim of the pot up to his chin. Eyes closed in peaceful curves, a slight smile. He breathes slowly: his body rises and falls about 8 px over the loop, and his two leaves fold down like they're resting. A tiny "z" drifts up from beside his head on frames 6–12 and fades. Frame 16 matches frame 1. |
| `sleep-talk` | 12 | no | Starts exactly like frame 1 of `sleep-night`. Frames 2–4 one eye opens halfway, frames 5–8 he mumbles something sleepily with small lazy mouth shapes and a little wave of one stubby arm from under the blanket, frames 9–11 the eye droops closed, frame 12 matches frame 1 of `sleep-night` so he drifts straight back to sleep. |

## Sending them back

Zip the 3 folders together, for example `littlespring-pack-12.zip`, and send it. The frames are color-matched automatically so they don't flicker.

---

## Bonus still: vacation screen

Shown full screen when Vacation mode is on ("Enjoy your break!"). Until it arrives, the app uses the reading-nook picture of Sprig and Dewey.

**`stills/vacation.png` (1800 × 1200, magenta background, a rounded cloud-shaped scene like `buddy-and-sprig`)**

> [Sprig block above] Sprig and the bookworm from the attached references on a cozy little vacation: a sunny beach cove with gentle turquoise water and a striped umbrella. Sprig sits in his pot on a tiny beach towel wearing small round sunglasses, holding a little drink with a paper umbrella. The bookworm lounges on his floating leaf like a pool float, reading a paperback, wearing a tiny sun hat over his round glasses. A small suitcase with travel stickers sits in the sand nearby. Warm golden afternoon light, soft painted storybook style, thick warm dark-brown outlines. The scene is shaped like a soft rounded cloud with magenta #FF00FF around it, no text.

Put it in a `stills` folder in the zip, together with the 3 animations.
