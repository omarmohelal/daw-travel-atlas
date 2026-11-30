# DAW shared mockup foundation

One arc, two scripts. A mockup lives in `mockups/<name>/index.html`, so paths below start with `../shared/`.
Open `specimen.html` to see everything with measured contrast.

## Link it (order matters)
```html
<link href="https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=Instrument+Sans:wght@400;500;600&family=Instrument+Serif:ital@0;1&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../shared/tokens.css">
<link rel="stylesheet" href="../shared/base.css">
<link rel="icon" href="../shared/favicon.svg" type="image/svg+xml">
<script src="../shared/brand.js"></script>   <!-- window.DAWBrand -->
<script src="../shared/content.js"></script> <!-- window.DAW_CONTENT -->
```
Put `lang`, `dir`, `data-time` (dawn, afternoon, dusk) and `data-city` (istanbul, cairo, siwa) on `<html>`.
Change them at runtime to retheme; nested `data-time` or `data-city` on a section also works.

## Tokens
- Space `--sp-1..9` (4px grid), `--gutter`, `--measure`. Radius: controls `--r-control` 2px, panels `--r-panel` 4px, circles `--r-round`.
- Type roles: `.t-display .t-title .t-body .t-label` (sizes `--fs-*`, `--lh-*`, Arabic values switch on `:lang(ar)` or `[dir=rtl]`).
- Fonts: `--font-display` (Instrument Serif, Aref Ruqaa) and `--font-text` (Instrument Sans, IBM Plex Sans Arabic) follow the language.
- Motion: `--dur-instant 80ms, fast 160, base 240, slow 700, arc 900`; `--ease-out`, `--ease-in-out`. All collapse under reduced motion.
- Time ramp: `--surface-0/1/2`, `--ink-0/1/2`, `--line` (decoration), `--edge` (3:1 control boundary), `--focus`, `--on-photo`, `--scrim`.
- City: `--accent`, `--on-accent`, `--detail` (the sun bead). Dusk retunes them automatically.
- Dusk is a true dark theme (surface 0.20 lightness, light ink). Dawn is blush paper, Afternoon is cream.

## Brand (brand.js)
- `DAWBrand.lockup("en"|"ar", {size: 40})` returns HTML. The two forms look alike by design: DAW left, Arabic right, one baseline.
  English led: DAW 100%, Arabic 90%. Arabic led: Arabic first in DOM and reading order at 100%, DAW 82%.
- `DAWBrand.mark({tile: true})` is the compact mark (arc, bead, bar), pure paths. `favicon.svg` is the same file.
- Arc geometry, shared by the hour control and the route line: `viewBox 0 0 240 80`, path `M8 72A112 64 0 0 1 232 72`,
  horizon `M0 72H240`. Bead centres: dawn 13.5,52.2 (7.4% of length); afternoon 120,8 (50%); dusk 226.5,52.2 (92.6%).
  Bead radius 7, stroke 2.5. Draw with `DAWBrand.arcSvg("dawn", {stops: true})` or animate a bead along the path with
  `getPointAtLength(t * length)`. In RTL mirror the SVG with `scaleX(-1)` so dawn sits at the reading start.

## Content (content.js)
`DAW_CONTENT.editions["istanbul-dawn"]` has `headline`, `excerpt`, `caption`, `stops.{en,ar}` (ordered names), `credit`
(creator, license, licenseUrl, sourceUrl), `photo` (wide1920, wide1536, tall1080, tall828, dominant). Also `cities`, `times`, `ui`.
Photo paths are relative to `mockups/<name>/`. Only Istanbul editions are included. Copy was generated from `src/content`.

## Rules
- Never recolour, filter, tint, blur or blend a photograph. Crop (`object-fit`), frame, place, and put text on `.scrim` only.
- Text over a photograph goes in `.scrim` (flat, no blur). Its contrast was measured against the lightest pixel, see specimen.
- No emoji. No em or en dashes in any text. No capitalised eyebrow labels. No decorative gradients. No glass blur.
- Photo credits stay visible or one tap away (creator, licence link, source link).
- Logical CSS properties only (`inline-size`, `margin-inline`, `inset-inline-start`). Test every screen in Arabic at 390px.
- Focus ring is the global `:focus-visible` style; do not remove it. Touch targets 44px or more.
- Regenerate tokens with `node mockups/shared/build-tokens.mjs` (edit the table inside, never tokens.css).
