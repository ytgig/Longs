# Sound for long videos (user rules, 2026-12-21)

## Levels: SFX under the voice
In the look test the SFX covered the narration. Now:
- The voice is the user's file, untouched (no EQ, no pitch, no trimming; pauses kept). It is the reference level.
- While the voice speaks, the SFX bus sits about **18 dB under it** (levelled to ≥10 LU under, plus an 8 dB duck on every word).
- Any SFX peak stays **≥6 dB under the voice peak** (soft ceiling on the bus).
- SFX come up only in pauses, on title cards and on impacts, and still never above the voice.
- Master: one gain for the whole mix toward −14 LUFS integrated, true peak ≤ −1 dBTP.
- All of this is `audio/mix_long.py` (`mix(voice, bus, env)`); it prints the voice-over-SFX gap and peak margin. Check them on every mix.

## What goes in the bus
- **Every action has a sound:** rotor, wind, whooshes, skis on ice, crowd, avalanche roar, impacts, rescue helicopter, hospital beeps.
- **Risers** make it more interesting: a riser or reverse cymbal into every title card and every impact, tension drones and
  heartbeats under build-ups, a sudden drop to near-silence on the worst word.
- **Short melodies** may be composed: 2–4 s melodic stingers for title cards, the volcano tiers and the last line, built with the
  base music tools (`base/cartoon-3d-short/templates/audio/instruments.py`, `music.py`). They obey the same levels.
- A quiet room tone per location, so cuts never go to digital silence (except a deliberate silence beat).
- No music bed unless the user asks; he decides on music.

## Workflow
1. Voice in (`voice/*.mp3` from the user) → 48 kHz wav, per-frame envelope (`env.json`), word timings.
2. Cue list per scene (time, sound, level) written next to the scene code.
3. Synthesize with `audio/dsp.py`, `sfx_gen.py`, `sfx.py` (+ the base instruments for stingers).
4. `mix_long.mix(...)` → mix.wav; mux with the video (`-map 0:v -map 1:a -c:a aac -b:a 256k`).
5. Listen at the impacts and the busiest beds: every word must stay clear.
