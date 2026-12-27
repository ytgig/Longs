# Build progress
- Voice: `full/voice/full.mp3` (373.8 s, one file, pauses kept); phrase times in `full/voice/lines.txt`. Plates: `plates/raw0-5`.
- Part 1 (0–54 s) approved by the user 2026-12-22/23. Whole video built 2026-12-23: 375 s.
- Scenes: `engine/scenes/mtn_full.ts` (timeline + volcano meter) joins `mtn_p1` (hook, Sutton start), `mtn_p2` (54–105 impact, investigation), `mtn_p3` (105–202 Balet), `mtn_p4` (202–342 aside, Reinstadler), `mtn_p5` (342–375 outro). Props: `engine/props.ts`.
- Sound: `audio/mtn_full_sfx.py <v48.wav> <env.json> <out.wav>` (needs v48.wav = full.mp3 decoded at 48 kHz).
- Render one chunk: `cd engine && RANGE=0,47 npx tsx render.ts mtn_full.ts ../projects/mountain-deaths/plates ../projects/mountain-deaths/test/standin_none out.mp4 "" ../projects/mountain-deaths/full/voice/env.json` (chunk edges on whole seconds, then ffmpeg concat).
- v2 (2026-12-25, user's list of fixes): extras pinned to the head (`onHead`), open-face helmets, new places for everything before the incidents (raw11 fjord, raw12 Dolomites, raw13 lake, raw14 snow bowl, raw15 summit, raw16 podium village, raw17 forest, raw18 glacier course, raw19 night slalom, raw20 spring slope, raw21 misty forest), raw7 operating room, raw9 debris, raw10 start hut; `plates/unused` = ridge and couloir (kept out: the user is happy with the incident places). Marks after every hit on Balet (`hurt`, `FALLHITS`, `HITANG` in props.ts), coffee sip, host stays on the roof, DUN on title cards.
- `engine/charsheet.ts` draws the three character sheets and both thumbnails into `sheets/`.
- Accuracy: Balet wears a helmet on the mountain, and carries only general marks (scrapes, cuts, bruises, torn clothes): her injury list was never published and the narration says so. Sutton: unrecognisable. Reinstadler: split pelvis, torn vessels, leg almost off.

- 2026-12-27: thumbnails v2 (`engine/thumb.ts`): 1 skiing + wingsuit (main), 2 skiing + snowboarding, 3 no face. Rules in `skill/references/THUMBNAILS.md`.
- 2026-12-27: thumbnail D (`sheets/thumbnail_skiing_wingsuit.jpg`, 1280x720, 358 KB): split pelvis, rolled-flat pilot.
- 2026-12-27: chosen thumbnail = E (`sheets/thumbnail_skiing_wingsuit.jpg`): split pelvis + the upright wingsuit pilot; the flat one (D) was rejected.
