# Mockup C, the moving map

## Concept
The opening is a hand-drawn schematic map of Istanbul (inline SVG: Golden Horn, Bosphorus, Marmara, the Galata Bridge) with the three hour routes projected from the real lat/lon in `src/content/places.json` (equirectangular, north up, east right in both languages). Choosing Dawn, Afternoon or Dusk moves the camera to that route (400 ms), draws the route line, numbers its stops, and swaps the edition photograph, title and first stop together, with a leader line tying the first stop on the map to the photograph.

## What each skill drove
- frontend-design: the map is the one memorable thing; everything else stays quiet (flat panels, 2px radii, no gradients or glass). Water takes a pale blue per hour, land stays paper. Route colour is the existing `--detail` sun bead, so route, bead and hour arcs read as one system. Stop numbers appear because the stops really are a sequence.
- design-taste-frontend: one section per screen, equal edges, hover/press on the real controls only, no caption under the photo (credit is one tap away behind a "Photo" button: creator, licence link, source link). Copy is only `content.js` plus place names on the map (Golden Horn, Bosphorus, Sea of Marmara, with Arabic equivalents).
- ai-design-skills-arabic: `lang="ar" dir="rtl"`, logical CSS only, hour control starts at the reading start (Dawn on the right) and its arcs are mirrored, the map is never mirrored (`direction: ltr` on the svg only so text anchors stay physical), Arabic title line-height 1.35 and 26 to 32px, no letter-spacing on Arabic, units on the scale bar in Arabic (م, كم).

## Old problems, and how they are handled
No headline column (the title sits on a scrim on the photo), no empty gap (the photo fills the card column to the bottom, the map fills the stage), the button is small and auto-width, the hour control sits in the same panel as the city switcher and above the photo/credit, no truncated labels (all three hour labels and all stop names render in full, labels are placed by a collision pass and a label that cannot fit is hidden rather than clipped).

## Measured
- Overflow: none at 1440x900, 390x844, 360x740 (shot helper and scrollWidth).
- 390x844: hour control bottom 522px, "Explore this route" bottom 792px, page height 844px: map, hour control and action all in the first screen.
- 360x740 (Arabic, afternoon): hour control bottom 430px, action bottom 721px, page 745px (5px of scroll, action still inside).
- Controls 44px or more (city chips 44, hour options 52 to 58, button 48, credit button 44). Radio groups are native, so arrow keys work (they flip in RTL as the browser does).
- Console errors: none. Shots are JPEG, 32 to 80 KB.

## Does the map-first opening read fast enough?
Partly. Honest read:
- It reads as "a route on a map" within a second on desktop, because the red line, numbered stops, the photograph with a leader line and the pale blue water are all visible at once, and the hour control is directly on the map. The camera move on choosing an hour is the clearest cause and effect of the four mockups' ideas: the visitor sees the map answer.
- But the map does not say what DAW is, or why an hour matters. A first-time visitor sees Istanbul geography they may not recognise (no landmarks drawn, just coastlines and three stops), and the Dawn/Afternoon/Dusk labels carry the whole explanation. I judge that a visitor understands "pick a time, get a walk" but not "edited by the time of day" without trying the control. The photograph does the emotional work; the map does the orientation work, and the two compete a little on desktop.
- On a phone the map is small (about 320px tall) and the route is about 40 percent of it; it reads, but the hour control and photo below it do more of the explaining than the map does. I would want real user testing before choosing this on the strength of speed alone.

## Known weaknesses
- Coastlines are my own hand-placed schematic, not surveyed data: believable at city scale, crude when zoomed (straight segments, kinked Golden Horn). A real simplified OSM coastline would fix it. Water and land labels are limited to three water names.
- Route lines are straight segments between stops, not walking paths.
- The camera zooms close (a 100 to 250 m scale bar), so the context of the whole city is only in the minimap, which is small and decorative at the moment.
- Desktop has large quiet areas of land and water around a short route.
- The first-stop close-up from `photo-src/stops/` is not used (1 to 4 MB originals, no web-sized copies, and mockups may not edit outside mockups/c/).
- Cairo and Siwa are present but disabled; nothing explains why.
- Arabic mobile: the first-stop label sits close to its marker on the first-stop pin.
- Mobile first screen has about 50px spare at 844 but is tight at 740. Fonts load from Google Fonts, so first-paint timing in screenshots depended on the network; shots wait 2.5 s.
- "Explore this route" is a dummy anchor (`#istanbul-<time>`).
- Dusk map is dark navy water on purple-grey land; contrast is fine for the route but the coast hairline is quiet.
- The leader line is desktop only and crosses open map; on a very short route it passes over labels (labels avoid it but the pass is greedy).
