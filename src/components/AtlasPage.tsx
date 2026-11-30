import type { Metadata } from "next";
import { cities, getEdition, timeNames } from "@/content/atlas";
import type { CityId, EditionKey, Locale, TimeId } from "@/content/types";
import { editionTitle } from "@/lib/meta";
import { asset, atlasPath } from "@/lib/paths";
import { atlasView, photoView } from "@/lib/view";
import { DESIGN, GUIDE_SIZES } from "@/lib/design";
import { Atlas as AtlasCinema } from "./Atlas";
import { AtlasDay } from "./AtlasDay";
import { AtlasGuide } from "./AtlasGuide";
import { AtlasHorizon } from "./AtlasHorizon";
import { AtlasHours } from "./AtlasHours";
import { AtlasTable } from "./AtlasTable";
import { EditionIndex } from "./EditionIndex";

/** Shared by the home page (Istanbul at dawn) and every /[city]/[time] address. */
const Atlas = { day: AtlasDay, cinema: AtlasCinema, hours: AtlasHours, guide: AtlasGuide, horizon: AtlasHorizon, table: AtlasTable }[DESIGN];

export function AtlasPage({ locale }: { locale: Locale }) {
  const view = atlasView(locale);
  return (
    <Atlas locale={locale} view={view}>
      {/* The Light Table opening is itself the index of all nine editions. */}
      {DESIGN === "table" || DESIGN === "day" ? null : <EditionIndex locale={locale} view={view} />}
    </Atlas>
  );
}

export function atlasMetadata(locale: Locale, city: CityId, time: TimeId): Metadata {
  const e = getEdition(city, time);
  const title = editionTitle(locale, e.headline[locale], cities[city].name[locale], timeNames[time][locale]);
  const other: Locale = locale === "en" ? "ar" : "en";
  return {
    title,
    description: e.excerpt[locale],
    alternates: {
      canonical: atlasPath(locale, city, time),
      languages: { [locale]: atlasPath(locale, city, time), [other]: atlasPath(other, city, time) },
    },
    openGraph: {
      title,
      description: e.excerpt[locale],
      url: atlasPath(locale, city, time),
      images: [{ url: asset(`/photos/${city}-${time}-og.jpg`), width: 1200, height: 630, alt: e.caption[locale] }],
    },
  };
}

/** Preloads the correct hero crop for the first paint (phone crop below 700px, landscape above). */
export function HeroPreload({ city, time }: { city: CityId; time: TimeId }) {
  const id = `${city}-${time}`;
  // Same widths as the <picture> sources, read from the same manifest, so the preload always matches the image.
  const { wide, tall } = photoView(id as EditionKey);
  // Guide shows the portrait crop as a poster at every width.
  if (DESIGN === "guide")
    return (
      <link
        rel="preload"
        as="image"
        type="image/avif"
        imageSrcSet={tall.widths.map((w) => `${asset(`/photos/${id}-tall-${w}.avif`)} ${w}w`).join(", ")}
        imageSizes={GUIDE_SIZES}
        fetchPriority="high"
      />
    );
  return (
    <>
      <link
        rel="preload"
        as="image"
        type="image/avif"
        media={DESIGN === "hours" ? "not all" : "(max-width: 699px)"}
        imageSrcSet={tall.widths.map((w) => `${asset(`/photos/${id}-tall-${w}.avif`)} ${w}w`).join(", ")}
        imageSizes="100vw"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        type="image/avif"
        media={DESIGN === "hours" ? undefined : "(min-width: 700px)"}
        imageSrcSet={wide.widths.map((w) => `${asset(`/photos/${id}-wide-${w}.avif`)} ${w}w`).join(", ")}
        imageSizes={DESIGN === "hours" ? "(min-width: 900px) 80vw, 100vw" : DESIGN === "table" || DESIGN === "day" ? "(min-width: 900px) 58vw, 100vw" : "100vw"}
        fetchPriority="high"
      />
    </>
  );
}
