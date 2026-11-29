export const LOCALES = ["en", "ar"] as const;
export type Locale = (typeof LOCALES)[number];

export const CITIES = ["istanbul", "cairo", "siwa"] as const;
export type CityId = (typeof CITIES)[number];

export const TIMES = ["dawn", "afternoon", "dusk"] as const;
export type TimeId = (typeof TIMES)[number];

export type EditionKey = `${CityId}-${TimeId}`;

/** A string in both languages. Arabic is written for Arabic, not translated word for word. */
export type L = Record<Locale, string>;

export interface Source {
  label: string;
  url: string;
}

export interface Stop {
  /** Key into places.json (coordinates) and the identity used by the fieldbook. */
  place: string;
  name: L;
  /** Name as written locally (Turkish), shown as a secondary label. */
  localName?: string;
  /** One distinguishing detail. */
  detail: L;
  /** Why it belongs at this time of day. */
  why: L;
  /** Access caveat, shown when a visit at this hour is exterior only. */
  note?: L;
}

export interface Edition {
  city: CityId;
  time: TimeId;
  headline: L;
  /** Two or three lines shown on the atlas and as the route standfirst. */
  excerpt: L;
  /** Longer opening, one paragraph per array item. */
  story: Record<Locale, string[]>;
  /** What the lead photograph shows, with the hour when it is known. */
  caption: L;
  /** How the route is travelled. */
  travel: L;
  stops: Stop[];
  sources: Source[];
}

export interface City {
  id: CityId;
  name: L;
  country: L;
}

export function isLocale(v: string): v is Locale {
  return (LOCALES as readonly string[]).includes(v);
}
export function isCity(v: string): v is CityId {
  return (CITIES as readonly string[]).includes(v);
}
export function isTime(v: string): v is TimeId {
  return (TIMES as readonly string[]).includes(v);
}
