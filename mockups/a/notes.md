# Mockup A: The Light Arc

## Concept
A full-bleed Istanbul waterfront photograph carries one flat scrim panel low on the start side. In it the city switcher, the edition title and the daylight arc sit together. The arc is the hour control (a native radio group); its horizon line continues as a dotted route to a ringed first-stop marker, and "Explore this route" sits directly under that marker.

## Decisions each skill drove
- frontend-design: spend boldness in one place (the arc, real photograph, no decoration); the title is set in the display serif at 3rem and the selected city in serif too, so type does the identity work. No eyebrow labels, no arrows, no cards.
- design-taste-frontend: one button style (compact off-white fill, not wide, not blue), the first screen says what it is and shows the first stop, flat scrim, the photograph never touched. Equal edges, no caption under the image; the credit is a one-tap disclosure.
- ai-design-skills-arabic: `lang=ar dir=rtl`, logical CSS only, Arabic title lh 1.35 and no tracking, 26 to 30px on phones (clamp 1.625 to 1.9rem), Arabic text face for labels. The SVG is mirrored with scaleX(-1) so dawn sits at the reading start and the route runs toward the end. Turkish names stay in Latin inside `<bdi>`.

## How it works
- Hour control: three native radios (`name=time`) inside a fieldset, placed by percent on the shared arc SVG (viewBox widened to -16 0 356 80 to hold the dawn label margin and the route). Arrow keys work natively; the visible ring is on the label (`:has(:focus-visible)`). Selected state is a bead position plus a thick underline, not colour alone.
- Bead: `getPointAtLength` along the shared track path over `--dur-base` (240ms), instant under reduced motion, snaps to the exact shared bead centres at the end.
- Swap: three stacked photo layers; the new one fades in only after its image has loaded, then title, first stop, theme, bead and URL change together. A token makes the last selection win.
- Crops: per-photo `--pd` (wide frames) and `--pm` (tall frames, phones). Dawn 70% 50% / 100% 66%, afternoon 30% 50% / 34% 40%, dusk 55% 50% / 50% 100%.
- Phone layout: masthead, photograph, then the panel overlapping the photo by 24px, so no subject is under text. The panel is a dark sheet on every theme (the stage behind it is a fixed dark) so scrim contrast does not depend on the page theme.
- Desktop: the panel is 742px wide at the bottom start. In Arabic it stays on the physical left (`inset-inline-end`), because photographs are not mirrored and the ferry and the tower are on the right.

## Measured
- 1440x900, 768x1024, 390x844 and 360x740 (AR): no sideways overflow, no console errors.
- 390x844: panel top at y=542 of 844; arc, all three labels, title, first stop and the action are inside the first screen (labels bottom y=776). Labels 56x44, 88x44, 56x44; action 48px tall; city radios 44px; credit summary 44px.
- Keyboard: focusing Dawn and pressing ArrowRight selects Afternoon and updates `data-time` and the URL (`?lang=en&time=afternoon`).
- Shot sizes: all six under 146 KB.

## Known weaknesses
- On desktop the panel's lower start corner under the title is empty (the title is shorter than the arc column); a calmer fix would place the action there, but that breaks the arc-to-route-to-action sequence.
- The panel hides the lower start part of each photograph: bottom of the red door in the afternoon, the boat at left in the dusk. The subjects survive but it is a cost.
- The dawn tall crop cuts the palace tower on phones to keep the ferry whole; the wide frame shows both.
- The scrim at 0.66 over the bright afternoon doors reads teal; contrast was not re-measured against that pixel area (the token was measured in the specimen).
- Cairo and Siwa are disabled radios with no explanation text (no copy was invented); a tap on them does nothing.
- The mast links (Fieldbook, Colophon) go to dead anchors. Rapid-switch behaviour was reasoned and the token logic is in place, but only a single switch plus a keyboard switch were exercised.
- Mobile Safari: `:has()` and `color-mix()` are required; older browsers lose the checked underline.
