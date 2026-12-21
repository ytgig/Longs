---
name: "cartoon-3d-short"
description: "Make the 35-50 s animated lead-up of a vertical short in the \"2D characters in a colourful 3D world\" style (flat bean-head cartoon cards with ink outlines, painted 3D world with black ink lines, saturated sky, depth-of-field backgrounds, gliding cameras, synthesized SFX under the user's voice), rendered with three.js inside Remotion. The user sends an original real clip (the payoff he cuts in himself on the music drop), we write the lead-up script and cast from it, then animate to his voice parts. Proven on \"The Bridge That Fell for a Song\" (2026-10-31) and the Shibuya short. Use when the user sends an original clip or payoff video and wants a cartoon lead-up for it, asks for another video \"like the bridge video\" or \"like the Shibuya short\", \"in that cartoon 3D style\", a story short with cartoon characters in 3D, or says \"use the cartoon short skill\"."
---

# Cartoon 3D story short (three.js + Remotion)

Proven example: **The Bridge That Fell for a Song**. It is an original 67 s short about the 1831 Broughton bridge and 74 soldiers marching in step.
- Code: `src/videos/bridge/` of your Remotion project (composition `BridgeShort`, 1080x1920, 30 fps).
- Script, voice and sound: `~/bridge-short/`.
- Style research: `references/`.

The style reference is a channel studied privately (`references/`: STYLE_BIBLE.md, reports/*.md, frames/).
- Those videos are private study material. Never upload, publish or send them.
- Never copy their scripts, characters or shots. Story, characters and voice are always OUR OWN.
- Never say the channel's name in a voice-over or description.
- The user's **original clip** is a different thing: it is his payoff footage, and our characters do copy its people's look (see **Cast rules**).

## How we work with the user
Every short is built around an **original clip**: a real video the user cuts in at the end, on the music drop. Our animation is the lead-up to that payoff, so the story, the hook and every beat are built backwards from the clip.

What we make: the animation, timed to the user's voice, with synthesized SFX under it. What the user adds himself in his edit: the original clip, the music and its drop, and captions. Never add music, captions or the clip.

**Length:** the animation alone (without the clip) is 35-50 s, ideally 40-45 s, whatever the length of the original clip. The story is built to fit that time, not to the clip.

The work runs in four stages:
1. **Clip and brief → script and cast.** The user sends the original clip and roughly says what animation he wants. Study the clip, write the lead-up script, and decide the cast: who is NPC and who is non-NPC, and how each one looks. Send the script and cast to the user, then stop and revise until he approves.
2. **Key images, voice parts (and sometimes character sheets).** After the script is approved, make 5-10 preview images in our animation style with the Higgsfield connector: main characters, locations, key moments, and the clip's objects turned into our style. Show them to the user and revise until he approves. These previews are all Higgsfield is used for: every frame of the animation itself is made by our own pipeline. Meanwhile he generates the voice and sends it in parts, one per scene, so the shots can be fitted to each part. He may also send a character sheet showing exactly how a character should look.
3. **Go.** When he approves the key images and gives the go, build the whole animation yourself in the three.js pipeline, strictly following what he approved, without further questions.
4. **Zero-defect check.** Before sending anything, run the full **Final QA** and fix everything it finds. The user must never be the one who finds a glitch.

User rules that apply:
- Animation length 35-50 s, ideally 40-45 s, counting the animation only.
- The script is always smooth: it reads like one long sentence, held together by linking words.
- Every script comes with a full version tagged for ElevenLabs v4, placed right below it.
- No captions or labels in the video (the user adds captions himself).
- English only.
- The voice is the user's: never generate, re-voice, pitch or EQ it. It is always the priority in the mix.
- Sound we deliver: voice + SFX only, with SFX that never cover the voice. No music.
- Jokes are researched real facts when the story has real facts behind it.
- Final export 2K vertical at 60 fps: 1440x2560, `--scale 1.3333`. Timing is still authored in 30 fps frames (see **60 fps rendering**).
- Opus max verifies every check.
- Save after every step.
- "Just do it" once the user approves the key images and gives the go (stage 3).
- Design, light, locations, props and characters match the reference videos, studied at 30 fps. Backgrounds are very detailed (see **Quality bar**).
- No animation before the user approves the Higgsfield key images. Higgsfield makes only those 5-10 previews; every animation frame is ours.
- Never send a video before the Final QA finds zero glitches: no clipping, no missing hand dots, no moment where a character reads as a flat picture, no lags, no drop in style or quality (see **Final QA**).
- Faces stay on skin: brows and eyes are never at hair level (see **Cast rules**).
- **Arms never on top of sleeves** (user rule, 2026-11-29). An arm must never be drawn over a T-shirt, shirt or jacket sleeve: a sleeve always covers the top of its arm. By default, tees get no separate sleeve shapes at all (the toon `sleeves` option drew short sleeves under the arm strokes, and the whole goldfish short had to be re-rendered without them). Check this in the first head-and-body check stills, before any shot is rendered.
- Every cast member is either an NPC or a non-NPC, designed accordingly (see **Cast rules**).
- Build it right the first time. The surströmming short ("Straight Face", 2026-11-11) took 7 verifier rounds and about two days, almost all of it construction bugs. Run the **Build-right checklist** on every interaction and prop before the first full render, so the verifier only finds look issues.
- The payoff lives only in the clip, in the last seconds. Nothing before the cut answers the video's one question or narrows it down. No question is ever put to the viewer; the comments come from the story itself (see **Retention rules**).
- **The first frame hooks** (2026-11-16). From the very first frame the viewer sees something gripping: the hero in action, or the strange thing the hook line talks about. Never open on an empty place, a wall or a slow glide over scenery. The sandwich short opened on an empty wall for 1-2 s, and the user rejected it (see step 5).
- **The video opens with real frames, and our animation continues them** (user rules, 2026-12-02 and 2026-12-04). The user puts real frames from the original clip (or a real compilation) over the start of the video. When they sit over our first shot as a window smaller than the frame, our first shot builds the edges around them as a seamless continuation of that exact place: the same camera angle, lens and horizon, the same road, kerbs, buildings, trees, lights and people running out of the real frame's edges, the same time of day, colours and camera motion. The real picture must read as part of the cartoon world, not as a box pasted on top. Ask which frames he will use and where and how big he will place them, and prove it with a composite still before rendering (see **The real frames at the opening** in step 5).
- **The script structure** (user rule, 2026-11-23; replaces the 2026-11-18 hook formula). Every script follows the user's 6 parts, modelled on the bush short:
  1. the hook: the heroes' everyday thing, then "but not one of them expected…", which names the flip;
  2. "And that's crazy, because…": why the flip seems impossible;
  3. "So…": their routine works;
  4. "But one…": the one who breaks the pattern, with an ironic motive;
  5. "So she…": the effort to get there;
  6. "And when…": the hand-off.
  See **The script structure** in step 2. It is mandatory for every new script.
- **Checks are much faster** (2026-11-16). The bar stays zero defects, but QA takes hours, not days. The sandwich short spent about 13 verifier rounds on QA (2026-11-13..15), and rounds 7-11 each found a single new defect. Follow **Fast QA** in the **Final QA**.
- **Every fix is much faster** (2026-11-16). A fix is proven in stills before anything is rendered, and a fix that fails twice changes approach. Follow **Fast fixes**.

## Pipeline
1. **Study the original clip** (stage 1). Do this before writing a word of the script.
   - Go through it at 30 fps, every frame (contact sheets of 60 frames = 2 s each), and listen to the sound.
   - **The main hero** and anyone else who matters: each garment and its colour (sample hex values from a well-lit frame), skin colour (hex), hair or headwear, build, and anything they hold.
   - **The place, time of day and light**, so the animated world leads into the clip's world.
   - **The payoff:** what happens, and what the viewer must expect just before it for the payoff to land.
   - **Payoff audit** (used by the **Retention rules**). Write it into `SCRIPT.md`:
     - **The decisive moment:** the exact time and frame where the answer becomes visible.
     - **The payoff type:** an instant visual reveal (Shibuya: he is huge), a reaction (a face), or an outcome (the block breaks and he gets up).
     - **The payoff property:** the one visible thing that answers the question (his size, the kid's eyes, the empty boot), and how big it is in the frame. If it is under about 10 % of the frame height at phone size, plan a crop or zoom for the user's edit, or build the story on something the clip shows big. Halloween promised the kid's eyes, but in the clip they are about 15x7 px.
     - **A claim list:** what the clip literally shows (where people stand, what is visible, what is said). Every claim in the script is checked against it.
     - **The clip edit window:**
       - cut in 0.3-0.7 s before the decisive moment;
       - cut out 1-2 s after the reaction peaks;
       - the frames that are safe for a cold open: place and people only, nothing that hints at the payoff.
   - If the clip has a real story behind it (who, where, when), research it. The jokes are still researched real facts.
   - Write all of this at the top of `SCRIPT.md`.
2. **Script and cast** (stage 1). The animation is the lead-up and the clip is the payoff, so build the script backwards from the clip.
   - **Length first:** 35-50 s of animation, ideally 40-45 s, including the short tail at the end. At ~3.7 words/s that is about 150-165 words, and 130-185 words at most. Count the words before sending and tell the user the estimated length.
   - The clip's length doesn't change the budget. A long or busy clip doesn't earn a longer story: pick the one thread that leads to the payoff and cut the rest. A short clip doesn't make the story shorter.
   - **One question first.** Before writing, state in one line the single question the viewer will carry to the end. Check that only the clip can answer it, in its first 1-2 seconds. Shibuya's question was "why did nobody dare to touch him?", and the answer (he is huge) is visible in the first frame of the clip.
   - Beats, in order:
     - **The script structure: the user's 6 parts** (mandatory, 2026-11-23; replaces the 2026-11-18 hook formula below). Model: the bush short (a NYC bushman who scares people, and one woman who scares him back).
       1. **Hook: the heroes' everyday thing, then the flip.** Say what the heroes always do to others. Then "but not one of them expected…", naming the role flip in general words.
          - "New York has men whose hobby is dressing up as bushes to scare people, but not one of them expected to become a target himself."
          - The hook may say outright that the tables turn. The clip shows how and by whom. Never describe the concrete payoff action: the nailbed hook narrated the whole stunt, so the clip had nothing new to show.
          - The hook may end with a full stop. It is the one hard stop the script allows.
       2. **"And that's crazy, because…": why the flip seems impossible.** Show how good the heroes are at what they do, so the flip feels unlikely and the stakes go up. A researched fact that makes them look even better fits here.
          - "And that's crazy, because these bushes are insanely sneaky and blend right into the street."
       3. **"So…": their routine works.** Who falls for it every day, and the proof, in 1-3 quick, escalating victims.
          - "So anyone busy with their phone or their coffee ends up screaming in the bushmen's next reel."
       4. **"But one…": the one who breaks the pattern,** with a motive phrased as an ironic riddle.
          - "But one lady loved their work so much that she decided to give them a present they'd never forget."
       5. **"So she…": the effort to get there.** A short quest or build-up that raises the tension and stays in the story's world.
          - "So she searched every street in New York, poking every hedge and every flower bed she passed."
       6. **"And when…": the hand-off.** Stop right before the moment, on a rising cue that points the viewer's eyes at the spot where the answer appears, so they find it in the clip's first second.
          - "And when she finally found the right one, the smile on her face grew wider and wider…"
          - Avoid a generic tease like "it's time to see who was right".
          - The animation never shows or tells the payoff itself, because that is the clip's job.
       - **Every part raises the stakes** and stays in the main situation and place. A line that explains how the payoff works is not escalation (see **Retention rules**).
       - **When nobody turns the tables** (a train, the weather, a machine), part 4 is whatever breaks the routine, and part 5 is how it closes in.
     - **Earlier formula (2026-11-18), for reference only.** A 3-part hook made of an everyday fact, the hero tied to it, and a riddle. Then "Most of them do it to…, but he did it to…".
       - Train: "In India people jump onto moving trains every day, and this guy was no exception, until the day the train won. Most of them do it to grab a seat, but he did it to dodge the fare."
       - Kenya: "In Kenya, drivers dodge traffic on old dirt roads through the bush every day, and this American couple was no exception, until the day somebody was waiting for them on one. Most do it to save an hour, but these two did it to reach a video shoot for their gym…"
   - **Smooth, like one sentence.** The camera glides almost without cuts, so the narration has to glide too. A hard full stop followed by a fresh start sounds like a cut the picture doesn't have. Chain the beats with linking words: and, but, so, then, until, which, because, while, except. Use few or no full stops, and if one is needed, open the next line with a linking word so the voice doesn't reset. Keep each clause short so the long chain stays easy to follow. Read it aloud: it should run from the hook to the hand-off in one breath of thought.
   - Tools that worked and still fit:
     - A warning sign the hero ignores: "a total stranger ran it back to him, like a sign that he'd better stay put. But he ignored it" (train); "passed two armed cops on foot, like a sign to turn back, but they drove on" (Kenya).
     - "Which was lucky for him, except…": a stroke of luck, cancelled at once by a new problem (train: "except our guy's hands were full").
     - A deadpan double line ("Luckily ..., but unluckily ..."), as long as the "unluckily" half reopens the doubt.
     - An everyday analogy for how big, bad or crowded something is.
     - Never an analogy or explainer for the mechanism that decides the payoff. The nailbed and Halloween scripts spent about half their words on "why it's safe", and the clip became a confirmation instead of a payoff.
   - Never describe on screen what the viewer already sees.
   - Before sending the script, run the **Script retention check** (see **Retention rules**), including the blind guess.
   - Split the narration into numbered parts, one per scene. The user voices it part by part, so part boundaries are scene boundaries. Split at a clause boundary, just before a linking word, so the parts still flow when joined.
   - End `SCRIPT.md` with the cast list: every character marked **NPC** or **non-NPC**, with who they are and how they look (see **Cast rules**).
   - **ElevenLabs v4 version.** Right below the script, attach the whole script as one continuous text with voice tags, ready to paste into ElevenLabs with the v4 model. Put it in a code block so it copies cleanly.
     - Same words as the script, with no part numbers. Only tags are added, so the word count and the timing don't change.
     - Tags go in single square brackets before the words they affect: `[curious]`, `[whispers]`, `[excited]`, `[startled]`. Several cues go in one set of brackets: `[whispering, playful]`. Custom natural-language cues work too, e.g. `[deadpan]`.
     - An emotion carries forward until the next tag, so tag only where the delivery changes: at most one tag per clause, usually 4-8 in the whole script. Never put contrasting tags on the same words.
     - Pacing comes from punctuation more than from pause tags: a comma or a dash keeps the flow, and an ellipsis gives a breath. Use `[pause]` only where the story needs a beat: at most once, right before the hand-off line.
     - No sound-effect tags (`[footsteps]`, `[door creaking]`) and no accent tags unless the user asks. The voice must come out clean, because the SFX are ours.
   - Send the user the script in its numbered parts, the ElevenLabs v4 version right below it, then the cast. Stop and revise until he approves.
3. **Key images in Higgsfield, preview only** (stage 2). Right after the script is approved, while the user records the voice.
   - **Purpose:** before any animation, the user judges the background, the characters and the location, and sees how faithfully the real clip's people, objects and place were turned into our style.
   - **Higgsfield is only for these 5-10 previews.** Never generate animation frames, shots or textures in Higgsfield. After approval, every frame of the 1000+ comes from our three.js pipeline.
   - **Study the reference first, at 30 fps.** Use the 30 fps contact sheets in the study folder (`measure/<video>_sheets/`, one sheet = 2 s = 60 frames; see STYLE_BIBLE.md) and make sheets the same way for any new reference video. Note how they design, light and dress a location, which props they use, and how they design their key characters (see **Quality bar**).
   - **5-10 images, 9:16:**
     - the main non-NPC hero(es), full body;
     - the other non-NPCs;
     - the main location as a wide establishing shot, plus any second location;
     - the clip's key objects (props, vehicles, signs, the place itself) turned into our style;
     - 1-3 key moments from the script, for example the escalation peak and the hand-off shot that leads into the clip's place.
     - **the opening frame:** exactly what the viewer sees in the first second, so the user approves the hook picture before the build (see **The first frame hooks** in step 5).
   - **Our style in every prompt:** flat 2D bean-head cartoon characters with dark plum ink outlines, stick limbs and ink-dot hands, in a richly detailed, colourful painted 3D world with black ink lines, saturated sky, warm key light with blue-violet shadows, and soft depth of field on the background, vertical 9:16.
   - **Style references:** pass our own stills (frames from the bridge or Shibuya shorts) through `media_upload` → PUT → `media_confirm`, then `medias` with role `image_references`. Never upload the reference channel's frames or videos, because they are private study material. Describe the clip's real people in words from the step 1 notes instead of uploading frames of them.
   - **Tools:** `generate_image_batch` (one request per image), `jobs_wait`, then one `show_generation_by_ids` to show them all. Use a model that takes several image references, such as `flux_3_image` (up to 10) or the default `gpt_image_2_6`, and check its params with `models_explore` (`get`). Generating spends the user's Higgsfield credits: preflight one image with `get_cost: true` and mention the total in one line.
   - No key image shows the payoff moment or the payoff property.
   - All **Cast rules** and the **Quality bar** apply in the images too. Check each image before showing it, and regenerate any that breaks a rule.
   - Show them to the user with one line each on what it shows, and revise until he approves.
   - **The approved images are a strict target for the animation:** the location layout and props in build.ts, the character designs in toon.ts, and the light in lights.ts. Rebuild them by hand in our pipeline and keep to them. Don't drift from the approved designs, colours, layout or props, and if something has to change, tell the user first. The step 10 verifier compares stills against them.
4. **Voice** (stage 2). The user sends the voice in parts. Don't start the animation until he approves the key images and gives the go.
   - Put the parts in the project's `voice/` folder named by part number. Join them in order into `voice.wav`, keeping each part's own silences, and note each part's start time: those are the scene boundaries.
   - Make word timings `words.json` (any speech-to-text with word times) and hand-fix them. Everything is timed to words.json.
   - Check the joined voice length. If it falls outside 35-50 s, tell the user before animating. Never speed up or cut his voice yourself.
   - If the user sends a character sheet, it overrides the design taken from the clip (see **Cast rules**).
5. **Shot plan** in `story.ts` (stage 3 from here on): copy `templates/bridge/` (the final bridge source, same as `src/videos/bridge/` of your Remotion project) to `src/videos/<name>/`, register a new composition next to `BridgeShort` in `src/Root.tsx`, and rename it. Switch the copy to 60 fps rendering right away (see **60 fps rendering**). All frame numbers below are design frames at 30 fps.
   - `SHOTS`: id, a/b frames, light day/golden, crowd mode, `tau` story time.
   - `XFADE`: crossfades at place/time changes.
   - `FLASH_AT`: a white flash after the hook.
   - `CAMS`: per-shot keys `{f, dur?, cut?, s: f => {pos, look, fov, roll}}`.
   - `KICKS`: impact flip-shakes.
   - `DOF`/`dofAt`: lens blur per beat.
   - `FOREGROUND`: near framing props.
   - Every visual reaction lands 0-3 frames before its word.
   - The subject of every close-up or medium close-up is a non-NPC from the cast list. If a shot wants to go close on someone from the crowd, promote them to non-NPC (design them) or don't go close.
   - The last shot ends just after the final word, with a short creeping tail (about 0.5 s), so the user has room to place the cut to the clip on the drop.
   - **The last 5 s before the cut are the most tense of the video.** Motion and camera speed rise and the SFX build. Hold no static close-up there for longer than 1.5 s. The Halloween short held a still mask for 5 s right before the cut, and that is where viewers left.
   - **The first frame hooks** (user rule, 2026-11-16). Frame 0 already shows something gripping, and something happens within the first 0.5 s.
     - The subject is the hero, or the strange thing the hook line names. It is big in frame (a medium shot or closer) and already moving: walking, reaching, reacting, or a prop in motion. The first words of the voice are illustrated literally from frame 0.
     - With the script structure, frame 0 shows the heroes' everyday thing from part 1 already happening, big and in motion: the bush bursting at a commuter, people leaping onto a moving train. The flip line gets its own picture: the Shibuya-style fly-through through the crowd onto the place, or the person, where the tables will turn, then the white flash.
     - The camera is already moving at frame 0: a push-in, or a glide that started before the first frame. It never eases out of a still.
     - Never open on an empty place, a wall, a sky, a wide establishing shot or a slow glide over scenery. Place and scenery come in behind the action, never before it. The sandwich short opened on the clip's empty spot (a wall, a pipe, a cabinet) for 1-2 s before the hero appeared, and the user rejected it.
     - **Check:** render design frames 0, 15 and 30 as stills and look at them alone, as a scrolling viewer would. If frame 0 alone doesn't make you want to see frame 30, redo the opening.
   - **The real frames at the opening** (user rule, 2026-12-04). The user's real frames play over our first shot, and our shot is their continuation around the edges.
     - Study those exact frames at 30 fps: the horizon height, the vanishing point, where each kerb, lane line, building edge and tree line meets the border of the real frame, the light (day or night, lamp colours), the palette and the camera motion (locked, handheld drift, pan).
     - Build the first shot as a cartoon replica of that place from the same camera: every line that leaves the real frame continues in ours, with the same perspective, so the real frame looks like a window in the cartoon world. Fill the area around it with the same kind of detail (the crowd, cars, signs, trees, windows), in our style.
     - Match the motion: a static real shot gets a static camera; a handheld one gets the same slight drift; anything crossing the border (a car, a person) continues in step on our side.
     - **Check:** composite the real frame over our still at the agreed size and position (ask the user; default centred). The lines must meet within a few pixels and the light and colours must agree. Fix it before rendering the shot.
     - Burned-in captions or stickers in the source that name or hint at the payoff are not ours to fix: tell the user to crop or cover them, especially in the opening frames.
   - **Loop:** the first shot mirrors the clip's last frame (same place, angle and subject), so when the short loops, the viewer is two seconds into the rewatch before noticing. The hook rule comes first: mirror the place and angle with the hero already in frame and in action, never the empty place. If the two clash, drop the mirror.
   - **Rewatch clues:** plant 2-3 fair hints that mean nothing on the first watch and are obvious once the clip is known. In Shibuya, the bumpers swerve and the crowd splits "like he was radioactive". Never use the payoff property itself as a clue.
6. **World.**
   - `lights.ts`: LIGHTS plus the LOOK sky/river/cloud palette per light.
   - `shade.ts`: two-tone shading and `untone()`.
   - `build.ts`: town, houses and Kenney CC0 kit props, recoloured, with sight-line culling of anything blocking a camera.
   - `paint.ts`: HD Canvas2D painted textures with seams painted in as dark tints.
   - `world.ts`: sky shader, fog = horizon colour, river, per-frame posing, sun frozen per shot and camera-relative.
7. **Characters.**
   - `toon.ts`: the Canvas2D `Pen` drawing API, 600x1000 design canvas, soles at y = 975, bean heads, stick limbs, plum variable-width outline, face library.
   - `cast.ts`: camera-facing billboards, crowds, effect cards, blinks, walk cycles. All billboards go on the `NOINK` layer.
   - `cardshade.ts`: cards lit by the scene light, no emissive.
   - Before any shot stills: fix the template's hair and hat lines, design every non-NPC, and render a head check of every character in all of its expressions (see **Cast rules**).
8. **Post** (`Bridge.tsx` + `ink.ts` + `lensblur.ts` + `grade.ts`).
   - Composer order: ink → lens pre → lens main → bloom → NEUTRAL tone map → grade (MSAA 4).
   - Every pixel parameter scales with output height / 1920.
9. **Sound: voice + SFX only** (`~/bridge-short/audio/`: timeline.py, sfx_gen.py, sfx.py, dsp.py, mix.py; music.py and instruments.py are not used, because the user adds the music).
   - Event table → synthesized SFX under the voice.
   - The voice has priority: gain only, always on top. Duck the SFX stem under speech with `duck_db` keyed from words.json (the duck mix.py used for the music). Keep every SFX event that overlaps a word at least ~8 LU below the voice (cues.md reports each event's loudness in the mix). Put big hits in the gaps between words.
   - Output: mix.wav (voice + SFX, 48 kHz, exact length), stem_voice.wav, stem_sfx.wav and cues.md.
   - Lock the picture's time constants before the sound is made. Any later timing change means re-running the sound.
10. **Look checks.** Run `node scripts/bridge-stills.mjs out/<name>/x_ 200,800 0.5` (render frames at 60 fps, which are design frames × 2).
   - Set `BRIDGE_ENTRY=src/sandboxes/<n>/index.tsx` to render a sandbox copy.
   - Make side-by-sides against reference frames and against the approved key images with `python scripts/sbs_sheet.py out.jpg --ours ... --ref ...`.
   - Send them to an Opus max verifier: 1-3 images, a ≤200-word verdict. The verifier also judges the **Quality bar**: background detail, light, props and character variety next to the reference and the key images.
   - The verifier also checks the cast: no brow or eye touches hair or a hat in any close-up; each non-NPC passes the silhouette test and looks unlike the NPCs; no NPC stands out from the crowd.
11. **Final render.**
    - `npx remotion render src/index.ts <Comp> out/<name>/video.mp4 --codec h264 --crf 16 --scale 1.3333`
    - Mux with `-map 0:v:0 -map 1:a:0` (Remotion writes a silent audio track).
    - Run the full **Final QA** below on this file. Fix, re-render and re-check until it finds nothing.
12. **Deliver** (only after the Final QA passes). SendUserFile the final mp4 (animation + voice + SFX) and `stem_sfx.wav`, so the user can rebalance the SFX in his edit. In the same message, send the **clip edit sheet**:
   - **Cut-in and cut-out:** 3-6 s of clip, ending 1-2 s after the reaction peaks. Up to about 8 s with a speed ramp through the middle when the feat itself is the proof.
   - **Crop:** a full-height 9:16 crop centred on the payoff subject, never a letterbox or a 3-panel blur layout. The 3-panel layout shrank the nailbed hit to half a second in a third of the screen.
   - **Zoom keys** if the payoff detail is small.
   - **Cold-open range:** the part of the clip that is safe to use, which reveals no payoff prop or action. The Halloween edit showed the hammer and board at 3.5 s. Update memory and write notes.

## Retention rules (from the first three published shorts, 2026-11-11)
The numbers from YouTube Studio:

| Short | Views | Stayed to watch | Avg viewed | Likes / comments | Words on history or mechanism | Who answers the question |
|---|---|---|---|---|---|---|
| Shibuya | 3.6M | 85.3 % | 91 % | 115k / 1,200+ | 0 % | only the clip, in its first frame |
| Nailbed | 35k | 83.1 % | 94 % | 875 / 4 | ~52 % (mattress, truck, x-ray, Newton) | the narration, at 26-31 s ("none can break the skin") |
| Halloween | 220 (early) | 78.5 % | 84 % | 7 / 0 | ~49 % (1927, the inventor, the x-ray, "just for show") | the narration, plus a real insert of the hammer and board at 3.5 s |

Retention alone doesn't explain the gap: the nailbed short was watched further through than Shibuya. What differs is whether the clip still had something to answer, and whether viewers had something of their own to say. The full write-up is in the project: `shorts/ANALYSIS_retention_2026-11.md`.

1. **Only the clip answers the question.** Nothing before the cut answers it, narrows it down or makes it predictable. That rules out:
   - a "how it works" for the payoff mechanism;
   - an "in theory it's safe";
   - a flash-forward of the result;
   - a key image or shot of the payoff property.
   If the story has a clever mechanism, the viewer learns it only after the clip, or never (the user can pin it in a comment).
2. **Facts raise the stakes; they never defuse them.**
   - Shibuya's facts all made the hero's spot more dangerous: 3,000 people a light, bumping men hunting the smallest, assault nobody can prove.
   - The nailbed and Halloween facts explained why nothing bad would happen, and each one lowered the stakes.
   - Test every fact: after hearing it, is the viewer more or less sure how it ends? Less sure, keep it. More sure, cut it.
3. **Every claim matches the clip.** Check each claim in the hook and the hand-off against the claim list from the payoff audit, and word claims as what the clip proves.
   - Shibuya said "the dead center" while the clip shows him by the curb, and hundreds of comments were about that instead of the joke.
   - Halloween promised "his eyes said it all", and the clip never shows the eyes big enough to read.
4. **The punchline stays unsaid.** The narration sets the joke up, the clip delivers it with no words, and the viewer completes it in the comments. Shibuya's "the reason was really obvious" made people describe him in their own words. Never put a question to the viewer, in the voice or on screen.
5. **The clip is the last 3-6 seconds** (cut points in the payoff audit, crop and zoom in the clip edit sheet).
   - Shibuya ran 5 s of a man standing after a reveal that took 1 s, and retention fell from 82.6 % to 64.7 % there.
   - The nailbed edit spent most of its clip re-showing the setup.
6. **Keep the payoff property neutral in the cartoon** (see **Cast rules**), and plan the rewatch clues and the loop shot in step 5.
7. **The middle never leaves the situation for long.** Allow at most one short detour away from the main place and time, and only if it raises the stakes. Halloween left the doorway three times (1927, a boxing ring, an x-ray) and spent about half its words there.

**Script retention check.** Run it before sending the script to the user, and again before the voice is recorded.
- [ ] The script follows the 6-part structure (see **The script structure** in step 2):
  - the hook with the flip;
  - "And that's crazy, because…";
  - "So…";
  - "But one…";
  - "So she…";
  - "And when…".
- [ ] The one question is written in one line, and the clip answers it in its first 1-2 s, visibly at phone size.
- [ ] Blind guess: a fresh agent reads the script without the clip and says what the clip will show. If it guesses the payoff, something leaks; find it and cut it.
- [ ] No sentence explains the payoff mechanism or says the outcome is safe, certain or likely.
- [ ] Every fact raises the stakes (rule 2).
- [ ] Every claim is true to the clip's claim list.
- [ ] The hand-off points at where the answer appears, and the punchline is not said.
- [ ] There are no questions to the viewer.
- [ ] The hook line has a gripping picture for frame 0: the hero or the strange thing, in action (see **The first frame hooks** in step 5).
- [ ] Words that explain history or how things work, rather than raise the stakes, are under about 15 %.

## Build-right checklist (before the first full render)
Each item cost at least one full verifier round and a multi-hour re-render on the surströmming short. Check them with stills (or a scratchpad sim) while building each shot, not after the final.
- **Contacts are judged on screen, in card space.** For a hand on a prop:
  - Project the prop's visible silhouette point onto the character's card with `cardProj`, then place the dot there, offset by its radius (5.5u). Never aim at a world point that is merely near the prop.
  - A prop standing in front of a card hides everything drawn on the card behind its outline. The table top in front of a card hides the card below the table line (`LIM`). Choose a contact point that is still visible: the top of a dome, the top edge of a far rim.
  - Check arm reach. Two-bone IK clamps at 0.95 HH, and a clamped arm leaves the hand short of the prop.
- **A pushed prop moves only while the hand rides it.** If the hand target is capped or clamped, the prop must stop too, or visibly leave on its own (fall off an edge).
- **Resting objects sit on their support.** Fall and rest heights come from the real floor (paving y 0), not from "table height minus a bit". The rest height is the object's lowest point; for a tilted object that is radius × sin(tilt). Check the contact shadow in a still. The basket and the bowl both floated 1.5-3 cm.
- **No one-frame state swaps:** colour, pose, texture variant, fresh to wilted, a lid appearing. Blend over 4-10 design frames (colour mix, opacity cross-fade with a material per object, IK blend) unless it is a deliberate cut.
- **Things that leave a container need a path.** A spill exits through the opening, flies on a ballistic path, and lands on its own clear spot. Verify it frame by frame in a scratchpad sim against the table, the walls and the other objects before rendering. Never teleport to a rest pose.
- **Nothing that should stand up is painted flat on the ground.** Map symbols such as forests and mountains read as stickers, arrows or clover. Make them small merged 3D meshes.
- **Particles and fx cards:**
  - An fx card that intersects a mesh gets cut into shapes.
  - To draw a card over a mesh, set `renderOrder` after the opaque pass and use depth func ALWAYS. A disabled depth test also skips the depth write, so the lens blur treats the card as background.
  - Scale the ink with particle size, because tiny inked particles read as black flecks or flies.
  - Drops never hang static.
  - Every fx animation key steps finer than a render frame: `q(t, n)` with n ≥ 2 × span in design frames.
- **Framing:** a gag object stays fully in frame along its whole path. Check where the path ends, not only where it starts.
- **Colour reads are judged on the rendered pixel after the grade.** A "sick" tint that is fine as a hex can still come out as a parrot-green bird on a lime cloud.
- **Map-like ground:** nobody stands in water or on a coastline. Sample the map under the feet with a margin.
- **Container mouths:** a thin white band at a mouth reads as a lid. Build an open mouth from a back rim card behind the content and a front rim in front of it.

## Final QA before sending (zero defects)
The user must never be the one who finds a glitch. The final 2K file passes every check below before SendUserFile.
- Any defect found: fix it, re-render the affected range, and run the checks on it again.
- Never send a video with a known defect "to fix later".
- If something truly can't be fixed, tell the user before sending, with frame numbers.

**Fast QA (user rule, 2026-11-16).** The bar stays zero defects, but QA must be much faster. The sandwich short took about 13 verifier rounds (2026-11-13..15). Each round was a re-render, an assembly and two fresh Opus max verifiers over a whole half of the film, and rounds 7-11 each found just one new defect. The surströmming short lost a day the same way. Speed comes from finding defects earlier and in one pass, not from checking less.
- **Self-check before any verifier.** Run checks 1-3 yourself first. That includes a still strip of every render frame (n, n+1) at each cut, hand-over, contact and impact. The verifiers' first pass should only find look issues.
- **One full pass, exhaustive and in parallel.**
  - Split the film by shots across 3-4 fresh Opus max verifiers, started together, not two halves one after another.
  - Give each a small frame set and the whole checklist.
  - Ask each for every defect it finds in its range in one reply, not just the first few, ranked high / medium / low with frame numbers.
- **After that, targeted re-checks only.** Never run a second full round.
  - A fix gets one fresh Opus max verifier on just the re-rendered range plus 0.5 s on each side, with the list of defects the fix was meant to remove.
  - A defect is closed when that verifier confirms it is gone and finds nothing new in the range.
- **Batch the lows.** Fix lows together with the highs and mediums in the same re-render. A low that would need a re-render round of its own goes into the delivery note with frame numbers instead.
- **Budget.** One full pass plus at most two rounds of targeted re-checks. Needing more means the fixes themselves are failing, so switch approach (see **Fast fixes**).

1. **Scripted checks.**
   - `python scripts/short_qa.py final.mp4 out/<name>/qa shots.json`: black, white, frozen and pop frames, plus loudness. At 60 fps, use the adjusted thresholds and a shots.json in render frames (see **60 fps rendering**).
   - ffprobe: constant 60 fps, frame count = duration × 60, 1440x2560.
   - No duplicated or dropped frames. Every hold creeps, so two identical consecutive frames always mean a stutter.
   - Where a check below can be scripted, script it in a debug pass, because it is faster and more reliable than eyeballing. For example, log per frame any card whose feet leave the ground, any card whose box overlaps a wall or prop from build.ts, and any pose that skips a hand dot.
2. **Motion pass at 60 fps.** Make contact sheets of every render frame (one sheet = 1 s = 60 frames). Look for:
   - pops, jumps and flips between frames;
   - stutters and camera jerks;
   - walk cycles restarting with a jerk;
   - cards switching facing abruptly.
3. **Detail pass at full resolution.** Check frames every 0.5 s, plus every frame of each cut, each impact and each moment where a character touches something or someone. Look at:
   - **Clipping:** no character inside or through a wall, prop, vehicle or another character. Feet stay on the ground, never floating or sinking. No prop passes through a body.
   - **Hands:** both ink-dot hands on every character in every frame, unless a pose hides one on purpose and clearly reads that way. No dot goes missing during walks, turns or gestures.
   - **The 2D-card illusion:** a character never reads as a flat picture. No card is seen edge-on or from so high above that it looks like a paper cut-out. No card slides over the ground without walking. No card edge or rectangle is visible, and no contact shadow is missing.
   - **Faces:** brows and eyes on skin (see **Cast rules**).
   - **Arms and sleeves:** no arm stroke is ever drawn on top of a sleeve. A sleeve covers its arm, or the garment has no sleeves.
   - **Style consistency:** the same ink weight, palette, light and grade, and the same character designs, in every shot. No shot looks like it came from a different video.
   - **Quality:** no blurry or low-res textures in close-ups, no aliasing shimmer, banding or compression mush. The **Quality bar** detail level holds in every shot, not just the hero shots.
   - **Readability:** every shot reads within a second, and nothing is confusing (see **Readability traps** below).
4. **Independent verifier** (see **Fast QA** above).
   - Do one full pass: 3-4 fresh Opus max agents that haven't seen the work, started together. Each gets the sheets and frames of a few shots and this checklist.
   - Each returns every defect in its range with frame numbers and a severity, or "none".
   - Fix everything at once with **Fast fixes**. Then re-check only the fixed ranges, each with one fresh Opus max agent, until each returns "none".

## Fast fixes (user rule, 2026-11-16)
Every rework must go much faster: a verifier finding, a user note or a look change. On the sandwich short, a 150-frame re-render took 30-36 min on 2 cores. Most fixes were tried in a render instead of a still, so each failed attempt cost a render plus a verifier round.
- **Reproduce it in a still first.** Before touching code, render the defect frame and its neighbour (n, n+1) as stills and see the defect there. Stills take fractional frames. A still costs seconds; a render chunk costs half an hour.
- **Prove the fix in stills before any render.** Re-render the same stills, plus a strip of every render frame across the change (about ±10 frames), and compare. Render only when the stills are clean.
- **Find the cause, don't guess.** For ink artefacts, bisect: hide meshes one at a time on an ink-mask still (POST `{"inkdbg":1}`) until the defect disappears. On the sandwich short, moving the door plane three times (6 mm proud, then 2.4 cm and 2 mm recessed) changed nothing, and one bisection found the frame box's back face.
- **Two strikes, then change the approach.** If a fix fails twice, in stills or with the verifier, stop tuning it and take a structurally simpler route:
  - hide the swap behind a cut;
  - keep the 3D prop instead of swapping to a 2D one;
  - move the camera;
  - drop the gesture.
  The shot 7 hand-over on the sandwich short took five tuned attempts across several rounds before the 3D pack was simply carried to the cut.
- **Batch.** Collect every finding of a verifier pass, fix them all, and prove each in stills. Then launch one re-render that covers all the affected ranges. Never fix → render → fix → render one defect at a time.
- **Render from a frozen copy.** The render script re-bundles the source at every chunk, so editing the source mid-render changes the chunks still to come. Render from a snapshot copy with its own entry, like the sandboxes in the **Look-match loop**. Then you can keep preparing the next fixes in the main source while it renders.
- **Re-render the smallest safe range.** That is the changed frames plus a few on each side for the splice. When a set or the light changed, re-render the whole shot, because two render generations inside one shot leave a visible seam.
- **Run independent work alongside renders, not after them:** sound re-runs, assembly, and verifier passes on ranges that are already final.

## 60 fps rendering (user rule, added 2026-11-06)
Every short renders at 60 fps, and nothing else about it may change: same timing, camera grammar, effects and look.

**Why a plain switch breaks things.** The template was built at 30 fps, and all its timing is authored in 30 fps frames: `FPS = 30` and `TOTAL` in story.ts, `SHOTS`, `CAMS` keys and glide lengths, `XFADE`, `FLASH_AT`, kicks, blinks, push-in rates per frame, and the audio `timeline.py`. Setting `FPS = 60` would halve every one of those durations. So keep authoring at 30 fps and only sample it twice as often.

**How to switch:**
- **Keep `FPS = 30` in story.ts** as the design rate, and keep authoring everything in 30 fps frames. The word timings, the camera grammar and every number in this skill stay valid.
- **Add `RENDER_FPS = 60`** and read the frame through one helper everywhere `useCurrentFrame()` is used (in `Bridge.tsx`, both `Inner` and `BridgeShort`): `const f = useCurrentFrame() * FPS / RENDER_FPS`. This gives a fractional design frame.
- **Composition:** `fps={60}` and `durationInFrames={TOTAL * RENDER_FPS / FPS}` in `src/Root.tsx`.
- **Anything that indexes or loops by frame must handle fractions.**
  - The white-flash table `[1, 0.75, 0.45, 0.2][f - FLASH_AT]` needs `Math.floor(f)`.
  - A sum over whole frames, like the punch part of `pushK`, has to interpolate the last partial frame. Otherwise continuous motion stair-steps at 30 Hz.
  - Grep the copy for `useCurrentFrame`, `[f -`, `% 2` on frames, `Math.floor`/`Math.round` of frames, frame loops and per-frame seeds, and check each one.
- **Stepped effects stay on the 30 fps grid on purpose:** impact kicks (sign flip every design frame, 7 f decay), 4-frame blinks, and 1-frame hammer strikes. Each step simply lasts 2 render frames, so their timing and feel stay the same as in the reference.
- **Everything continuous gets twice the samples** and comes out smoother, which is the point of 60 fps: camera glides and push-ins, walks, bobs, falls, crowd motion.
- **Sound doesn't change.** It is timed in seconds, and the `FPS = 30` in timeline.py is the design rate too.
- **Render frame numbers double:**
  - stills (`bridge-stills.mjs`) take render frames, which are design frames × 2;
  - in `bridge_shots.py`, use `* 60` for shots.json;
  - in `short_qa.py`, use a frozen-span threshold of 24 frames instead of 12, and a pop median window of ±16 instead of ±8.
- **Prove nothing changed before the final.** Render a few stills at both rates: render frame 2n at 60 fps must match frame n of the 30 fps version (same camera, poses and timing).
- **Cost:** twice the frames. A 45 s short is 2700 frames, about 11-12 min at 2K (~4 fps), and the file is larger at the same CRF.
- The reference videos and the user's clip are still studied at 30 fps, their native rate.

## Quality bar (user rules): match the reference videos
The design, light, locations, props and characters must look like the reference channel's videos, so study those at 30 fps (step 3) before designing anything.
- **Locations are very detailed. This matters most.** Every shot's background reads as a real, lived-in place, with detail in the foreground, the middle and the far layers.
  - Buildings: no two identical ones side by side, with window frames and sills, signs, awnings, doors, pipes, lamps, plants and wires, whatever fits the place.
  - Street level and interiors: furniture and clutter that fit the place (benches, bins, bikes, cones, crates, vending machines, shelves, posters).
  - Textures: painted with variation and wear. Apart from the sky, no large empty or flat untextured areas in frame.
  - The location matches the original clip's place (step 1), so the cut to the clip feels like the same place.
- **Light like the reference:** warm key light, blue-violet shadows, and light pools (window light, street lamps) that also tint the characters.
- **Props carry the story,** as in the reference: every sentence is illustrated literally, and the joke often lives in a prop.
- **Non-NPCs are original and very creative.** Each one gets their own face shape (head blob h/w, chin, crown), hairstyle, brows (shape, thickness, colour), clothes and body shape, and they should be more inventive and interesting than in the reference. NPCs stay default (see **Cast rules**).
- **Check:** every still goes side by side with a reference frame and the approved key images. If the background looks emptier or the non-NPCs plainer than in those, the shot isn't done.

## Cast rules (user rules, added after the Shibuya short)

### Faces stay on skin: brows and eyes are never at hair level
Brows and eyes are always drawn on skin, below the lowest edge of the hair, with a visible strip of forehead between them, in every expression the character uses. Brows drawn on hair read as part of the hairdo, dark brows vanish on dark hair, and the deadpan expression (half the joke) is lost. This happened to the office workers in the Shibuya short.
- **Template bug, fix it on every copy.** `hatOn` in `toon.ts` cuts hair at `crown + 0.42 * HH`. In head units (u = 1 % of head width, hc = head centre, crown ≈ hc − 47u) that puts the hair edge at hc − 7.5u, which is the top of the eyes. The brows sit at hc − 20u, and `faceFront` draws them on top of the hair.
- **Fix** (checked on a rendered head lineup, 2026-11-05):
  - Hair: the lowest ink of the fringe sits at hc − 28u. Use `const dip = 3 * u, cut = Math.min(crown + 0.42 * HH, hc - 28 * u - dip - ow / 2)` and use `dip` for the scallops instead of `4 * u`. Keep the hair strand inside the band, from `cut - 0.8 * (cut - crown)` to `cut - 0.25 * (cut - crown)`.
  - Brows: pass that hair line to `faceFront` and `faceSide`, and keep at least 3u of skin between that line and the top of every brow. Shift the taper (or the shock arc) down just enough. Neutral and stern brows don't move. Raised brows (grin, laugh, shock) lose a few units but still read, because the eyes carry the expression.
  - Caps and hats follow the same idea: brows tuck under a brim, on skin, and are never drawn on the fabric. The template's `cap` (edge hc − 19u, peak down to about hc − 12u) and the shako put raised brows on the hat. Raise the cap, or clamp the brows under the brim as above.
- Longer hairstyles (fringe, bangs, long hair) cover the top, sides and back of the head, outside the eye columns, never across the brows or eyes. If a design really needs a low fringe, move the whole face (eyes, brows and mouth together) down instead of letting them overlap.
- Hoods, balaclavas and helmets with a face opening: the eyes and brows sit inside the opening with skin around them.
- **Check:** before any shot stills, render every character's head large, in all of its expressions, and look for any brow or eye touching hair or a hat.

### NPC and non-NPC characters
Every short has two kinds of characters. Mark each one in the cast list at the end of `SCRIPT.md` before the shot plan, and keep the mark in cast.ts (for example a `role: "npc" | "hero"` field on each cast entry).

**How to decide.** A character is non-NPC if any of these is true:
- the story is about them;
- the camera takes them in a close-up or medium close-up (their face is a main subject of the shot);
- the narration singles them out.

Anyone the camera goes close on is non-NPC by definition. A short has one to several of them. In the Shibuya short the hoodie hero was one. The police officer and the woman taking photos on the crossing should have been too: both got close-ups, but they were drawn as ordinary crowd beans.

**NPC** (crowds, passers-by, the office workers of the Shibuya short):
- Default and alike: the template `adult` build and bean head, plain outfits from one shared muted palette (dark suits, white shirts, ties in a few colours), short hair caps, at most a generic prop (briefcase, phone).
- Nothing that pulls the eye: no unusual body shape, no unique bright colour, no signature accessory, no expression beyond the crowd's.
- Variety comes only from seed jitter, skin tones and palette picks, so a crowd reads as a crowd.
- Shared behaviour: the crowd walk cycle, idles, blinks and reactions on cue.
- Why: NPCs are the set. In a 1-2 s shot on a phone the viewer has to find the hero instantly, and a crowd member as interesting as the hero steals that.

**Non-NPC** (the key characters of the story). This is where all the creativity goes: be bold and inventive with every one of them.
- **Own body shape.** Give them a silhouette no NPC has. Add a build of their own to `BUILD` in toon.ts (a, torso, legs, tw), and change the torso blob (egg, width) and head blob (h/w, crown): tall and thin, short and wide, pear-shaped, broad-shouldered, hunched, tiny. Silhouette test: filled solid black among the NPCs, they are still recognisable.
- **Own designed look.** Give them their own face shape (head blob h/w, chin, crown) and brows (shape, thickness, colour). Pick a hairstyle or headwear, an outfit with a signature colour no NPC uses, and 1-2 signature details that say who they are and read at phone size. For an officer: a proper police cap with a badge, a belt, a whistle, and a build that isn't `adult`. For a tourist photographer: a camera or phone on a stick, a bag, a distinctive hairstyle. Draw a small model sheet (front, side, 2-3 expressions) before the shots.
- **Own manner.** Give them a personal idle (posture, fidget, lean), their own walk (stride, bob, speed), and a signature gesture or expression that comes back. Their timing differs from the crowd's. The manner comes from who they are in the story: the officer stands rigid and rocks on his heels, the photographer keeps posing and checking her screen.
- The same design in every shot, wide or close.
- Composition, light and lens focus go to them.

### Characters built from the original clip
The viewer has to recognise the cartoon hero in the real clip the moment it cuts in, so the animated cast is built from the clip's people.
- The main hero of the clip (and anyone else who matters in it) becomes a non-NPC. Copy their clothes (each garment with its colour and pattern), skin colour, hair or headwear, and build, using the colours sampled in step 1. Exaggerate the build into the non-NPC body shape, but keep it the same kind of build.
- Add 1-2 items of our own that fit their role in the story: a guard's whistle, a tourist's camera, a courier's bag. They make the cartoon read faster and can help set up the payoff. They never contradict what the clip shows.
- NPCs come from the clip's background people and setting (commuters at a station, fans in a stadium), drawn in the plain NPC style.
- In the cast list for the user, write for each non-NPC what was copied from the clip and what was added, so he can approve both.
- A character sheet from the user overrides all of this: match it exactly. The face rule (brows and eyes on skin) still applies.
- **Keep the payoff property neutral.** If the payoff is something visible about a character (size, strength, a face, a reaction), the cartoon copies their clothes, colours and place for recognition but draws that property plain: a normal-size bean, a calm face. The Shibuya hero was an ordinary bean in a hoodie, so the real man's size hit in the clip's first frame. The non-NPC body-shape rule bends here.

## Final look values (bridge after 4 verifier rounds; all in `templates/bridge/`)
Start every new short from `templates/bridge/` (copy to `src/videos/<name>/`): the look lives in these values, the
story lives in story.ts / build.ts layout / cast.ts roles. Opus max scores at the end: colour day 7, golden 5-6,
lighting 5-6, ink 6, textures 5-6, characters 7, depth 6-7, composition 6-7 (from 5/3/4/5/4/7/4/6 at the start).
- **Light presets** (`lights.ts`, sun camera-relative and frozen per shot):
  - day: az 75 / el 48, lit [1.58,1.5,1.33], shade [.30,.29,.36], lift [.05,.06,.11] (cool tint ONLY in shade), sky
    top #3e7fd2 → horizon #b8d0ec, fog = horizon, 25→300 m, uSat 1.08, ~15 % blue haze past 60 m.
  - golden: az 6 / el 7 (backlit low sun), key toward #FFB36B ×1.5, violet-blue shade (facade ≈ #444380), sky
    #ffc47c → #8a6f8a, peach fog only past 50 m, sun disc #ffcf9e + bloom, contact blobs + real card shadows.
- **Albedos** (`paint.ts`/`build.ts`): muted brick / cream / ochre / terracotta houses with plinth, cornice, sills,
  hoods, door step, chimney + pot, heights 7 / 8.4 / 9.8 m; warm grey/beige stone (saturation −35 % from "storybook");
  ochre wood deck C* ~51-58 with near-black seams; iron dark and desaturated. Never lemon, never lavender lit faces.
- **Ink** (`ink.ts`): #030303, 5.1 px near (6 m) → 3.3 px far (90 m) at 1080x1920, creases ×0.8 from 35°, depth
  jumps from 1 %, fog tint 0.3 only far; character cards on layer `NOINK` (they carry their own plum ink).
- **Lens** (`lensblur.ts` + `dofAt` in story.ts): cInf px at 1080: hook/river CU 15-16, close-ups 12-14, MS 10-12,
  park 7, golden sway 5, wides/aerials 0. Focus on the eyes of the front row.
- **Post** (`Bridge.tsx`): ink → lens pre → lens main → bloom (thr 1.0, int .5, 6 levels, radius .6) → NEUTRAL tone
  map → grade; MSAA 4. Film grain exists but is OFF (reference measures no grain; it quadruples the file size).
- **Characters** (`toon.ts`/`cast.ts`/`cardshade.ts`): bean heads h/w .94, plum ink #241726, eyes .26 W apart, no blush,
  14 expressions; adults 3.5 head-heights; walk bob 5 %, lean 1-7°, planted 0.8 m stride; blinks 0.5-2.3 s; tight
  contact shadow ~.5 under the feet + sun-direction tail by day; golden rim inner only (never an offset outer copy).
- **Camera** (`story.ts`): cuts on big jumps, smootherstep glides 18-40 f, every hold creeps (no static hold ≥4 f),
  flip kicks decaying over 7 f on impacts, 4-4.6° rolls, foreground props (`FOREGROUND`) in ~1/3 of shots.

## Look targets (measured from the reference; see references/reports/)
- **Ink:**
  - World lines: about 3 px at 1080 wide, near-black #0b0a0c, nearly constant with distance. Silhouettes, depth jumps and normal creases only. No line on wall/floor joins or the horizon. Character cards are never outlined by the world ink.
  - Character ink: dark plum #201628-#2f1d28, thicker on the bottom/shadow side.
- **Colour:**
  - Day median luma ~.57. Non-ink p5 ~.23 (no crushed blacks). Lit chroma C* p90 ~55. Day sky top ~#5e93d9, horizon 1.28x brighter.
  - Golden: peach horizon #ffd08a, violet-blue shadows (never brown), backlit sun.
- **Depth:**
  - DOF on about 1/3 of screen time (CU, MS, inserts), cInf 10-16 px at 1080, focus on the eyes. Establishing and wide shots stay sharp.
  - Fog = horizon colour, 25→420 m day, 20→360 m golden.
  - Bloom only on HDR emissives: threshold 1.0.
- **Camera:**
  - Hard cuts on big jumps. Everything else is a smootherstep glide of 18-40 f, peak ≤ 25 px/f at 720p.
  - Every hold pushes in 0.15-0.35 %/f, with 0.6 %/f on punch words.
  - Rolls of 4-5°.
  - No hand-held float. Impact shakes flip sign every frame and decay over 7 f.
- **Characters:**
  - About 3.5 head-heights tall, legs 1.4 HH.
  - Stick limbs about 0.055 of head width, ink-dot hands.
  - Bean head (h/w ~0.93, narrower chin, pointier crown).
  - No blush or eye highlights. Faces at brightness ~.93.
  - Walk bob 3-7 %, lean 1-7°, planted feet.
  - Blinks every 0.5-2.3 s, lasting 4 f.

## Look-match loop (how the bridge look was reached; reuse for any "make it look like X" pass)
1. **Measure the reference first.** One analysis agent per topic (motion, depth, textures, characters, lighting, outlines, grade), each writing numbers, not adjectives, to `references/reports/<topic>.md`. Shared brief: `compare/CONTEXT.md`. Reports are the source of truth for every agent after.
2. **Sandboxes, one owner per file.** Copy the project folder to `src/videos/<name>_{cam,world,mat,char,post}` with entries `src/sandboxes/<n>/index.tsx` (same `index.tsx` as main, only the import path changed). Ownership used for the bridge:
   - cam: story.ts (camera keys, cuts, kicks, DOF table, foreground props)
   - world: world.ts, lights.ts, shade.ts, grade.ts (sun, sky, fog, river, colour, grade)
   - mat: paint.ts, build.ts (painted textures, buildings, props)
   - char: toon.ts, cast.ts, cardshade.ts (character drawing, posing, card lighting, fx cards)
   - post: ink.ts, Bridge.tsx, lensblur.ts (outline pass, composer, lens blur, bloom)
   Agents only edit their own files in their own sandbox and render stills with `BRIDGE_ENTRY=src/sandboxes/<n>/index.tsx node scripts/bridge-stills.mjs out/<name>/<n>/x_ <frames> 0.5`.
3. **Merge** with `python scripts/bridge_merge.py [cam,world,mat,char,post]` (backs main up to `backup/bridge_<time>/`, copies owned files only). Then `npx tsc --noEmit` (filter to the project folder), then **re-sync every sandbox from main** (`cp -f src/videos/<name>/* src/videos/<name>_<n>/`) before the next round.
4. **Verify** with a fresh Opus max agent: side-by-side sheets (`python scripts/sbs_sheet.py out.jpg --ours a b --ref r1 r2`), score each area out of 10 (colour day / golden, lighting, ink, textures, characters, depth, composition) plus a numbered fix list with frame numbers. Map each fix to the file owner and resume that owner's agent with SendMessage (keeps its context). Bridge scores: round 1 5/3/4/5/4/7/4/6 → round 2 5/4/5/6/4/7/6/6 → round 3 see notes.
5. Contracts between owners live in exported constants (e.g. `NOINK` layer from ink.ts, `dofAt`/`FOREGROUND` from story.ts, `LIGHTS`/`LOOK` from lights.ts). Changing a contract means telling every owner that reads it.

## Gotchas
- Kenney nature-kit materials are teal: recolour them by material name in build.ts.
- Cameras end up inside houses: the sight-line culler in build.ts/world.ts removes anything blocking any camera ray.
- Ink in the same merged effect pass as DOF gets overwritten. Ink must be its own pass before the blur.
- Pixel-sized post parameters must scale with resolution: stills are at 0.5, the final at 1.333. R3F clamps dpr to ≥ 1, so `--scale 0.5` stills still render a 1080x1920 buffer.
- **Disk:** every Remotion bundle copies `public/` (~1.3 GB) into `the temp folder\remotion-webpack-bundle-*` and never deletes it. 60+ GB filled the system drive during the bridge passes and a render died with ENOSPC. Always render with `export TEMP='<big drive>/remotion-tmp' TMP='<big drive>/remotion-tmp'` (bridge-stills.mjs sets it itself) and ask the user before deleting old bundle folders in the shared the temp folder (auto mode blocks the sweep). <big drive>/remotion-tmp fills too (~500 folders / 110 GB after the 4 bridge rounds): when a project is finished and nothing is rendering, delete its `remotion-webpack-bundle-*` and `puppeteer_dev_chrome_profile-*` folders there.
- In JS strings write `"<big drive>/remotion-tmp"`, never `"<big drive>\remotion-tmp"` (`\r` becomes a carriage return).
- Remotion writes a silent audio track: mux with `-map 0:v:0 -map 1:a:0`.
- Sub-agents can't write report files in this harness: ask them for a ≤150-word final message and save it yourself to `out/<name>/<n>/REPORT.md`.
- Scratch `.ts` files inside `out/` break `tsc`: name them `.txt`.
- 2K renders run ~4 fps: ≈10 min for the 67 s bridge at 30 fps, and ≈11-12 min for a 45 s short at 60 fps. Stills at 0.5 take 3-8 s each after a ~40 s bundle.
- Film grain at 2.5 % made the 2K file 910 MB instead of ~250 MB and will turn to mush on YouTube; the reference has none. Keep it off.
- **Cloud sessions:**
  - Background tasks die at 2 h, and a container restart kills them too.
  - Render in batches of ≤ ~100 min with `run_in_background` (not `&`), one part file per range, so a lost batch costs only that range. Software GL on 2 cores runs about 11-12 s per 1080x1920 frame.
- **Splicing re-rendered ranges:**
  - Cut and splice parts with `-crf 2 -profile:v high`. A `-crf 0` part is High 4:4:4 Predictive, and it breaks the concat demuxer: wrong colours and pops at the joins.
  - Compare new parts with the old parts, not with the tone-mapped deliverable. The frames at both edges of a re-rendered range must match the old ones.
  - **One bad frame, no re-render.** One example is a frame of dashed depth ink on a box edge during a dolly. Small time offsets don't remove it.
    - Patch the frame from the motion-aligned neighbour frame, in a feathered band.
    - Re-encode the part in YUV, adding the patch as a YUV delta. An RGB round trip darkens the whole part by about 0.7 levels.

## Readability traps the verifier caught (check every new prop/shot for these)
- **A swing drawn as one rope that disappears behind the kid reads as a HANGING.** Always two ropes to a wide plank
  with the kid between them (`swingKid` in toon.ts), and a frame whose legs clear the arc (A-frame at each end).
- Props or flotsam closer than ~2 m to a lens become huge cut-off blobs at the frame edge. When a camera moves, re-check
  every prop near its new position (the river cameras moved into the floating hats).
- A foreground bush cut by the frame edge reads as a "green ball"; a foreground prop must be recognisable or gone.
- Flags: red + yellow star/diamond reads as Vietnam's. Use a period-correct flag (St George's cross for England 1831).
- Painted signs lit by a side sun go grey-blue and unreadable: give the sign face an unlit material.
- Golden rim light done as an offset outer copy turns every hat into a picture frame: inner rim only, head/torso only.
- Balcony/railing rails at chest height through characters: put the lens ~2.5 m up so rails cross legs, not torsos.
- Flat holds read as freezes in QA (frozen span ≥12 f): every hold needs a creeping push-in.