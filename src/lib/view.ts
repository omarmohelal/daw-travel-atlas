import { cities, editions, getEdition, timeNames, editionKey } from "@/content/atlas";
import { CITIES, TIMES, type CityId, type EditionKey, type Locale, type TimeId } from "@/content/types";
import placesJson from "@/content/places.json";
import mapManifest from "@/content/map-manifest.json";
import photoManifest from "@/content/photo-manifest.json";
import creditsJson from "@/content/photo-credits.json";
import stopPhotosJson from "@/content/stop-photos.json";
import { formatDistance, haversine } from "./geo";
import { asset, routePath } from "./paths";

/*
  View models: plain serialisable objects built on the server for one language,
  so client components never ship the other language's copy.
*/
type Place = { lat: number; lon: number; osm: string };
const places = placesJson as Record<string, Place>;
const maps = mapManifest as Record<
  string,
  { zoom: number; metersPerPx: number; stops: Record<string, { x: number; y: number }> }
>;
const photos = photoManifest as Record<string, Record<"wide" | "tall", { widths: number[]; color: string }>>;
const rawCredits = creditsJson as Record<
  string,
  { creator: string; license: string; licenseUrl: string; source: string; title: string }
>;

const stopPhotos = stopPhotosJson as Record<
  string,
  {
    w: number[];
    color: string;
    alt: Record<Locale, string>;
    credit: { creator: string; license: string; licenseUrl: string; source: string };
  }
>;

/** Display names where the Commons user name needs tidying. Licence and source come from the file page. */
const CREATOR: Partial<Record<EditionKey, string>> = {
  "cairo-afternoon": "Walaa (ولاء)",
  "siwa-dawn": "Walaa (ولاء)",
  "cairo-dusk": "Wayne Mowery",
  "cairo-dawn": "Hamzaahmed24",
};

export interface PhotoView {
  id: EditionKey;
  wide: { widths: number[]; color: string };
  tall: { widths: number[]; color: string };
}
export interface CreditView {
  creator: string;
  license: string;
  licenseUrl: string;
  source: string;
  title: string;
}
export const photoView = (id: EditionKey): PhotoView => ({
  id,
  wide: { widths: photos[id].wide.widths, color: photos[id].wide.color },
  tall: { widths: photos[id].tall.widths, color: photos[id].tall.color },
});
export const creditView = (id: EditionKey): CreditView => ({
  creator: CREATOR[id] ?? rawCredits[id].creator,
  license: rawCredits[id].license,
  licenseUrl: rawCredits[id].licenseUrl,
  source: rawCredits[id].source,
  title: rawCredits[id].title,
});

function legs(key: EditionKey): number[] {
  const stops = editions[key].stops;
  return stops.slice(1).map((s, i) => haversine(places[stops[i].place], places[s.place]));
}

export interface AtlasEditionView {
  city: CityId;
  time: TimeId;
  headline: string;
  excerpt: string;
  caption: string;
  credit: CreditView;
  photo: PhotoView;
  stops: { place: string; name: string; photo?: StopPhotoView }[];
  total: string;
}
export interface AtlasView {
  cities: { id: CityId; name: string; country: string }[];
  times: { id: TimeId; name: string }[];
  editions: Record<EditionKey, AtlasEditionView>;
}

export function atlasView(locale: Locale): AtlasView {
  const out = {} as Record<EditionKey, AtlasEditionView>;
  for (const city of CITIES)
    for (const time of TIMES) {
      const key = editionKey(city, time);
      const e = editions[key];
      out[key] = {
        city,
        time,
        headline: e.headline[locale],
        excerpt: e.excerpt[locale],
        caption: e.caption[locale],
        credit: creditView(key),
        photo: photoView(key),
        stops: e.stops.map((s) => ({ place: s.place, name: s.name[locale], photo: stopPhoto(key, s.place, locale) })),
        total: formatDistance(
          legs(key).reduce((a, b) => a + b, 0),
          locale,
        ),
      };
    }
  return {
    cities: CITIES.map((id) => ({ id, name: cities[id].name[locale], country: cities[id].country[locale] })),
    times: TIMES.map((id) => ({ id, name: timeNames[id][locale] })),
    editions: out,
  };
}

export interface StopView {
  place: string;
  n: number;
  name: string;
  localName?: string;
  detail: string;
  why: string;
  note?: string;
  fromPrevious?: string;
  x: number;
  y: number;
  photo?: StopPhotoView;
}
/** A close-up of one stop: 4:3, cropped around its subject, in two widths. */
export interface StopPhotoView {
  base: string;
  widths: number[];
  color: string;
  alt: string;
  credit: { creator: string; license: string; licenseUrl: string; source: string };
}
export interface RouteViewModel {
  city: CityId;
  time: TimeId;
  cityName: string;
  country: string;
  timeName: string;
  headline: string;
  excerpt: string;
  story: string[];
  caption: string;
  travel: string;
  total: string;
  credit: CreditView;
  photo: PhotoView;
  stops: StopView[];
  map: { src: string; metersPerPx: number };
  sources: { label: string; url: string }[];
  others: { time: TimeId; timeName: string; headline: string; href: string; photo: PhotoView }[];
}

function stopPhoto(key: EditionKey, place: string, locale: Locale): StopPhotoView | undefined {
  const p = stopPhotos[`${key}__${place}`];
  if (!p) return undefined;
  return { base: asset(`/stops/${key}__${place}`), widths: p.w, color: p.color, alt: p.alt[locale], credit: p.credit };
}

export function routeView(locale: Locale, city: CityId, time: TimeId): RouteViewModel {
  const key = editionKey(city, time);
  const e = getEdition(city, time);
  const d = legs(key);
  const map = maps[key];
  return {
    city,
    time,
    cityName: cities[city].name[locale],
    country: cities[city].country[locale],
    timeName: timeNames[time][locale],
    headline: e.headline[locale],
    excerpt: e.excerpt[locale],
    story: e.story[locale],
    caption: e.caption[locale],
    travel: e.travel[locale],
    total: formatDistance(
      d.reduce((a, b) => a + b, 0),
      locale,
    ),
    credit: creditView(key),
    photo: photoView(key),
    stops: e.stops.map((s, i) => ({
      place: s.place,
      n: i + 1,
      name: s.name[locale],
      localName: s.localName,
      detail: s.detail[locale],
      why: s.why[locale],
      note: s.note?.[locale],
      fromPrevious: i > 0 ? formatDistance(d[i - 1], locale) : undefined,
      x: map.stops[s.place].x,
      y: map.stops[s.place].y,
      photo: stopPhoto(key, s.place, locale),
    })),
    map: { src: asset(`/maps/${key}.webp`), metersPerPx: map.metersPerPx },
    sources: e.sources,
    others: TIMES.filter((t) => t !== time).map((t) => ({
      time: t,
      timeName: timeNames[t][locale],
      headline: getEdition(city, t).headline[locale],
      href: routePath(locale, city, t),
      photo: photoView(editionKey(city, t)),
    })),
  };
}

/** Everything the fieldbook needs to label a saved entry in one language. */
export interface FieldbookIndex {
  cities: { id: CityId; name: string }[];
  entries: Record<
    string,
    { name: string; detail: string; cityName: string; time: TimeId; timeName: string; href: string; photo?: StopPhotoView }
  >;
  starters: { href: string; cityName: string; timeName: string; headline: string; photo: PhotoView }[];
}
export function fieldbookIndex(locale: Locale): FieldbookIndex {
  const entries: FieldbookIndex["entries"] = {};
  for (const city of CITIES)
    for (const time of TIMES)
      for (const s of getEdition(city, time).stops)
        entries[`${city}/${time}/${s.place}`] = {
          name: s.name[locale],
          detail: s.detail[locale],
          cityName: cities[city].name[locale],
          time,
          timeName: timeNames[time][locale],
          href: `${routePath(locale, city, time)}?stop=${s.place}`,
          photo: stopPhoto(editionKey(city, time), s.place, locale),
        };
  const starters = (
    [
      ["istanbul", "dawn"],
      ["cairo", "afternoon"],
      ["siwa", "dusk"],
    ] as [CityId, TimeId][]
  ).map(([city, time]) => ({
    href: routePath(locale, city, time),
    cityName: cities[city].name[locale],
    timeName: timeNames[time][locale],
    headline: getEdition(city, time).headline[locale],
    photo: photoView(editionKey(city, time)),
  }));
  return { cities: CITIES.map((id) => ({ id, name: cities[id].name[locale] })), entries, starters };
}
