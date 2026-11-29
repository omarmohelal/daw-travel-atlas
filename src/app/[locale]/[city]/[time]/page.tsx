import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AtlasPage, HeroPreload, atlasMetadata } from "@/components/AtlasPage";
import { LOCALES, isCity, isLocale, isTime } from "@/content/types";
import { allEditionParams } from "@/lib/paths";

export const generateStaticParams = () => LOCALES.flatMap((locale) => allEditionParams().map((p) => ({ locale, ...p })));

export async function generateMetadata({ params }: PageProps<"/[locale]/[city]/[time]">): Promise<Metadata> {
  const { locale, city, time } = await params;
  return isLocale(locale) && isCity(city) && isTime(time) ? atlasMetadata(locale, city, time) : {};
}

/** The atlas, opened directly on one destination and hour: /ar/cairo/dusk. */
export default async function AtlasEdition({ params }: PageProps<"/[locale]/[city]/[time]">) {
  const { locale, city, time } = await params;
  if (!isLocale(locale) || !isCity(city) || !isTime(time)) notFound();
  return (
    <>
      <HeroPreload city={city} time={time} />
      <AtlasPage locale={locale} />
    </>
  );
}
