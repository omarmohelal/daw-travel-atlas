# Composition recipes

Six openings and page patterns that came out of the studied references. Each lists when it fits, what it
needs, how it is built, what happens on a phone, and its accessibility and performance notes. Numbers are
starting points measured or estimated from references; tune them against screenshots.

## 1. Light table (featured item beside a grid of all items)

- **Use when** the whole catalogue is small and has two axes (place by time, product by colour, room by
  season). The opening is the index.
- **Assets**: one large crop and one small thumbnail (about 640 px wide) per item; a phone crop of the large
  one with its own focal point.
- **Construction**: two columns, about 7 to 5. Left: a rounded card (radius 24 to 34 px) holding the featured
  photograph, a small glass chip, the headline (clamp 2 to 4.6 rem, tight) and one pill action. Right: a short
  label, one very large word naming the current row, the summary, then a CSS grid with a header row and a
  label column. Row and column headers are real controls (links for one axis, a radio group for the other),
  every cell is a link, and one state object drives all of them. Rows other than the current one are dimmed
  to about 60 percent.
- **Mobile**: card on top at about half the screen height, the grid directly under it so every column header
  is in the first screen, the giant word hidden, navigation moved to a dock at the foot.
- **Accessibility**: radios keep arrow keys; cells get a full label ("Cairo, Dusk: headline"); the selected
  cell is shown by an outline, not colour alone; focus ring visible on the label that wraps a hidden radio.
- **Performance**: preload only the featured crop. Thumbnails are small fixed files. Cross-fade stacked layers
  for one axis only (three layers), never all items.

## 2. Inset cinematic screen

- **Use when** one photograph can carry the page and nothing like it was already rejected.
- **Assets**: a wide crop with a calm third for text, a tall crop for phones.
- **Construction**: the photograph in a card inset 8 to 12 px from the viewport with a 24 to 30 px radius, a
  gradient scrim only where text sits, serif or light display type at 5 to 7 vw, a pill action, and the
  secondary control as a line with stops along the bottom edge.
- **Mobile**: same card, headline to about 2.5 rem, secondary choices as a row of small pills over the image.
- **Accessibility**: measure text contrast over the brightest part of the photograph, not the average.
- **Performance**: this is the largest paint on the page; preload the exact crop the picture element will
  choose.

## 3. Editorial masthead (giant word and a plate)

- **Use when** the name itself is the image and the content is long-form.
- **Assets**: a portrait plate (4:5), a display face with a narrow, heavy cut.
- **Construction**: rules above and below a strip of section links, the name set to the full measure by
  fitting font size to width, the plate overlapping the word, headline and summary in a narrow column, and a
  numbered list as the index.
- **Mobile**: the word stays full width, the plate overlaps its lower edge, the list becomes three columns of
  labels.
- **Accessibility**: the giant word is decoration when the real heading says the same; hide it from
  assistive technology.
- **Performance**: fitting text needs the font loaded; fit again on `document.fonts.ready` or the word jumps.
- **Known trap**: uppercase fitting does not carry over to joined scripts. Give the second script its own
  size rule.

## 4. Route or itinerary (ordered list tied to a map)

- **Use when** items have an order and a place.
- **Assets**: a static map image, positions as percentages, a small photograph per stop.
- **Construction**: map and list side by side, both driven by one selection that is written to the address.
  The map stays in view (sticky) while the list scrolls. A compact card under the map shows the selected
  stop with previous and next.
- **Mobile**: the map and the compact card become a sticky strip at the top, about 16:10, and the list runs
  beneath. Give list items a scroll margin equal to the strip height.
- **Accessibility**: everything on the map is also in the list; pins are buttons with pressed state; the
  selected item is announced.
- **Performance**: lazy-load the map image and reserve its space.

## 5. Saved items (empty and full)

- **Use when** people keep things.
- **Assets**: the same thumbnails as elsewhere; a small drawn mark for the empty state built from the
  product's own motif.
- **Construction**: empty state as one card with the mark, one sentence, and three real starting points as
  rows. Full state as groups with a hairline under each group heading and cards on an auto-fill grid.
- **Mobile**: one column; the remove control stays 44 px.
- **Accessibility**: hold the layout until stored data is read, so "empty" never flashes; announce removal.
- **Performance**: nothing to preload; images lazy.

## 6. Floating pill navigation with a phone dock

- **Use when** the site has four or fewer destinations. It repeated in most references studied.
- **Assets**: a wordmark and a small mark.
- **Construction**: wordmark at the start, a pill container at the end with pill links 38 to 46 px high, the
  current one filled. No bar across the page.
- **Mobile**: the pill becomes a fixed dock at the foot with equal-width items; add bottom padding to the
  page so the dock never covers the last control.
- **Accessibility**: the dock is the same `nav` element moved by CSS, so order and labels do not change.
- **Performance**: backdrop blur only on the dock, not on every card.
