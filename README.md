# Longs

The production foundation for our long-form horizontal videos (16:9, ~6 min): ranked true stories told by a narrator, with realistic backgrounds and our own cartoon characters and injuries animated on top.

- **The format, look and production rules:** [docs/FORMAT.md](docs/FORMAT.md)
- **How the reference format is built (craft notes only):** [docs/REFERENCE_NOTES.md](docs/REFERENCE_NOTES.md)
- **Pipeline (script → voice → backgrounds → build → render → QA):** [docs/PIPELINE.md](docs/PIPELINE.md)
- **Projects:** `projects/<name>/` (brief, script, build notes). First one: [projects/mountain-deaths](projects/mountain-deaths/)

Characters are drawn with the same 2D cartoon code as our shorts (the `toon.ts` cast in the ytgig/Shorts repo, `cartoon-shorts-pipeline`).

The repo holds no voice recordings, reference-channel videos, frames or transcripts. Keep it that way.


## The general formula for every long video (2026-12-21)
Everything under `skill/` is the general formula that applies to ALL long-form videos (not only one topic): script shape,
injury accuracy, the volcano meter, host, title cards, sound levels, backgrounds, engine and QA. `projects/<name>/` holds
only what is specific to one video (its script, plates, scenes).

## Skill and base
- `skill/SKILL.md` — the **long-too-far** skill (called long-cartoon-ranking until 2027-01-01): how we make these long videos end to end. Specs in `skill/references/`:
  the volcano pain meter, injury accuracy, sound (SFX under the voice), script delivery copied from the reference.
- `base/cartoon-3d-short/` — the shorts skill this one is built on (SKILL.md, templates, text reports). The reference frames and
  contact sheets are deliberately not included (private study material).
