# Case study: DAW, the Light Table direction

DAW is a bilingual (English and Arabic) travel atlas: Istanbul, Cairo and Siwa, each at dawn, afternoon and
dusk. Nine editions, each with a route of stops that can be saved to a fieldbook. Two earlier redesigns were
rejected as dated and weak. The owner pointed at GetLayers templates as the level of finish wanted. The older
directions had to stay online, so the new one was built beside them at `/table/`.

## 1. Anti-reference

All rejected openings shared one structure: a full-bleed photograph with the headline on top and a control
strip under it. Changing fonts and colours had not changed that. The rule taken from this: the next opening
must not be one photograph with type on it.

## 2. References (November 2026)

Evidence level is the honest part of this table.

| # | Reference | Evidence | What was taken |
|---|---|---|---|
| 1 | Wanderlust (getlayers.ai) | preview video | every destination visible at once, one comes forward |
| 2 | Aerra (getlayers.ai) | preview video | floating pill navigation; a light section sliding over the hero |
| 3 | Altitude (getlayers.ai) | preview video | the page changing mood with the hour (night hero) |
| 4 | Brewns (getlayers.ai) | preview video | a time control as the main interaction (clock dial idea) |
| 5 | Faro (Framer, live) | DOM measured, desktop | rounded cards on a calm ground, 4:3 cards, 72 px display |
| 6 | Heading Northwest (Framer, live) | DOM measured, phone seen | very large display type (108 px), tight line height |
| 7 | Wayfare (Framer, live) | DOM measured, phone seen | itinerary beside a sticky rail, the model for route and map |
| 8 | React Bits, Flowing Menu | live demo | row hover that reveals a picture; considered for the city list |
| 9 | React Bits, Stack | live demo, click did not respond | a pile of cards for saved places; idea only |
| 10 | Awwwards travel listing | listing only | nothing specific. A weak reference, kept to show the gap |
| A | ElseWhere (Framer, live) | carousel tested, phone at 375 | an editorial visual atlas: index as the opening |
| B | shadcn.io Featured Hero Gallery | click and Enter tested | thumbnail swaps the featured picture |

Disclosed gaps: the four GetLayers items are recorded videos, so their type sizes are estimates and their
phone layouts were not seen. Faro on a phone was not verified. Codrops was skipped (WebGL). No Webflow demo
link could be found; the lapa.ninja travel address returned not found; curated.design and 21st.dev were not
opened. A and B were added because 10 was too weak to count.

Patterns that repeated: pill navigation 38 to 83 px high; display type 64 to 108 px at line height 0.95 to
1.05; section headings 44 to 64 px; card radius 12 to 24 px, pills fully round; hero 16:9, cards 4:3;
transitions 250 to 700 ms ease-out; on phones a 32 to 44 px headline and 16 px side padding.

## 3. Reference matrix

Direction in one sentence: **a light table, where nine photographs lie in a three by three grid of cities
and hours beside one large print, and the whole page takes the colour of the chosen hour.**

| Decision | Source | What was taken, and how it changed |
|---|---|---|
| Opening composition | B, with 1 | featured picture plus thumbnails; the 1 plus 4 strip became a 3 by 3 table because the content is exactly cities by hours |
| Navigation | 2 | floating pill; on phones it becomes a dock at the foot |
| Destination and hour discovery | 1 and 4 | all options visible at once; the hour is a radio group heading the columns, cities are links heading the rows |
| Route detail | 7 | list beside a sticky map; on phones the map becomes a sticky strip |
| Gallery | A | the index is the gallery: no separate gallery section was built |
| Saved places | 5 (9 considered) | flat rounded cards grouped by edition; the pile from 9 was dropped because its interaction could not be verified |
| Typography | 6 | one grotesque with width and optical size axes at large sizes; Arabic has its own face |
| Motion | 3 | the page tint follows the hour; photographs cross-fade over 700 ms |
| Mobile | 6 and 7 | card, then the whole table in the first screen, then text |
| Arabic | none | designed, not referenced: Readex Pro first in the font list, no tracking, taller lines |

## 4. Three prototypes

Single HTML file, real photographs and copy, both languages, all nine editions switchable.

- **A. Cinematic**: inset rounded screen, serif display, a day line along the bottom. Well finished, and the
  rejected structure again. It was the control.
- **B. Editorial magazine**: a giant condensed city name with a portrait plate. The fitted word broke in
  Arabic and the photographs became small.
- **C. Interactive gallery (Light Table)**: chosen. It is the only one that shows the whole product (three
  places, three hours) without reading, it is unlike the rejected openings, the table survives on a phone,
  and cards on a tinted ground carry the inner pages without a second language of design.

Grafted from A: the rounded inset card for the featured photograph. From B: the very large city word beside
the table on desktop.

## 5. Build notes

- Own stylesheet (`src/app/table.css`) selected by a build-time alias, so none of the older CSS loads.
- Own opening component (`src/components/AtlasTable.tsx`); shared route, fieldbook and credits markup
  restyled through the same class names. URLs, storage and test hooks unchanged.
- Tokens: paper `#f3f1ee`, ink `#141312`, one accent per hour (dawn `#f2541b`, afternoon `#1668e3`,
  dusk `#ffb347` on `#121118`).
- Fonts: Bricolage Grotesque (Latin display and text), Readex Pro (Arabic display).

## 6. Defects found, and what each changed in the skill

| Defect met while building | Fix in DAW | Rule it added |
|---|---|---|
| Arabic headings rendered in an Arial-like fallback, not the Arabic web font | Arabic face listed first under `html[lang="ar"]` | `arabic-rtl.md`, "Font order is a trap" |
| Two controls for one state (row header and cell) risked two `aria-current` values | one `aria-current` holder per picker, asserted in tests | `motion-recipes.md` 3 and `browser-review.md` checks |
| Renaming the export folder failed while the preview server was running (Windows, EPERM) | each design exports to its own folder, then copies | `browser-review.md`, traps |
| The shared not-found page did not know the new design's routes until every design was rebuilt | full rebuild after adding a design | `browser-review.md`, traps |
| A reference that was only a listing page contributed nothing | two live replacements added and disclosed | SKILL.md step 1, "a listing thumbnail is not a design" |
| Four named references were videos, not pages | sizes labelled as estimates, phone marked not seen | the seen, measured, tested tags |
| Prototype B's fitted uppercase word broke in Arabic | B lost; rule recorded | `composition-recipes.md` 3, known trap |
| Prototype A repeated the rejected structure | treated as a control | SKILL.md step 3, check against rejected directions |
| A browsing subagent ran one read-only script in the wrong browser tab | disclosed to the owner; nothing changed | SKILL.md step 1, narrow brief and safety rules for browsing agents |
| The skill's own `review-shots.cjs` failed on first use: it loaded a Playwright copy whose browser was not downloaded | load the test runner's copy first, fall back to installed Chrome or Edge | the script itself; "run the bundled script once before trusting it" |
| A screenshot script used place ids that do not exist, so the saved count looked wrong | ids taken from the data file | `browser-review.md`, operate with real data |

## 7. Capability table

| Capability | Decision it produced | Evidence |
|---|---|---|
| frontend-design | plan before code; no single-photo hero, no caps labels, numbering only on the real stop sequence | prototype comparison shots; opening screenshot |
| impeccable (critique) | first review pass: route chips fill the side column, dimmed rows at 0.6 | pass 1 and pass 2 screenshots |
| design-taste-frontend | one section per screen for the opening; equal side edges | 1440 opening screenshot |
| impeccable animate, design-motion-principles | one cross-fade and one tint, nothing on scroll; reduced motion zeroes the tokens | reduced-motion test in the suite |
| theme-factory approach | three hour themes as complete token pairs | dawn, afternoon and dusk screenshots |
| figma-design-to-code | no Figma source existed. Substituted by measured frames of the chosen local prototype | prototype C shots beside the built opening |
| Playwright | screenshots at five widths, the test suite, the recorded interaction | test output; video |
| brand | nine-dot grid mark beside the wordmark, reused in the empty fieldbook | masthead and empty state screenshots |
| ui-craft | brief first; states for every control; a designed empty state | fieldbook empty and full screenshots |
| kit-style | the "soft floating shell" family vocabulary: big radii, flat cards, one accent | opening and route screenshots |
| ai-design-skills-arabic, elayadesign/ai-design-skills | consulted through the owner's local copies read on 2026-11-28: logical properties, taller Arabic line height, Latin names kept in Latin, check at 390 | Arabic phone screenshot |

Not available or not done: no Figma file; paid GetLayers prompts and source were not opened; Safari, Firefox
and real phones were not tested; contrast and loading speed were not measured.


## Second use: the Day direction (scroll-driven)

The owner rejected the still directions and asked for a site that moves with the scroll, at the level of
current template galleries, using free tools only. The skill was run again from step 1.

- **References**: template gallery pages were read for their written descriptions of motion (their live
  previews could not be operated headless), and four live travel demos were scrolled by script to count
  screens, scroll libraries and what changed. Vocabulary taken: a giant name behind the subject, a media
  window that moves, stacked cards, one beat per screen. No layout, copy or asset was taken.
- **Prototypes**: three moving openings in one HTML file with the real photographs: A the sun as a window,
  B a stack of magazine cards per hour, C cursor reveal with a sideways gallery. Each was recorded as video
  and as a contact sheet on desktop and phone. A won; B's stacked cards became the cities section.
- **Interior page**: the same method was used on the route page: the order line on the map draws itself as
  the list of stops scrolls and each pin appears when the line reaches it.
- **Review**: two passes at 360, 390, 768, 1024 and 1440 in both languages, with a script that also reports
  controls outside the screen and text overlapping controls. Pass 1 found the Arabic kicker sitting on the
  sun on phones; pass 2 was clean after the phone positions changed.
- **What the skill gained**: the scroll scene recipe and its five traps in `references/motion-recipes.md`,
  and the rule in SKILL.md that a scroll scene needs a real ordered axis.
- **Measured**: throttled phone profile (CPU x4, 1.6 Mbps), local build: opening LCP 1.9 to 4.0 s over three
  runs (median 2.1 s), route 3.8 s; Light Table opening on the same machine 3.9 s.
- **Not done**: Figma was not used; paid template source and prompts were not opened; Safari, Firefox and
  real phones were not tested; no WebGL.
