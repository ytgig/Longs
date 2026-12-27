# Too Far (2FAR): avatar variants, 2026-12-27
Meaning to keep: "2" instead of "too", and the R goes past the edge, because the stories went too far.
YouTube crops the picture to a circle, so an R that runs off the picture only looks cut. Here the disc is smaller than the picture and the R breaks out of the disc, inside the crop. The rest is #0f0f0f, YouTube's dark theme, so it disappears there; on the light theme it is a black ring.
1 smash: R breaks the rim. 2 cliff: R falls off the edge. 3 punch: letters grow towards us, R bursts the ring. 4 host: our mascot leans out. 5 invert: closest to the old one, R changes colour past the edge.
Render: `cd engine && npx tsx avatar.ts <outDir> [1-5]` (1600 px), scale to 800x800. The user has not chosen yet.

# Second round: minimal and serious (user, 2026-12-27)
Request: less cartoon, more serious and minimal; the "2" is the hero, not the R.
1 ring: thin ring as the limit, the foot of the 2 cuts through it. 2 edge: black 2 on a yellow disc, its foot runs past the edge and changes colour. 3 fade: lit 2, FAR walks off into the dark. 4 huge: a 2 too big for the frame, cut into a yellow plate.
Font: Inter Tight Black (OFL). Render: `cd engine && npx tsx avatar_min.ts <outDir>`. **Rejected: it looks like a news channel.** The channel is cartoon shorts and long videos about stories that went too far.

# Third round: the old lettering with volume and glow (user, 2026-12-27)
Request: keep the image and style of the current avatar (heavy slanted "2FAR" with two speed bars), white background, yellow glow, black letters with readable, not too heavy 3D. The R smaller and fully inside the frame (it no longer runs off the edge).
Lettering: Anton (OFL), slanted 0.13, widened 1.17, matched to the user's picture.
1 halo: glow behind the word. 2 rim: glow from the edge of the circle, amber sides. 3 drive: 2 large, R small, as if driving away. 4 neon: tight glow round the letters, whitest background.
Render: `cd engine && npx tsx avatar_glow.ts <outDir>`. The user has not chosen yet.
