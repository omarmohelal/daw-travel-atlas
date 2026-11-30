# DAW / ضَوّ

A travel atlas edited by the time of day. Three places (Istanbul, Cairo, Siwa), each at three hours
(dawn, afternoon, dusk): nine editions, each with its own photograph, walk and stops. English and
Arabic are written and laid out as two editions of the same atlas, not as a translation.

**Live:** https://omarmohelal.github.io/daw-travel-atlas/

![The opening on desktop: the photograph is a sun crossing the city's name](docs/screenshots/01-home-desktop-en.jpg)

| Arabic phone | Route | Fieldbook |
|---|---|---|
| ![](docs/screenshots/02-home-phone-ar.jpg) | ![](docs/screenshots/03-route-desktop-en.jpg) | ![](docs/screenshots/05-fieldbook-desktop-en.jpg) |

## How it works

- **The scroll is the clock.** On the opening page the photograph sits in a round window that rises and
  crosses the city's name like the sun. Scrolling moves the day from dawn to afternoon to dusk, then the
  window opens to fill the screen. The address follows the hour under the scroll, so a shared link opens
  at the same moment. The three cities follow as cards that land on top of each other.
- **Every state is an address.** `/ar/cairo/dusk/` is a real page; choosing a city or an hour pushes a new
  address, so back, forward, refresh and sharing work. On a route, `?stop=` names the chosen stop.
- **The page takes the colour of the hour:** warm and pale at dawn, cool white in the afternoon, dark at dusk.
- **Route.** The city's name set large, the headline, then the photograph, which widens to the whole screen
  as it scrolls up. The map and the ordered list are two views of one selection; the line on the map draws
  itself as the stops scroll past and each pin lands when the line reaches it. On phones the map stays
  pinned while the list scrolls.
- **Between pages** the header stays put, and a city card's photograph flies into the route page it opens
  (React `<ViewTransition>`).
- **Fieldbook.** Saved stops live in `localStorage` (`daw:fieldbook:v1`), survive refresh and the language
  switch, and link back to the stop on its route.
- **Reduced motion.** With it switched on nothing scrolls on its own or animates, and every hour and stop
  is still one press away.

Motion is GSAP with ScrollTrigger and, on desktop pointers only, Lenis smooth scrolling, all loaded after
the first paint (`src/components/AtlasDay.tsx`, `src/components/Motion.tsx`). Styles are one stylesheet,
`src/app/site.css`.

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
src/app/            routes: /[locale], /[locale]/[city]/[time], .../route, /fieldbook, /colophon; site.css
src/components/     AtlasDay (opening), Motion, RouteExplorer, FieldbookView, Masthead, CityMark
src/content/        editions, interface strings (EN + AR), photo and map manifests
scripts/            image, map and stop-photo builds; screenshot, perf and static-server helpers
skills/             reference-driven-web-design, the method the design was made with
tests/              end-to-end checks of the acceptance list
```

## Credits

Photographs are from Wikimedia Commons under their own licences; every photograph names its author,
licence and source where it is shown, and the full list is on the
[colophon](https://omarmohelal.github.io/daw-travel-atlas/en/colophon/). Map data © OpenStreetMap
contributors. Fonts: Bricolage Grotesque, Readex Pro, Geist, IBM Plex Sans Arabic (SIL OFL).

Design and build: Omar Mohamed Helal.
