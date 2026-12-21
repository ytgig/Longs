# Script delivery for long ranking videos

Source: the horizontal stickman ranking video of extreme-sports deaths the user sent (~9 min, 4 entries; private study,
never committed). The user's rule: copy its delivery fully, because it works; don't reinvent it. We copy the **devices**,
never its sentences. Craft notes: `docs/REFERENCE_NOTES.md`.

## Budget
- Young Jamal pace: 3.52 words/s; pauses are kept, so add ~1 s per part. ~1,250–1,350 words ≈ 6.5–7 min.
- 8:00+ unlocks mid-roll ads on YouTube: for that, 4 entries or ~1,650 words.

## Shape
1. **Hook (≤ 20 s)** — the user's rule: the viewer knows within the first seconds that this is about injuries. One line per
   entry, each naming the injury concretely ("…so hard they could only identify him by his DNA"), then the promise
   ("These are the most painful … And trust me, they only get worse.").
2. **Entries, least painful first.** Each one:
   - **Incident name read as the title** ("The Safety Net Incident.") — the title card shows the number and the name.
   - **Sensory opening:** time, place, weather, light ("January 1991. Wengen, Switzerland.").
   - **Who:** name, age, why they mattered (a credential or a famous moment).
   - **Foreshadow:** one line that this time it ends differently ("This time, there would be no crowd. And no applause.").
   - **Explainer with one hard number**, as "Imagine…" or "X, by the way, means…" (wingsuit = flying squirrel; avalanche 0→80 mph in 5 s).
   - **The build:** a few seconds where everything is perfect.
   - **The turn:** "But then, in an instant…", "Then the snow under her started to move. Like, the whole slope."
   - **The injury, exactly as on record** (see INJURY_ACCURACY.md), named plainly.
   - **"The worst part?"** — the twist of the knife (she did everything right; the net was meant to catch him).
   - **Aftermath:** rescuers, hospital, investigation, what changed.
   - **One-line moral** that closes the entry ("Even the best in the world are tiny next to a mountain.").
   - A retention bridge at the end of the first entry ("…that's the least painful one on this list.").
3. **Sincere aside before #1:** there is real footage, I'm not showing it, don't look for it, it stays in your head, especially
   if you're young; "that's why I draw these".
4. **A pop-culture aside** in the worst entry (a game everyone played: "you respawn… In real life, there's no respawn").
5. **"Once again…" recap** of the worst injuries right after they happen.
6. **Outro:** "Extreme sports are, well, extreme", nothing wrong with chasing it, one strong contrast line ("Adrenaline makes you
   feel untouchable. Gravity doesn't."), practical advice, then our sign-off: **"And as always, stay in one piece."**

## Voice and style
- First person host voice, conversational, contractions, short sentences, plain words; small deadpan jokes about the situation,
  never about the victim.
- No questions to the viewer for comments; rhetorical questions inside the story are fine ("Was it the wind?").
- Numbers spoken as words in the ElevenLabs version ("a hundred and twenty-five miles an hour", "12:43" stays as digits).
- Every claim sourced; the sources list sits in SCRIPT.md.

## ElevenLabs v4
- The whole script as one text in a code block, same words, tags in square brackets only where the delivery changes
  (`[dramatic]` for incident titles, `[calm]` for openings, `[tense]`, `[grim]`, `[somber]`, `[deadpan]` for jokes,
  `[sincere]` for the aside, `[friendly]` for the sign-off). `[pause]` at most once per entry, right before the punch line.
- No sound-effect or accent tags.
