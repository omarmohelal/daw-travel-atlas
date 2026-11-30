import { CITIES, TIMES, isCity, isLocale, isTime, type CityId, type Locale, type TimeId } from "@/content/types";

export const DEFAULT_CITY: CityId = "istanbul";
export const DEFAULT_TIME: TimeId = "dawn";

/** Sub-path the site is served under: empty locally, "/daw-travel-atlas" on GitHub Pages. Set at build time. */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");

/** A file in /public (photographs, maps), for plain <img>, preload links and metadata, which Next does not prefix. */
export const asset = (path: string) => `${BASE_PATH}${path}`;

/**
 * Address for a plain <a href> or history.pushState. next/link adds the base path and the trailing slash by
 * itself; anything that bypasses it has to do the same, or a refresh on GitHub Pages lands on a redirect.
 */
export function withBase(path: string): string {
  const cut = path.search(/[?#]/);
  const pathname = cut === -1 ? path : path.slice(0, cut);
  const rest = cut === -1 ? "" : path.slice(cut);
  return `${BASE_PATH}${pathname.endsWith("/") ? pathname : `${pathname}/`}${rest}`;
}

export const atlasPath = (locale: Locale, city: CityId, time: TimeId) =>
  city === DEFAULT_CITY && time === DEFAULT_TIME ? `/${locale}` : `/${locale}/${city}/${time}`;
export const routePath = (locale: Locale, city: CityId, time: TimeId) => `/${locale}/${city}/${time}/route`;
export const fieldbookPath = (locale: Locale) => `/${locale}/fieldbook`;
export const colophonPath = (locale: Locale) => `/${locale}/colophon`;

/** Path segments without empty parts, so "/ar/cairo/dusk" and "/ar/cairo/dusk/" read the same. */
const segments = (pathname: string) => pathname.split("/").filter(Boolean);

/** The language an address is in. usePathname never includes the base path. */
export function localeOf(pathname: string): Locale {
  // The host serves one not-found page for every art direction, so an address under /hours, /guide, /horizon or /table
  // reaches it too.
  const parts = segments(pathname);
  const first = ["day", "cinema", "hours", "guide", "horizon", "table"].includes(parts[0]) ? parts[1] : parts[0];
  return first && isLocale(first) ? first : "en";
}

/** Reads the destination and time out of an atlas pathname such as /ar/cairo/dusk. */
export function parseAtlasPath(pathname: string): { city: CityId; time: TimeId } {
  const [, city, time] = segments(pathname);
  if (city && time && isCity(city) && isTime(time)) return { city, time };
  return { city: DEFAULT_CITY, time: DEFAULT_TIME };
}

/** Same page, other language: only the first segment changes. */
export function swapLocale(pathname: string, to: Locale): string {
  const parts = segments(pathname);
  if (parts[0] && isLocale(parts[0])) parts[0] = to;
  else parts.unshift(to);
  return `/${parts.join("/")}`;
}

export const allEditionParams = () => CITIES.flatMap((city) => TIMES.map((time) => ({ city, time })));
