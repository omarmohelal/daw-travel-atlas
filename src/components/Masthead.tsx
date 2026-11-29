"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/content/types";
import { ui } from "@/content/ui";
import { useFieldbook } from "@/lib/fieldbook";
import { colophonPath, fieldbookPath, swapLocale } from "@/lib/paths";
import { BookmarkIcon } from "./Icons";

export function Wordmark() {
  return (
    <span className="wordmark" aria-label="DAW ضَوّ">
      <span className="wordmark__en" aria-hidden="true">
        DAW
      </span>
      <span className="wordmark__sun" aria-hidden="true" />
      <span className="wordmark__ar" lang="ar" dir="rtl" aria-hidden="true">
        ضَوّ
      </span>
    </span>
  );
}

export function Masthead({ locale }: { locale: Locale }) {
  const t = ui[locale];
  const pathname = usePathname();
  const saved = useFieldbook().length;
  const other: Locale = locale === "en" ? "ar" : "en";
  const section = pathname.split("/")[2];
  const onFieldbook = section === "fieldbook";
  const onColophon = section === "colophon";

  return (
    <header className="masthead">
      <Link className="masthead__home" href={`/${locale}`}>
        <Wordmark />
      </Link>
      <nav className="masthead__nav" aria-label={t.navLabel}>
        <Link href={`/${locale}`} aria-current={!onFieldbook && !onColophon ? "true" : undefined} className="nav-link nav-link--wide">
          {t.navAtlas}
        </Link>
        <Link href={fieldbookPath(locale)} aria-current={onFieldbook ? "page" : undefined} className="nav-link nav-link--book">
          <BookmarkIcon filled={saved > 0} />
          <span>{t.navFieldbook}</span>
          <span className="count" aria-label={t.savedCount(saved)}>
            {saved}
          </span>
        </Link>
        <Link href={colophonPath(locale)} aria-current={onColophon ? "page" : undefined} className="nav-link nav-link--wide">
          {t.navColophon}
        </Link>
        {/* A plain link: the other language is a different document (lang and dir change). */}
        <a className="nav-link nav-link--lang" href={swapLocale(pathname, other)} hrefLang={other} lang={other} title={t.switchLocaleLabel}>
          {t.switchLocale}
        </a>
      </nav>
    </header>
  );
}
