# Mockup D, The Day Index

**Concept.** Typography leads: the three Istanbul edition headlines, set whole, form a contents-page index, and the index is the hour control (a radio group, each row is the hour name plus its headline). The selected row grows to display size and opens to the first stop and "Explore this route"; the other two stay readable as alternatives, and the photograph beside (above on phone) follows the selection.

## What each skill drove
- frontend-design: one memorable thing (the scale jump of the selected headline, 84px against 40px, with Instrument Serif and Aref Ruqaa as the display voice); everything else quiet. No numbered markers, no caps labels, no card chrome. Structure encodes state: a 2px ink rule and a filled sun bead mark the selected row, hairlines and hollow beads the rest. The bead echoes the brand arc.
- design-taste-frontend: the old problems are removed by layout, not decoration. No whole column for a headline, no wide button (the action is content width, inside the row), no truncation, city and hour choices adjacent, credit sits on the photograph as a scrim chip so no control follows it. Motion only answers a choice: row expand and photo crossfade, 240ms, via tokens.
- ai-design-skills-arabic: Arabic index art-directed on its own: Aref Ruqaa 2.1rem rows, selected up to 4.4rem on desktop, line-height 1.4 to 1.5, no letter-spacing, 28px selected and 24px others on phone, logical CSS only, hour label at the reading start, arrow keys flip in RTL. Turkish place names stay Latin where they appear (Üsküdar is Arabic-spelled as in content.js; stops follow content).

## Behaviour
Radio group with roving tabindex, ArrowUp/Down always, Left/Right follow reading direction, Home/End. The Explore link lives beside the radio, not inside it, and is `inert` when its row is closed. Photo swaps only after the new image loads; a token makes the last choice win. `data-time`, `lang`, `dir`, `?lang=&time=` and replaceState are wired. Cairo and Siwa are present but aria-disabled (no invented copy). Photo credit is a details chip: creator visible, licence and source links one tap away.

## Measured
- No sideways overflow at 1440x900 and 390x844; 360x740 checked for dusk and afternoon Arabic.
- Phone first screen, selected row's action bottom edge: 695px (EN dusk, 360x740), 734px (AR dusk, 360x740), 654px (AR afternoon). All three rows plus action fit; photo visible.
- Targets 44px or more for rows, city options, masthead links, credit summary and links.
- Keyboard test: ArrowDown twice from Dawn lands on Dusk, URL and data-time update, dusk photo loads.
- Shots are all under 90 KB.

## Known weaknesses
- Selecting a row changes the heights of the list, so rows below the selection move; the photo does not, but the eye must follow.
- Font-size transition on the headline reflows text during the 240ms; acceptable at this size, not free.
- Desktop leaves about 130px empty under the index at 900px tall, and the photo is a fixed 4:5 crop (the dawn crop cuts sky; subject framing is not tuned per photo).
- Dawn and Afternoon unselected headline contrast uses ink-1 and was not separately measured.
- Credit chip text is small (13px) over a photograph; on phone the Arabic chip covers part of the water.
- City switcher is inert for Cairo and Siwa and gives no explanation text.
- Fieldbook and Colophon links are placeholders; Explore this route does not navigate anywhere.
- Fonts come from Google Fonts, so a first load without network falls back to system serif.
