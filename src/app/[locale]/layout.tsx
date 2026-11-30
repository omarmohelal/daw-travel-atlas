import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Masthead } from "@/components/Masthead";
import { LOCALES, isLocale, type Locale } from "@/content/types";
import { ui } from "@/content/ui";
import { colophonPath, fieldbookPath } from "@/lib/paths";
import { PageMotion, SmoothScroll } from "@/components/Motion";
import { siteUrl } from "@/lib/meta";
import { fontVariables } from "../fonts";
import "../site.css";


export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }));

export const viewport: Viewport = { themeColor: "#f3f1ee", width: "device-width", initialScale: 1 };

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
    >
      <body>
        <a className="skip" href="#main">
          {t.skip}
        </a>
        <Masthead locale={locale} />
        <SmoothScroll />
        <PageMotion />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <footer className="footer">
          <p>{t.footerNote}</p>
          <nav aria-label={t.navColophon}>
            <Link href={`/${locale}`}>{t.navAtlas}</Link>
            <Link href={fieldbookPath(locale)}>{t.navFieldbook}</Link>
            <Link href={colophonPath(locale)}>{t.navColophon}</Link>
          </nav>
        </footer>
      </body>
    </html>
  );
}
