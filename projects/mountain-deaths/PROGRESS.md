# Build progress
- Voice: `full/voice/full.mp3` (373.8 s, one file, pauses kept); phrase times in `full/voice/lines.txt`. Plates: `plates/raw0-5`.
- Part 1 (0–54 s) approved by the user 2026-12-22/23. Whole video built 2026-12-23: 375 s.
- Scenes: `engine/scenes/mtn_full.ts` (timeline + volcano meter) joins `mtn_p1` (hook, Sutton start), `mtn_p2` (54–105 impact, investigation), `mtn_p3` (105–202 Balet), `mtn_p4` (202–342 aside, Reinstadler), `mtn_p5` (342–375 outro). Props: `engine/props.ts`.
- Sound: `audio/mtn_full_sfx.py <v48.wav> <env.json> <out.wav>` (needs v48.wav = full.mp3 decoded at 48 kHz).
- Render one chunk: `cd engine && RANGE=0,47 npx tsx render.ts mtn_full.ts ../projects/mountain-deaths/plates ../projects/mountain-deaths/test/standin_none out.mp4 "" ../projects/mountain-deaths/full/voice/env.json` (chunk edges on whole seconds, then ffmpeg concat).
- Waiting for plates: raw6 rock ridge, raw7 operating room, raw8 couloir, raw9 avalanche debris, raw10 start hut (Higgsfield jobs 0396e168, 6d9b60e6, 90f04f5b, 4f9f3937, 9f209da5; download domain blocked). Drop the files into `plates/` and the scenes pick them up by themselves; re-check figure positions. Until then: ridge = crop of raw4, couloir/start = raw1/raw2, debris = drawn snow over raw1, operating room = drawn.
- Accuracy: Balet wears a helmet on the mountain, and no blood or wounds are shown on her (injuries never published). Sutton: unrecognisable. Reinstadler: split pelvis, torn vessels, leg almost off.
