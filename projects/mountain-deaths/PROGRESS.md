# Build progress
- Voice: `full/voice/full.mp3` (373.8 s, one file, pauses kept). Plates: `plates/raw0-5`.
- Part 1 = 0–54.3 s: `engine/scenes/mtn_p1.ts` + `audio/mtn_p1_sfx.py`. Sent to the user 2026-12-22 for approval of poses/motion; do NOT start the rest until he approves.
- New modules: `engine/volcano.ts` (`drawVolcano`), `engine/flyer.ts` (prone wingsuit flyer, snow/dust puffs, motion-blurred plates, impact star, x-ray pelvis).
- Next: 54 s onward, starting with Sutton's impact. User: injuries shown clearly (bones, torn limbs) where they are on record.
- Render part 1: `cd engine && npx tsx render.ts mtn_p1.ts ../projects/mountain-deaths/plates ../projects/mountain-deaths/test/standin out.mp4 "" ../projects/mountain-deaths/full/voice/env.json`
