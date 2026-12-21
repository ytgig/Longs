import re
from parts import PARTS
plain = lambda tx: re.sub(r'\s*\[[^\]]*\]\s*', ' ', tx).strip().replace('  ', ' ')
words = sum(len(plain(tx).split()) for _, tx, _ in PARTS)
H = f"""# The Most Painful Mountain Sports Deaths Ever — script v2 for publication (2026-12-21)

Horizontal 16:9, three entries, worst last. **{words} words** ≈ {words/3.52/60:.1f} min of speech at the Young Jamal pace (3.52 words/s), about **7 min** with the pauses kept.
Delivery copied from the reference ranking video (structure and devices, our own words): incident name read as the title, a sensory opening with time and place, who the person was, an "imagine" or "by the way" explainer with one hard number, the turn ("But then, in an instant…" / "Like, the whole slope."), the injury told exactly as it is on record, "The worst part?", an investigation or rescue beat, a one-line moral, the "don't look up the real footage" aside before the last entry, a pop-culture aside, the "Once again…" injury recap, and the outro moral with our own sign-off ("stay in one piece").
Hook: the first three lines name the three injuries, so from second one the viewer knows this is about injuries.

Title options: "The Most Painful Mountain Sports Deaths Ever" / "The Most Painful Deaths in Mountain Sports".

## Structure and the volcano meter
| Part | What | Volcano (top-left) |
|---|---|---|
| 1 | Hook: three injuries, then the host | asleep, one rumble on "only get worse" |
| 2–5 | #3 The Bond Incident — Mark Sutton, wingsuit, 2013 | wakes up, smoke — PAINFUL |
| 6–8 | #2 The Avalanche Incident — Estelle Balet, avalanche, 2016 | cracks glow, lava bubbles — HORRIFYING |
| 9 | Aside: don't look up the real footage | rumbling |
| 10–13 | #1 The Safety Net Incident — Gernot Reinstadler, downhill, 1991 | full eruption, nonstop lava — NIGHTMARE |
| 14 | Outro and sign-off | settles back to sleep |

## Injury accuracy (what is on record = what we show)
| Who | On record | What the animation shows |
|---|---|---|
| Sutton | hit a rocky ridge at ~125 mph (police est. 200–250 km/h); died instantly; injuries so severe he could only be identified by DNA | the body smashes into the rock and is destroyed beyond recognition; torn wingsuit, helmet flying; aftermath with rescue helicopter |
| Balet | swept by a ~1 km avalanche, carried ~3,000 ft through a rocky ravine; had helmet, beacon, airbag; dug out, rescuers flown in, resuscitation failed; died at the scene of her injuries | repeated impacts with rocks inside the slide, airbag inflating, rescuers digging and doing CPR; no specific wound is invented because none is on record |
| Reinstadler | ski tip caught in the safety net in the Ziel-S; "nearly torn apart"; pelvis split, lower-abdomen blood vessels torn, right leg nearly torn off; blood trail several metres across the snow; transfusions in Interlaken; died 0:43, 19 Jan 1991, bled to death | leg locked in the net while the body flies on; the hips split; the right leg tears almost off at the hip and hangs by a strip; metres-long blood trail; blood bags in hospital |

## Verified facts (sources)
- **Sutton:** 14 Aug 2013, Trient area near Martigny, Valais; 42; former British Army officer (Gurkha Rifles); Bond double at the London 2012 opening with Gary Connery as the Queen; one of ~20 top wingsuit flyers gathered to film; jumped ~11 a.m. from a helicopter at 3,300 m (10,800 ft) with a friend; police: line "too close to the ground", impact 200–250 km/h, died instantly; identified by DNA; thermal winds examined; 13th wingsuit death of 2013; Connery: "know your limits… live to tell your stories". — ITV (itv.com/news/update/2013-08-15/olympic-stuntman-likely-to-have-crashed-at-125mph), The Local (thelocal.com/20130814/british-wingsuit-flyer-dies-in-swiss-alps; AFP quote apiwp.thelocal.com/?p=40592), Star Tribune/AP, swissinfo, Wikipedia "Mark Sutton".
- **Balet:** born 19 Dec 1994; youngest FWT champion (2015), title defended at Verbier 2 Apr 2016; 17 Apr post "Can't wait for more filming next week"; 19 Apr 2016 ~8 a.m. on Le Portalet above Orsières, filming her first film; second rider through a ravine, the first was not caught; avalanche ~1 km, carried ~3,000 ft; helmet, beacon, airbag; Air Glaciers rescue, freed, resuscitation failed, died at the scene of her injuries. — National Geographic, NBC News, Fox/AP, TRT/Valais police, BuzzFeed News, Wikipedia "Estelle Balet".
- **Avalanche speed:** slab avalanches reach 60–80 mph within ~5 s (Utah Avalanche Center).
- **Reinstadler:** born 24 Aug 1970 (20); qualifying run 18 Jan 1991 on the Lauberhorn, Wengen (longest World Cup downhill, ~4.5 km); caught an edge and lost control in the Ziel-S (~5 m between rocks and net); a ski tip caught in the net; pelvis split, lower-abdomen vessels injured, right leg nearly torn off; blood trail metres long; several transfusions at Interlaken hospital; died 0:43 on 19 Jan, bled to death; the three Wengen races cancelled; net mesh made smaller; plaque at the finish since 1992. — derStandard (derstandard.at/story/2000123414870), sport1, plattformj.ch/artikel/160290, UPI 1991, Wikipedia "Gernot Reinstadler", Wikipedia "1990–91 FIS Alpine Ski World Cup".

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
- Length ≈ 7 min. YouTube allows mid-roll ads from 8:00; if mid-rolls matter, a fourth entry or longer stories would get there.
"""
open('SCRIPT.md', 'w').write(H + body + tail)
open('eleven_v4.txt', 'w').write(ev + "\n")
# check: tagged text minus tags == plain text
for _, tx, _ in PARTS:
    assert plain(tx) == re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', '', tx)).strip()
print(words)
