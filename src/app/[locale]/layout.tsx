import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Masthead } from "@/components/Masthead";
import { LOCALES, isLocale, type Locale } from "@/content/types";
import { ui } from "@/content/ui";
import { colophonPath, fieldbookPath } from "@/lib/paths";
import { DESIGN, DESIGN_PATH, type Design } from "@/lib/design";
import { PageMotion, SmoothScroll } from "@/components/Motion";
import { siteUrl } from "@/lib/meta";
import { fontVariables } from "../fonts";
import "daw-styles";

// When the art directions are published side by side (scripts/build-both.mjs), the footer links to the others.
const BASE = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");
const ROOT = DESIGN_PATH[DESIGN] && BASE.endsWith(DESIGN_PATH[DESIGN]) ? BASE.slice(0, -DESIGN_PATH[DESIGN].length) : BASE;
const DESIGN_NAME: Record<Design, Record<Locale, string>> = {
  day: { en: "Day design", ar: "تصميم اليوم" },
  cinema: { en: "Cinema design", ar: "تصميم سينما" },
  hours: { en: "Three Hours design", ar: "تصميم ثلاث ساعات" },
  guide: { en: "Guide design", ar: "تصميم الدليل" },
  horizon: { en: "Horizon design", ar: "تصميم الأفق" },
  table: { en: "Light Table design", ar: "تصميم طاولة الضوء" },
};
const OTHER_DESIGNS = process.env.NEXT_PUBLIC_COMPARE
  ? (Object.keys(DESIGN_PATH) as Design[]).filter((d) => d !== DESIGN).map((d) => ({ href: `${ROOT}${DESIGN_PATH[d]}`, name: DESIGN_NAME[d] }))
  : [];
const THEME_COLOR: Record<Design, string> = { day: "#f3f1ee", cinema: "#1a1412", hours: "#ff5b3a", guide: "#f3eee5", horizon: "#0c0e12", table: "#f3f1ee" };

export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }));

export const viewport: Viewport = { themeColor: THEME_COLOR[DESIGN], width: "device-width", initialScale: 1 };

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : "en";
  const t = ui[locale];
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${t.siteName} · ${t.tagline}`, template: "%s" },
    description: t.indexIntro,
    openGraph: { siteName: "DAW ضَوّ", locale: locale === "ar" ? "ar_EG" : "en_GB", type: "website" },
    twitter: { card: "summary_large_image" },
    authors: [{ name: "Omar Mohamed Helal" }],
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale: raw } = await params;
  // An unknown first segment still needs a document to render the 404 in, so it falls back to English.
  const locale: Locale = isLocale(raw) ? raw : "en";
  const t = ui[locale];
  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={fontVariables}
      data-design={DESIGN}
    >
      <body>
        <a className="skip" href="#main">
          {t.skip}
        </a>
        <Masthead locale={locale} />
        {DESIGN === "day" && (
          <>
            <SmoothScroll />
            <PageMotion />
          </>
        )}
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <footer className="footer">
          <p>{t.footerNote}</p>
          <nav aria-label={t.navColophon}>
            <Link href={`/${locale}`}>{t.navAtlas}</Link>
            <Link href={fieldbookPath(locale)}>{t.navFieldbook}</Link>
            <Link href={colophonPath(locale)}>{t.navColophon}</Link>
            {OTHER_DESIGNS.map((d) => (
              <a key={d.href} href={`${d.href}/${locale}/`}>
                {d.name[locale]}
              </a>
            ))}
          </nav>
        </footer>
      </body>
    </html>
  );
}
