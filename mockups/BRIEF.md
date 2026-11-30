# Opening mockups: shared brief

Four standalone HTML mockups of the DAW / ضَوّ opening screen, built on real Istanbul content, so the owner can pick one.
Each lives in `mockups/<letter>/` (`index.html`, `style.css`, `app.js`) and uses the shared foundation in `mockups/shared/`
(read `mockups/shared/README.md` first and follow it exactly; open `mockups/shared/specimen.html` for tokens in use).

## What the opening must do
- One focal photograph. A concise edition title. A discoverable, labelled three-choice hour control (Dawn, Afternoon, Dusk)
  that is a real radio group: arrow keys work, visible focus, targets 44px or more, all three labels fully visible, never truncated.
- A compact city switcher (Istanbul, Cairo, Siwa). Only Istanbul has content: the other two may be present but show the
  Istanbul edition is the one demonstrated (do not invent Cairo or Siwa copy).
- One clear route action: "Explore this route" (Arabic from content.js `ui`). Show only the first stop of the route on the opening.
- Masthead: shared lockup (`DAWBrand.lockup`), Fieldbook, Colophon, and the language link (English to العربية and back).
- Photo credit visible or one tap away (creator, licence link, source link).
- Choosing an hour must produce an unmistakable result: photograph, edition title and first stop change together. Keep the old
  photo visible until the new one has loaded, then swap; the last selection always wins on rapid switching.
- Transitions 400ms or less, through the motion tokens; under `prefers-reduced-motion` changes are instant.
- `data-time` and `data-city` on `<html>` drive the theme (Dawn blush, Afternoon cream, Dusk dark).
- URL params `?lang=en|ar&time=dawn|afternoon|dusk` set the initial state, and the address updates on change (replaceState).

## Arabic
- `?lang=ar` gives `lang="ar" dir="rtl"`, Arabic copy from content.js, logical CSS only. Read the installed skill
  `ai-design-skills-arabic` and follow it: Arabic titles get their own line height (about 1.35), no letter-spacing on Arabic,
  26 to 32px maximum title size on phones so diacritics never collide, mixed-script names (Turkish place names) read correctly.
- The hour control follows reading direction in Arabic (Dawn at the reading start). Maps, if any, are never mirrored.

## Hard rules
- Never recolour, filter, tint, blur or blend a photograph. Crop with object-fit and object-position only. Text over a photo sits on `.scrim`.
- No emoji, no em or en dashes in any visible text, no all-caps eyebrow labels, no decorative gradients, no glass blur, no invented facts.
- Works at 1440x900, 768x1024, 390x844 and 360x740 with no sideways scroll and the hour control fully visible on the first phone screen.
- No external images or libraries beyond the Google Fonts link in the README. No third-party screenshots.

## How to check your work
Serve: the repo root is served by `python -m http.server 3212 --bind 127.0.0.1 --directory .`
(start it in the background if `curl -s localhost:3212/mockups/BRIEF.md` fails). Screenshot with the project helper:
`node scripts/shot.mjs "<url>" <out.jpg> [--w 1440 --h 900] [--mobile --w 390 --h 844] [--do click:<css>] [--wait 800] [--reduce]`
(run from the repo root; it prints sideways overflow and console errors). Look at every shot you take.

Save these six final shots in `mockups/<letter>/shots/` (JPEG, under 240 KB each):
`d-en-dawn.jpg` (1440x900), `d-en-dusk.jpg` (1440x900, after clicking Dusk), `d-ar-dawn.jpg` (1440x900, `?lang=ar`),
`m-en-dawn.jpg` (390x844 mobile), `m-en-dusk.jpg` (390x844, after tapping Dusk), `m-ar-dawn.jpg` (390x844, `?lang=ar`).
Then write `mockups/<letter>/notes.md`: the concept in two sentences, the decisions each loaded skill drove, what you measured,
and the known weaknesses honestly.

Do one build, one batched screenshot round, one fix round, one confirming round. Then stop.
