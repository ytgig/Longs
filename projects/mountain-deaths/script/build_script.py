import re
from parts import PARTS
plain = lambda tx: re.sub(r'\s*\[[^\]]*\]\s*', ' ', tx).strip().replace('  ', ' ')
words = sum(len(plain(tx).split()) for _, tx, _ in PARTS)
H = f"""# The Most Painful Mountain Sports Incidents Ever — script v3.1 for publication (2026-12-21)

Horizontal 16:9, three entries, worst last. **{words} words** ≈ {words/3.52/60:.1f} min of speech at the Young Jamal pace (3.52 words/s), about **6.5 min** with the pauses kept.

**How every entry is built (user rule, 2026-12-21, for all scripts):** a short "normal" — how good they were and how ordinary this was for them → "But this time…" → BAM → the injuries in detail: what hit what, what happened to the body, what was left, how it ended. The time before the injury is short; the injury is the longest part. Never "he died of multiple injuries": the injuries are described as they are on record, and if the record has no details, the script says so instead of inventing them.
Delivery devices kept from the reference: incident name read as the title, "But then / But this time", "Like…", "Here's what that means", "The worst part", the "don't look up the real footage" aside before #1, a pop-culture aside, the "Once again…" recap, the outro moral and our sign-off ("stay in one piece").
Hook (user's own wording, 2026-12-21): one line per entry with what hit them or what they went through — never that they died — then "Welcome to the most painful incidents in mountain sports." We always say **incidents**, never "deaths" (the reference channel says deaths; this is our difference).

Title options: "The Most Painful Mountain Sports Incidents Ever" / "The Most Painful Incidents in Mountain Sports".

## Structure and the volcano meter
| Part | What | Volcano (top-left) |
|---|---|---|
| 1 | Hook: three injuries, then the host | asleep, one rumble on "only get worse" |
| 2–3 | #3 The Bond Incident — Mark Sutton, wingsuit, 2013 | wakes up, smoke — PAINFUL |
| 4–5 | #2 The Avalanche Incident — Estelle Balet, avalanche, 2016 | cracks glow, lava bubbles — HORRIFYING |
| 6 | Aside: don't look up the real footage | rumbling |
| 7–9 | #1 The Safety Net Incident — Gernot Reinstadler, downhill, 1991 | full eruption, nonstop lava — NIGHTMARE |
| 10 | "Once again" recap, outro, sign-off | settles back to sleep |

## Injury accuracy (what is on record = what we say and show)
| Who | On record | What the script says / the animation shows |
|---|---|---|
| Sutton | hit a rocky ridge at 200–250 km/h (125–155 mph, police); line "too close to the ground"; died instantly; injuries so severe he could only be identified by DNA | the speed as a 50-storey fall onto stone (physics: 125 mph ≈ a 160 m fall); nothing but fabric between him and the rock; body damaged beyond recognition, DNA needed; shown: body smashed and destroyed beyond recognition on the ridge |
| Balet | a slab broke under her; thrown into a much steeper neighbouring couloir crossed by rock bands; carried ~1 km down the rock bands; helmet, beacon, airbag; dug out by the film crew before the rescuers (Air-Glaciers, ~20 min); CPR failed; died at the scene of the fall | the fall described step by step (washing machine at up to 80 mph, one rock band after another, hit after hit); the script says plainly that the exact injury list was never published and none is invented |
| Reinstadler | skis caught an edge; into the coarse-mesh net at full speed; a ski tip caught in the net; pelvis split; severe tears of the lower-body blood vessels; right leg almost torn off; blood trail metres long; emergency doctors at once, helicopter to Interlaken, six-hour emergency operation, many transfusions; internal bleeding not stopped; died 0:43, 19 Jan 1991 | all of it, in that order, plus why a split pelvis bleeds so much (big vessels along the pelvis; ~5 litres of blood in a body) |

## Verified facts (sources)
- **Sutton:** 14 Aug 2013, Trient area near Martigny, Valais; 42; very experienced wingsuit pilot (ITV); a year earlier jumped from the top of the Eiger and glided for minutes before landing with friends (NPR); Bond double at the London 2012 opening with Gary Connery as the Queen; ~20 top flyers at a three-day filming event (first day); jumped ~11 a.m. from a helicopter at 3,300 m (10,800 ft) with a friend; police: trajectory too close to the ground, impact 200–250 km/h, died instantly; identified only by DNA; thermal winds examined. — ITV (itv.com/news/update/2013-08-15/olympic-stuntman-likely-to-have-crashed-at-125mph; …/olympic-parachutist-was-experienced-with-wing-suits), NPR (npr.org/sections/thetwo-way/2013/08/27/215784315), The Local/AFP, Star Tribune/AP, swissinfo, Wikipedia "Mark Sutton".
- **Balet:** born 19 Dec 1994; FWT champion 2015 (youngest ever) and 2016; 19 Apr 2016 just after 8 a.m. on Le Portalet above Orsières, filming her first film; Géraldine Fasnacht rode first; a small slab broke as Estelle passed, throwing her into a much steeper couloir crossed by rock bands; carried nearly 1 km down the rock bands; helmet, beacon, airbag; already dug out by the film crew when Air-Glaciers rescuers arrived ~20 min later; resuscitation failed, died at the scene. — Le Temps ("Estelle Balet, la ligne brisée"), swissinfo/Keystone-ATS (FR), Le Nouvelliste, National Geographic, Washington Post/AP, TRT/Valais police, Wikipedia.
- **Avalanche speed:** slab avalanches reach 60–80 mph within ~5 s (Utah Avalanche Center).
- **Reinstadler:** born 24 Aug 1970 (20); qualifying run 18 Jan 1991, Lauberhorn, Wengen (longest World Cup downhill, 4.48 km); skis caught an edge in the Ziel-S, into the coarse-mesh net at full speed; ski tip caught; pelvis split, severe vascular injuries, right leg almost torn off; blood trail several metres; immediate emergency doctors, helicopter, six-hour emergency operation with many transfusions at Interlaken; internal bleeding not stopped; died 0:43 on 19 Jan; the Wengen races cancelled; finer net mesh afterwards; plaque since 1992. — taz ("Gedenken an Gernot Reinstadler"), sport1, derStandard, ORF, plattformj.ch, Washington Post (19 Jan 1991), UPI 1991, Wikipedia.
- **Medicine/physics (general):** an adult body holds about 5 litres of blood; large vessels run along the pelvis, so pelvic fractures can bleed massively; 125 mph = 56 m/s ≈ the speed after a ~160 m (≈50-storey) fall.

## Script (voice parts = scene boundaries)
"""
body = ""
for i, (t, tx, v) in enumerate(PARTS, 1):
    body += f"\n### Part {i} — {t}\n{plain(tx)}\n\n*Visual:* {v}\n"
ev = "\n\n".join(tx for _, tx, _ in PARTS)
tail = f"""
## ElevenLabs v4 version (same words, tags only)
```
{ev}
```

## Cast (non-NPC = designed hero; NPC = plain crowd style)
- **Host — non-NPC (our mascot):** stout bean, big orange beanie with pom-pom, navy hoodie, band-aid on the nose. Talks with the voice (mouth from the voice envelope).
- **Mark Sutton — non-NPC:** dark short hair; Bond tux and bow tie in the 2012 flashback; red wingsuit and dark helmet in the Alps.
- **"The Queen" (stuntman Gary Connery) — non-NPC:** stout man in a pink dress, big white curly wig, pearls, handbag, stubble.
- **Sutton's friend — NPC:** grey wingsuit, helmet camera.
- **Estelle Balet — non-NPC:** teal jacket, yellow knit beanie, long blond hair, snowboard; trophy on the podium.
- **Her friend rider, camera operator, rescuers (red jackets), pilots — NPC.**
- **Gernot Reinstadler — non-NPC:** lanky, red race suit, white helmet with a red stripe, goggles, skis and poles.
- **Doctors, nurses, race workers — NPC.**
All are our own cartoon designs, not traced from photos of the real people.

## Notes
- First 30 s: words name the injuries, pictures cut a frame before them (keeps the video safer for ads). Injuries are shown in full from #3 on.
- On-screen text only on title cards, the volcano label and date stamps.
- Length ≈ 6.5 min with pauses. YouTube allows mid-roll ads from 8:00; a fourth entry would get there.
"""
open('SCRIPT.md', 'w').write(H + body + tail)
open('eleven_v4.txt', 'w').write(ev + "\n")
# check: tagged text minus tags == plain text
for _, tx, _ in PARTS:
    assert plain(tx) == re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', '', tx)).strip()
print(words)
