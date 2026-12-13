# Render engine (engine/)

Node + TypeScript + `@napi-rs/canvas` (Skia). Frames are drawn on a 1920x1080 canvas and piped raw to ffmpeg (libx264).
No browser, so it is fast (~18 fps on 2 cores) and the same code makes stills for checks.

- `toon.ts` — the cast construction copied unchanged from the Shorts repo (`cartoon-shorts-pipeline/remotion/src/videos/dx/toon.ts`,
  branch dexter-copycat): superellipse bean heads, bean torsos, single-stroke limbs, ink-dot hands, plum ink, faces (`FACE`).
- `cast.ts` — long-form cast (`Who`), `layout()` (head/chin/torso positions in design units 600x1000, soles at y=975) and extras
  drawn over `bodyFront`: tux shirt + bow tie, pearls, the Queen's wig, helmet, pom-pom, band-aid, wingsuit wings, trophy, skis, handbag.
- `lib.ts` — stage helpers: plates (cover-fit + camera `{cx, cy, z, r}` with parallax factor), cut-outs, figures (`drawFig`,
  `figLayer` = figures on their own layer with a colour-match tint), voice-driven talking (`talking(t)` from the voice envelope),
  the pain meter (mountain gauge, PAINFUL / HORRIFYING / NIGHTMARE), title card (number slam + red tape name), date stamp,
  host paper screen, FX (flash, vignette, grain, speed lines, confetti, snow, press-camera flashes, impact burst, blood splat,
  shock lines, grade, desaturate).
- `scenes/<name>.ts` — a video: `DURATION`, `PLATES`, `frame(g, t)`; shots are `{a, b, draw(g, t, k)}` on the voice clock.
  Characters animate on twos (`twos(t)`), cameras move every frame.
- `standin.ts` — procedural stand-in plates (same names/layouts as the Higgsfield prompts) for when real plates are missing.
- `render.ts` — `npx tsx render.ts <scene.ts> <plateDir> <standinDir> <out.mp4> "" <env.json>`; stills: pass `"t1,t2,..."` as the 5th arg
  and an output prefix as the 4th.

Voice envelope (`env.json`, per-frame RMS normalised) comes from the user's voice file; `audio/<scene>_sfx.py` builds the SFX bus
from `audio/dsp.py`, `sfx_gen.py`, `sfx.py` (copied from the Shorts repo), ducks it under the voice and writes the mix.
