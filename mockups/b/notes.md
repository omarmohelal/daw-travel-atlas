# Mockup B, The Contact Sheet

## Concept
Istanbul at Dawn, Afternoon and Dusk are three prints on one sheet, each with its hour name on the photograph and its edition headline in the caption margin below. The three prints are the hour radio group; choosing one grows it into the focal frame, the other two settle into a filmstrip that never leaves the screen, and the title, first stop and "Explore this route" fade in as its caption margin opens.

## Decisions by skill
- frontend-design: one memorable thing, the expand. Everything else is quiet. No text sits on a photograph except the small hour chip on `.scrim`, so every photo is seen whole. Each print keeps its own hour palette (nested `data-time` on the frame), so a cream Afternoon print sits on the dark Dusk page like real paper. The caption margin is the contact-sheet device, not decoration.
- design-taste-frontend: no gradients, glass, numbered markers or caps labels; one button style (a compact filled rectangle, never wide); one 4px radius; type roles from the tokens; hover is an outline ring, not a lift or zoom.
- ai-design-skills-arabic: `dir=rtl` and logical CSS, so the focal frame moves to the right and Dawn is at the reading start. Arabic headlines use line-height 1.35 (strip) and 1.5 (compact), no letter-spacing, 24px on phones (max 32). Arrow keys swap in RTL. The hour chip stays on the photo's physical right in both directions (the only physical choice, because photographs are not mirrored). Arc glyph is mirrored with `scaleX(-1)` in RTL as the README says.

## Motion
Frames are absolutely placed by slot (0 focal, 1 and 2 strip) with CSS geometry per breakpoint. A selection only changes `data-slot`, and `inset-inline-start`, `inset-block-start`, `inline-size`, `block-size`, the photo area and the caption height all transition together in 360ms (`--dur-base` x 1.5, 0.015ms under reduced motion). Boxes resize, nothing is scaled, so photographs never stretch, and `object-position` also eases between the big and small crop. Caption text cross-fades with a delay so it appears as the frame arrives. The radio waits for `img.decode()` and a token makes the last selection win.

## Crops (object-position)
Dawn big 52% 55%, small 44% 62% (Topkapi spire and ferry both in frame at every size). Afternoon 24% and 14% (the red and yellow painted doors). Dusk 80% and 86% (Maiden's Tower).

## Measured
- 1440x900: no sideways overflow, no console errors, three frames and masthead on the first screen; selected frame 850x735, strips 480x360.
- 390x844 and 360x740 (EN and AR): all three frames end at y=668 at 360x740 and about 770 at 390x844, inside the first screen; innerWidth equals device width (a hidden caption block overflowed at 360 and was fixed with `overflow: hidden` on the strip).
- Keyboard: ArrowRight twice from Dawn lands on Dusk, focus follows, roving tabindex is [-1, -1, 0], URL becomes `?lang=en&time=dusk`. Reduced motion: slots swap instantly.
- Smallest interactive box in the masthead and frames is 44px tall.

## Known weaknesses
- The phone filmstrip photos are short (about 100px), so the Dawn and Afternoon thumbs show a band of the scene, not the whole subject; the hour chip covers a third of a thumb's width.
- Slots reorder frames visually (selected always leads), so the on-screen order of the three frames is not always Dawn, Afternoon, Dusk. Arrow keys follow the logical order.
- Credit wraps to two or three lines on phones (Arabic worst) and pushes the page just past the first screen at 360x740; the hour control is unaffected.
- Photographs are loaded all at once (about 3 x 100KB at 1536w); a real build would prioritise the selected one.
- Cairo and Siwa are inert chips with one line of note copy that I wrote ("This preview shows the Istanbul edition only", plus an Arabic version); "Explore this route" links to a placeholder anchor.
- Not checked: Dusk Arabic at 360, tablet landscape, forced-colors mode. 768x1024 was checked for overflow only (none).
