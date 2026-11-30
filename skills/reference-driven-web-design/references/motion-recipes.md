# Motion recipes

Motion that answers an action, plus at most one orchestrated moment per view. Timings come from the range
seen across the studied references (250 to 700 ms, ease-out). Every recipe lists use case, assets,
construction, mobile, accessibility and performance.

Shared tokens: `--fast: 160ms`, `--base: 320ms`, `--slow: 700ms`, `--ease: cubic-bezier(.22,1,.36,1)`.
Under `prefers-reduced-motion: reduce` set all three to `0.01ms` once, at the root, so every recipe below
degrades without its own media query. A test can then read `--slow` and assert it is under 1 ms.

## 1. Cross-fade between stacked photographs

- **Use when** one control swaps the main picture (hour, colour, season).
- **Assets**: one crop per state, same aspect ratio and horizon line so the fade does not jump.
- **Construction**: all states absolutely stacked in the frame; the current one has `data-on` and opacity 1,
  the rest opacity 0; transition opacity over `--slow`. Only the layers of the current group are in the DOM.
- **Mobile**: same. Each layer carries its own phone focal point through `object-position` variables.
- **Accessibility**: the frame is one image for assistive technology; only the current layer has alt text.
  State is announced by the control, not the picture.
- **Performance**: opacity only. The first layer is preloaded; the others load at low priority.

## 2. Page tint that follows a state

- **Use when** a state has a mood (time of day, theme by section).
- **Assets**: none. A token set per state: background, ink, accent, text on accent.
- **Construction**: put the state on a wrapper as a data attribute and set root tokens with
  `html:has(.theme[data-time="dusk"])`. Transition `background-color` and `color` on `body` over `--slow`.
- **Mobile**: update the browser theme colour meta to match when it is cheap to do so.
- **Accessibility**: each token set is a full pair, never an accent swapped under unchanged text. Check focus
  ring visibility in the darkest and the lightest set.
- **Performance**: colour transitions repaint the page; keep it to one property group and no blur.

## 3. Selection moving through a grid

- **Use when** a table or gallery has one current cell.
- **Assets**: none.
- **Construction**: the current cell gets a 2 px outline with offset and full opacity; siblings in other rows
  drop to about 0.6. Transition opacity and outline colour over `--base`. Hover on pointer devices lifts 2 px.
- **Mobile**: no hover; the pressed state scales to 0.97.
- **Accessibility**: `aria-current` on exactly one cell, and tests assert the count is one after every change.
- **Performance**: transform and opacity only.

## 4. Sticky companion (map beside a list)

- **Use when** a list drives a second view.
- **Assets**: the second view's image.
- **Construction**: `position: sticky` on the companion; the selected item scrolls into view with
  `scroll-margin-top` equal to the sticky height. Pins scale from 1 to 1.15 on selection over `--fast`.
- **Mobile**: the companion sticks to the top as a strip; never animate its height while scrolling.
- **Accessibility**: `scrollIntoView` uses `behavior: auto` when reduced motion is on.
- **Performance**: no scroll listeners; selection is click and key driven.

## 5. One entrance on load

- **Use when** the opening needs a single orchestrated moment.
- **Assets**: none.
- **Construction**: card, then headline, then the grid, 60 ms apart, each 12 px up with a fade over `--base`,
  `animation-fill-mode: backwards`. Nothing else on the page animates on scroll.
- **Mobile**: same order, 8 px travel.
- **Accessibility**: content is in the DOM and readable before the animation; reduced motion shows it at
  once.
- **Performance**: do not animate the largest image's opacity from 0 if it is the largest paint; fade the
  text and controls instead.

## What was left out on purpose

Scroll-linked dials, marquees and parallax appeared in references and were not taken: each needs a scroll
listener or long content to pay for itself, and none helped the product's main action. A motion idea that
does not serve an action stays in the research notes.
