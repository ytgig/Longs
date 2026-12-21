# Script delivery for long ranking videos

Source: the horizontal stickman ranking video of extreme-sports deaths the user sent (~9 min, 4 entries; private study,
never committed). The user's rule: copy its delivery fully, because it works; don't reinvent it. We copy the **devices**,
never its sentences. Craft notes: `docs/REFERENCE_NOTES.md`.

## Budget
- Young Jamal pace: 3.52 words/s; pauses are kept, so add ~1 s per part. ~1,200–1,300 words ≈ 6–6.5 min.
- 8:00+ unlocks mid-roll ads on YouTube: for that, 4 entries or ~1,650 words.

## Shape
0. **Word choice (user rule, 2026-12-21): "incidents", never "deaths".** The hook, the title and the host's framing say
   "the most painful incidents in …". The reference channel says "deaths"; this is our difference. Inside an entry the story
   still tells plainly how it ended.
1. **Hook (≤ 15 s)** — the user's rule: the viewer knows within the first seconds that this is about injuries. One short line
   per entry with what hit them or what they went through — the impact or the injury, concrete (a speed, a distance, what
   split) — and **never that they died** (no "killed", "died", "death", "DNA", "funeral" in the hook). Then the promise:
   "Welcome to the most painful incidents in … And trust me, they only get worse."
   The user's model hook (mountain sports): "This man hit a mountain at a hundred and twenty-five miles an hour. This world
   champion was thrown down almost a kilometre of rock cliffs inside an avalanche. And this twenty-year-old's own safety net
   split his pelvis apart. Welcome to the most painful incidents in mountain sports. And trust me, they only get worse."
2. **Entries, least painful first.** User rule (2026-12-21), for every script: **short normal → "But this time" → BAM → the injuries in detail.**
   - **Incident name read as the title** ("The Safety Net Incident.") — the title card shows the number and the name.
   - **The normal (short, ~80–110 words):** how good they were and how ordinary this was for them — the credential, one
     "they'd done it before" fact, and the everyday rule that usually keeps people safe ("Racers hit the nets all the time.
     You crash, the net catches you, you get up embarrassed."). Time and place in one line. No long scene-setting.
   - **"But this time…"** — the one thing that broke the normal, in one or two sentences.
   - **BAM** — the hit, short and hard ("His body kept going. His leg didn't.").
   - **The injuries in detail — the longest part of the entry (~150–200 words):** what hit what and how fast; what happened to
     the body, part by part, in plain words; what was left; why that injury kills (a simple body fact: "your whole body only holds
     about five litres of blood"); a speed or force comparison ("like falling off a fifty-storey building onto stone"); the rescue
     or hospital fight; the time of death if known. **Never** "he died of multiple injuries" or any vague line in place of
     the injuries. If the record has no details, say so on air ("the exact list of her injuries was never made public, and we're
     not going to invent one") and describe in detail what *is* on record (the fall, the hits, the rescue).
   - **Aftermath + one-line moral**, short.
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
