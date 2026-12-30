# The volcano pain meter (user design, 2026-12-21)

Replaces the mountain-peak gauge of the look test. Our own design; never the reference's meter.

## Idea
A small cartoon volcano in the top-left corner shows how painful the current entry is. It starts **asleep** and ends,
on the worst entry, in a **constant red eruption with lava spilling out**, nonstop, for the whole entry.

## Placement and size
- Top-left, about 230 x 200 px at 1920x1080 (with its label), 40 px from the edges. Same spot in every shot.
- Drawn in the cast style: flat colours, plum ink outline (INK `#241726`), a white halo (~8 px) so it reads on any plate.
- It has a simple face (closed sleepy eyes → open eyes → wide eyes): it is a character in our cartoon world. Drop the face if the user prefers a plain volcano.
- A short label under it in Archivo Black: PAINFUL / HORRIFYING / NIGHTMARE (none while asleep).

## States
| State | When | Body | Crater | Motion | Sound |
|---|---|---|---|---|---|
| 0 Asleep | hook, intro | grey-brown rock, cool | closed, a thin wisp | slow breathing scale (±2 %), eyes shut | none (one low rumble when the hook says "worse") |
| 1 Awake — PAINFUL | entry #3 | same rock, warmer rim light | grey smoke puffs every ~1.5 s | eyes open, small shudder on each puff | soft rumble on the title card |
| 2 Rumbling — HORRIFYING | entry #2 | glowing orange cracks down the sides | lava bubbling at the rim, ash cloud | constant tremble, bigger shake on the impact | rumble + lava bubbling stinger |
| 3 Erupting — NIGHTMARE | entry #1 | red-hot, cracks bright | **constant eruption**: lava fountain, lava pouring down all sides, glowing rocks flying, smoke column | never stops for the whole entry, jolts on the worst beat | eruption boom on the title card, lava hiss bed (quiet, under the voice) |
| back to sleep | the very last line (no separate outro) | cools down fast | last puff | eyes close | — |

## Rules
- The state changes **on the title card** of each entry (with a pop: scale 1.0 → 1.18 → 1.0 over ~0.3 s) and stays for the whole entry.
- On each injury beat the volcano jolts (shake 10–14 px, decaying over ~0.6 s) in its current state.
- In the hook it may flash ahead to the eruption for a split second on "they only get worse", then fall back asleep.
- It is hidden only on full-black frames and title-card blackouts.
- Never more than one meter on screen; no numbers on it.

## Build notes (engine)
- To build in `engine/lib.ts` as `drawVolcano(g, state, t, pop, shake)`, replacing `drawMeter`.
- Lava = flat orange/red ribbons with a lighter core, animated along the slope paths; rocks = small ink-outlined blobs on ballistic paths, seeded so they never repeat in a visible loop; smoke = soft grey ink-outlined puffs that grow and fade.
- Animate the volcano on twos like the cast; the lava flow and smoke may move every frame.
