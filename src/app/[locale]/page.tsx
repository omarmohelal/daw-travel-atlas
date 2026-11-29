import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AtlasPage, HeroPreload, atlasMetadata } from "@/components/AtlasPage";
import { isLocale } from "@/content/types";
import { DEFAULT_CITY, DEFAULT_TIME } from "@/lib/paths";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? atlasMetadata(locale, DEFAULT_CITY, DEFAULT_TIME) : {};
}

/** The atlas opens on Istanbul at dawn. */
export default async function Home({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <>
      <HeroPreload city={DEFAULT_CITY} time={DEFAULT_TIME} />
      <AtlasPage locale={locale} />
    </>
  );
}
