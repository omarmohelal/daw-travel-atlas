import { CITIES, TIMES, isCity, isLocale, isTime, type CityId, type Locale, type TimeId } from "@/content/types";

export const DEFAULT_CITY: CityId = "istanbul";
export const DEFAULT_TIME: TimeId = "dawn";

export const atlasPath = (locale: Locale, city: CityId, time: TimeId) =>
  city === DEFAULT_CITY && time === DEFAULT_TIME ? `/${locale}` : `/${locale}/${city}/${time}`;
export const routePath = (locale: Locale, city: CityId, time: TimeId) => `/${locale}/${city}/${time}/route`;
export const fieldbookPath = (locale: Locale) => `/${locale}/fieldbook`;
export const colophonPath = (locale: Locale) => `/${locale}/colophon`;

/** Reads the destination and time out of an atlas pathname such as /ar/cairo/dusk. */
export function parseAtlasPath(pathname: string): { city: CityId; time: TimeId } {
  const [, , city, time] = pathname.split("/");
  if (city && time && isCity(city) && isTime(time)) return { city, time };
  return { city: DEFAULT_CITY, time: DEFAULT_TIME };
}

/** Same page, other language: only the first segment changes. */
export function swapLocale(pathname: string, to: Locale): string {
  const parts = pathname.split("/");
  if (parts[1] && isLocale(parts[1])) parts[1] = to;
  else parts.splice(1, 0, to);
  return parts.join("/") || `/${to}`;
}

export const allEditionParams = () => CITIES.flatMap((city) => TIMES.map((time) => ({ city, time })));
