# DAW / ضَوّ

A travel atlas edited by the time of day. Three places (Istanbul, Cairo, Siwa), each at three hours
(dawn, afternoon, dusk): nine editions, each with its own photograph, walk and stops. English and
Arabic are written and art-directed as two editions of the same atlas, not as a translation.

**Live:** https://omarmohelal.github.io/daw-travel-atlas/

![The opening on desktop: Istanbul at dusk, glass controls over the photograph](docs/screenshots/01-hero-desktop-en.jpg)

| Phone | Route: map, list and the stop up close | Fieldbook |
|---|---|---|
| ![](docs/screenshots/02-hero-phone-ar.jpg) | ![](docs/screenshots/03-route-detail.jpg) | ![](docs/screenshots/04-fieldbook.jpg) |

## Six art directions

The same content and behaviour are built six times, so the looks can be compared live:

- **Day** (default): https://omarmohelal.github.io/daw-travel-atlas/ . The scroll is the time of day. The photograph sits in
  a round window that rises and crosses the city name like the sun; scrolling wipes it from dawn to afternoon to
  dusk and then opens it to fill the screen, and the address follows the hour under the scroll. The three cities
  follow as stacked cards, and on a route the line on the map draws itself as the stops pass. Motion is GSAP with
  ScrollTrigger and Lenis, loaded after the first paint (`src/components/AtlasDay.tsx`, `src/components/Motion.tsx`,
  `src/app/day.css`); with reduced motion the scene stays still and every control still works.
- **Cinema**: https://omarmohelal.github.io/daw-travel-atlas/cinema/
- **Three Hours**: https://omarmohelal.github.io/daw-travel-atlas/hours/ . Three rows: the city’s three photographs
  side by side (the chosen hour is wide), the three city names as poster words, then the edition and the
  way in. The page takes a flat colour per hour (coral, cobalt, indigo).
- **Guide**: https://omarmohelal.github.io/daw-travel-atlas/guide/ . A printed guide on dotted cream paper (dark
  at dusk): the three hours are a deck of posters with a tab each, beside the city in black Fraunces, the
  destinations as pills and the route as a table. The way into the route rides in a bar at the foot of the screen.
- **Horizon**: https://omarmohelal.github.io/daw-travel-atlas/horizon/ . The photograph fills the screen inside a thin
  viewfinder frame, with the city’s name across it in giant hairline letters that drift apart as the page scrolls.
  Frosted pills for the destination and the hour, a black button with its arrow in a white box, and the stops of
  the route on a line in a frosted panel.
- **Light Table**: https://omarmohelal.github.io/daw-travel-atlas/table/ . Written from nothing, with a stylesheet of
  its own (`src/app/table.css`). One featured photograph beside a table of all nine editions, three cities down and
  three hours across. Pick a slide, a city or an hour and the photograph, the headline and the route follow. The page
  takes the colour of the hour, the stops can be saved on the first page, and on a phone the navigation is a dock at
  the foot of the screen. It was designed from studied references with the `reference-driven-web-design` skill in
  `skills/` (see its `examples/daw-case-study.md`).

| Three Hours, desktop | Three Hours, Arabic phone |
|---|---|
| ![](docs/screenshots/05-hours-desktop-en.jpg) | ![](docs/screenshots/06-hours-phone-ar.jpg) |

| Guide, desktop | Guide, Arabic phone |
|---|---|
| ![](docs/screenshots/07-guide-desktop-en.jpg) | ![](docs/screenshots/08-guide-phone-ar.jpg) |

| Day, dawn | Day, dusk (the window opened) |
|---|---|
| ![](docs/screenshots/15-day-desktop-dawn-en.jpg) | ![](docs/screenshots/16-day-desktop-dusk-en.jpg) |

| Day, Arabic phone | Day, route with the drawn line |
|---|---|
| ![](docs/screenshots/17-day-phone-ar.jpg) | ![](docs/screenshots/18-day-route-en.jpg) |

| Horizon, desktop | Horizon, Arabic phone |
|---|---|
| ![](docs/screenshots/09-horizon-desktop-en.jpg) | ![](docs/screenshots/10-horizon-phone-ar.jpg) |

| Light Table, desktop | Light Table, Arabic phone |
|---|---|
| ![](docs/screenshots/11-table-desktop-en.jpg) | ![](docs/screenshots/12-table-phone-ar.jpg) |

| Light Table, route | Light Table, fieldbook |
|---|---|
| ![](docs/screenshots/13-table-route.jpg) | ![](docs/screenshots/14-table-fieldbook.jpg) |

`NEXT_PUBLIC_DESIGN=cinema`, `hours`, `guide`, `horizon` or `table` picks the direction at build time (`src/lib/design.ts`); `npm run build:both`
writes all six into one export, with the other five under `/cinema/`, `/hours/`, `/guide/`, `/horizon/` and `/table/`
(`node scripts/build-one.mjs table` rebuilds one of them inside an existing export). Their styles are
scoped in `src/app/hours.css`, `src/app/guide.css` and `src/app/horizon.css`.

## How it works

- **The photograph is the first screen.** Two groups sit on it: the city name, headline and the way into
  the route at the reading start, and one glass panel at the reading end that holds both choices, city
  (a live thumbnail of each at the current hour) and hour.
- **The hour dock.** Three native radio buttons; a white bead travels to the chosen hour, and the new
  photograph opens as a circle of light from the control that was used (an instant swap when reduced
  motion is on). In Arabic the dock is mirrored so dawn sits at the reading start.
- **Every state is an address.** `/ar/cairo/dusk/` is a real page; choosing a city or an hour pushes
  a new address, so back, forward, refresh and sharing work. On a route, `?stop=` names the chosen stop.
- **The last choice wins.** The photograph being replaced stays until its successor has loaded, then
  opens over it; a newer choice cancels an older one at any point, so rapid switching never flashes back.
- **Route.** The map and the ordered list are two views of one selection, and the close-up beside the
  map shows it. On phones the map and the close-up stay pinned while the list scrolls.
- **Fieldbook.** Saved stops live in `localStorage` (`daw:fieldbook:v1`), survive refresh and the
  language switch, and link back to the stop on its route.
- **One drawing per city**, taken from its route: a ferry, a wall's shade, a palm edge by the lake.
- **Hour themes.** Every hour is a dark, warm page with its own hue (rose, amber, violet), so the
  photographs carry the light. Photographs are cropped, never recoloured; on the opening, glass panels
  blur what is behind them and a veil darkens the edges.

## Run it

```bash
npm ci
npm run dev                  # http://localhost:3000/en/

# the static export, as published
NEXT_PUBLIC_BASE_PATH=/daw-travel-atlas NEXT_PUBLIC_SITE_URL=https://omarmohelal.github.io npm run build
npm start                    # serves out/ at http://localhost:3211/daw-travel-atlas/
npm test                     # Playwright, desktop and phone, against that server
BASE_URL=https://omarmohelal.github.io/daw-travel-atlas/ npm test   # the same checks on the live site
```

`npm run check` runs lint, type check and build. `node scripts/perf.mjs` measures a throttled phone
(slow 4G, 4x CPU). Playwright uses the installed Chrome locally (`PW_CHANNEL` to change it).

Stack: Next.js 16 (App Router, static export), React 19, TypeScript, plain CSS custom properties.
Published to GitHub Pages from the `gh-pages` branch: build with the base path and site URL, then
`node scripts/deploy-pages.mjs` adds the export as one commit there. `.github/workflows/pages.yml` does
the same build and deploy from Actions when run by hand.

## Layout

```
src/app/            routes: /[locale], /[locale]/[city]/[time], .../route, /fieldbook, /colophon
src/components/     Atlas (opening), HourDock, RouteExplorer, FieldbookView, CityMark, Brand
src/content/        editions, interface strings (EN + AR), photo and map manifests
scripts/            image, map and stop-photo builds; screenshot, perf and static-server helpers
mockups/            the four opening concepts (A was built) and the shared tokens they used
tests/              end-to-end checks of the acceptance list
```

## Credits

Photographs are from Wikimedia Commons under their own licences; every photograph names its author,
licence and source where it is shown, and the full list is on the
[colophon](https://omarmohelal.github.io/daw-travel-atlas/en/colophon/). Map data © OpenStreetMap
contributors. Fonts: Bodoni Moda, Geist, Aref Ruqaa, IBM Plex Sans Arabic (SIL OFL).

Design and build: Omar Mohamed Helal.
