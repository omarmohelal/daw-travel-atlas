import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FieldbookView } from "@/components/FieldbookView";
import { isLocale } from "@/content/types";
import { ui } from "@/content/ui";
import { fieldbookIndex } from "@/lib/view";

export async function generateMetadata({ params }: PageProps<"/[locale]/fieldbook">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = ui[locale];
  return { title: `${t.fieldbookTitle} · ${t.siteName}`, description: t.fieldbookIntro, robots: { index: false } };
}

export default async function FieldbookPage({ params }: PageProps<"/[locale]/fieldbook">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <FieldbookView locale={locale} index={fieldbookIndex(locale)} />;
}
