# They Blew Up a Dead Whale and It Went Too Far: build notes (2027-01-02)

- Voice: `voice/full.mp3` (507.25 s, Young Jamal, one whole file, untouched). Word times `voice/words.json`, sentences `voice/lines.txt`, mouth `voice/env.json`.
- Scenes: `engine/scenes/whale_p1.ts` (parts 1-4), `whale_p2.ts` (5-8), `whale_p3.ts` (9-12), `whale_p4.ts` (13-16), joined by `whale_full.ts` (DURATION 507.9). Shot helpers `engine/whale_sc.ts`, props and cast `engine/whale_kit.ts`, check sheets `engine/kit_sheet.ts`.
- Backgrounds: 22 photoreal plates from Higgsfield (`plates/raw0..raw21.jpg`), no people.
- Gauge in the corner instead of the volcano: NORMAL, WEIRD, BAD IDEA, TOO FAR. It breaks when the last piece lands.
- Sound: `audio/sfx_kit.py` (shared helpers) + `audio/whale_sfx.py`. The effects are ~18 dB under the voice while he speaks; no music bed.
- Render: `cd engine && RANGE=a,b npx tsx render.ts whale_full.ts ../projects/exploding-whale/plates <standin> out.mp4 "" ../projects/exploding-whale/voice/env.json`, chunks on whole seconds, then concat and mux with the mix. Don't run the mix and a render at the same time (memory).
- Thumbnails: `engine/thumb_whale.ts` (A: giant piece over the town, B: meteor shower), 1280x720 JPG, ~200 KB.
- Facts behind the pictures: nobody on record pushed or towed the whale, so those gags are done by our mascot. The slab on the car is drawn near its real size (about three feet); the whale is always shown whole or as clean "rubber" pieces, no gore.
- The opening, title, thumbnail, cards and chapters don't mention the car.
