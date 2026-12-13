# Pipeline

1. **Brief** from the user: topic, entries, order, references. Study references privately (structure, pace, delivery); notes go to docs/REFERENCE_NOTES.md, never the material itself.
2. **Research** each entry; keep a sourced fact list in the project's SCRIPT.md. Drop anything unverified.
3. **Script**: ~1,150–1,250 words for ~6 min at our voice's pace (3.5 words/s measured for the usual voice). Parts = scenes. ElevenLabs v4 tagged version below it. The user approves.
4. **Voice**: the user generates and sends it; pauses are kept as recorded. Word timings from offline speech-to-text, hand-fixed.
5. **Look test**: a short piece of the script built with everything (backgrounds, cast, host, meter, title card, an injury beat, SFX) for approval.
6. **Backgrounds**: Higgsfield stills (gpt_image_2_6, 16:9, 2k, high: ~2.75 credits each), no people, no text, no logos; max 4 jobs at once. Vehicles as transparent cut-outs (`background: transparent`). Downloading the results needs the domain `d8j0ntlcm91z4.cloudfront.net` in the session's allowed domains (claude.ai → Settings → Capabilities); without it the plates can only be viewed, so `engine/standin.ts` draws temporary stand-ins with the same names and layouts. Real plates go to `projects/<name>/<part>/bg/rawN.png` and win over stand-ins automatically.
7. **Build** with `engine/` (Node + @napi-rs/canvas, see docs/ENGINE.md): plates + camera, the Shorts `toon.ts` cast on top (on twos), overlays (meter, title cards, date stamps), FX. ~18 fps at 1080p on 2 cores, so a 6-min video renders in ~10 min (no headless browser).
8. **Render** 1920x1080 30 fps; **QA** on contact sheets; **mix** voice + SFX with `audio/` (our own numpy synthesis, ducked under the voice envelope, the voice untouched); deliver.
