# Thumbnails for the long ranking videos

Studied 2026-12-27 from 13 thumbnails the user sent (all 1M+ views; private study material, never committed or named).
We take the technique, never a picture: heroes, poses and injuries are ours and come from the video.

## What all 13 have in common (measured at 1280x720)
- White background, 40-53 % of the picture stays pure white. No scenery, arrows, frames or logos.
- Two heroes (three at most), chest up, cut by the bottom edge, one per half. Head about 25-30 % of the width.
- One or two words per hero: black hand-cut caps, about 80-95 px tall, over the hero's head. A word names the event, not the person.
- Red is 11-26 % of the picture, on the injury only. Clothes are one saturated colour that contrasts with blood (blue, yellow, green, orange).
- The face carries it: two huge bloodshot eyes of different size, pinpoint pupils, open mouth with separate teeth.
- One injury idea per hero, readable at phone size, plus the object that did it.
- "Realism" = a thick clean ink line around airbrushed shadows inside: soft red at the wound, muscle fibres, wet highlights, fine spatter.

## Our version (`engine/gore.ts`, `engine/thumb*.ts`)
- Our cast: bean heads, open helmets with a stripe, ink-dot hands, thick ink outlines. This is the channel's signature.
- The suit may change colour for the thumbnail so blood and bone stand out (user, 2026-12-27).
- Order of a wound from outside in: torn cloth, skin rim, fat, muscle, bone, then nerve and vessels on top.
- What is torn off still hangs on a nerve, as in the animation.
- Check at 336x189 and 168x94 px. If the wound does not read there, make it bigger, not more detailed.
- Render: `cd engine && npx tsx thumb.ts <outDir> [A B C]` (2560x1440 PNG); deliver 1920x1080 JPG.
