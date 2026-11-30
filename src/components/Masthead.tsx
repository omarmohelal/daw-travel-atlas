"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/content/types";
import { ui } from "@/content/ui";
import { useFieldbook } from "@/lib/fieldbook";
import { colophonPath, fieldbookPath, swapLocale, withBase } from "@/lib/paths";
import { Lockup } from "./Brand";
import { BookmarkIcon } from "./Icons";

export function Masthead({ locale }: { locale: Locale }) {
  const t = ui[locale];
  const pathname = usePathname();
  const saved = useFieldbook().length;
  const other: Locale = locale === "en" ? "ar" : "en";
  const section = pathname.split("/").filter(Boolean)[1];
  const onFieldbook = section === "fieldbook";
  const onColophon = section === "colophon";

  return (
    <header className="masthead">
      <Link className="masthead__home glass" href={`/${locale}`}>
        <Lockup locale={locale} />
      </Link>
      <nav className="masthead__nav glass" aria-label={t.navLabel}>
        <Link href={`/${locale}`} aria-current={!onFieldbook && !onColophon ? "true" : undefined} className="nav-link nav-link--wide">
          {t.navAtlas}
        </Link>
        <Link href={fieldbookPath(locale)} aria-current={onFieldbook ? "page" : undefined} className="nav-link nav-link--book">
          <BookmarkIcon filled={saved > 0} />
          <span>{t.navFieldbook}</span>
          {/* Keyed on the number, so the count pops each time a stop is saved or removed. */}
          <span className="count" key={saved} aria-label={t.savedCount(saved)}>
            {saved}
          </span>
        </Link>
        <Link href={colophonPath(locale)} aria-current={onColophon ? "page" : undefined} className="nav-link nav-link--wide">
          {t.navColophon}
        </Link>
        {/* A plain link: the other language is a different document (lang and dir change). */}
        <a className="nav-link nav-link--lang" href={withBase(swapLocale(pathname, other))} hrefLang={other} lang={other} title={t.switchLocaleLabel}>
          {t.switchLocale}
        </a>
      </nav>
    </header>
  );
}
