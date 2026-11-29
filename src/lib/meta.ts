import type { Locale } from "@/content/types";
import { ui } from "@/content/ui";

/**
 * "Istanbul by the first ferry · Istanbul, Dawn edition · DAW".
 * Shared by server metadata and the client side title update, so it takes plain strings.
 */
export function editionTitle(locale: Locale, headline: string, cityName: string, timeName: string) {
  const t = ui[locale];
  const sep = locale === "ar" ? "، " : ", ";
  return `${headline} · ${cityName}${sep}${t.edition(timeName)} · ${t.siteName}`;
}

export const siteUrl = () => process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
