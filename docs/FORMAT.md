# Long-form format (v1, 2026-12-21)

The full working rules live in `skill/SKILL.md`; this page is the short version.

## What a video is
- 16:9, 1920x1080, ~6 min, a ranked list of 3 true stories (worst last), told by one narrator voice.
- We say "incidents", never "deaths" (title, hook, host). The hook names what hit them or what they went through, never that they died.
- Order inside a video: a hook that names the injuries in the first seconds → entry #3 → #2 → a short sincere aside ("don't look up the real footage") → #1 → ending of 1-2 sentences that grows out of the last story, no separate outro (user rule, 2026-12-30).
- Delivery is copied from the reference ranking video (devices, not sentences): see `skill/SKILL.md` → Script.
- Every fact is researched and sourced before the script; nothing from a reference video is reused unverified.

## Look
- **Locations are realistic** (photoreal generated stills from Higgsfield, 16:9, no real people, no real photos of the victims).
- **Characters and their injuries are cartoon:** our own flat 2D bean-head cast from the shorts (`toon.ts`: superellipse heads, bean torsos, single-stroke limbs, ink-dot hands, plum ink outline, expressive eyes), composited over the photos with a soft contact shadow and a slight colour match to the photo's light.
- **Vehicles and big props** (helicopter, gondola, stretcher) are realistic cut-outs like the backgrounds; small held props are drawn.
- **The host:** our own narrator mascot on a clean off-white paper screen between scenes and for explainers; reacts with face and body (wince, shrug, deadpan stare). Never a copy of the reference's mascot.
- **The pain meter is a volcano** (user, 2026-12-21), top-left for the whole video: asleep during the hook, wakes and smokes at #3, glows with bubbling lava at #2, and at #1 erupts nonstop, red-hot, lava spilling down its sides. A short label under it (PAINFUL / HORRIFYING / NIGHTMARE). Spec: `skill/references/VOLCANO_METER.md`.
- **Title cards:** the entry number slams in big over a darkened frame of the coming location, with the entry's name under it ("THE SAFETY NET INCIDENT"), ~1.5 s.

## Injuries (user rule, 2026-12-21: accuracy is the point of the channel)
- Show exactly the injury that happened, as it is on record: a leg torn off is shown torn off; part of a head gone is shown gone, with what was left. Clear and correct, never savoured.
- Never invent an injury the record doesn't have. If the record only says "unrecognisable" or "died of injuries", show that outcome without made-up anatomy.
- Cartoon look: flat dark-red blood with one highlight, ink outlines, clean shapes; one clear 1–2 s read, then cut to the consequence.
- The hook names the injuries in words; its pictures cut a frame before them (ad safety). Full injuries from the first entry on.
- Every script carries an injury table: what is on record → what we show. It is approved with the script.
Spec: `skill/references/INJURY_ACCURACY.md`.

## Motion and editing
- Characters are posed key to key (whole-body poses), held drawings with life, cycles on twos (12 drawings/s); the camera moves continuously over the photo (slow push/pan, parallax from 2–3 layers cut out of the still), plus weather/atmosphere (snow, wind, cloud, rotor wash).
- Hard cuts on voice beats, shots of 2–6 s; punch-in zooms on key words, freeze-frames on punchlines and reveals. No transitions except the title-card slam.
- Pace follows the narration as recorded (pauses kept, never trimmed).

## Sound
- The narration has priority and is never touched. SFX sit clearly UNDER it (user rule, 2026-12-21: in the look test they covered the narration): ~18 dB below the voice while it speaks, peaks at least 6 dB under the voice peak; louder only in pauses and on impacts. `audio/mix_long.py` enforces it.
- Risers into title cards and impacts, reverse cymbals, drones and heartbeats in build-ups; short composed melodic stingers (title cards, tiers, last line) are welcome.
- Music bed: decided with the user.
Spec: `skill/references/SOUND.md`.
