import type { Metadata, Viewport } from "next";
import { Aref_Ruqaa, IBM_Plex_Sans_Arabic, Instrument_Sans, Instrument_Serif } from "next/font/google";
import Link from "next/link";
import { Masthead } from "@/components/Masthead";
import { LOCALES, isLocale, type Locale } from "@/content/types";
import { ui } from "@/content/ui";
import { colophonPath, fieldbookPath } from "@/lib/paths";
import { siteUrl } from "@/lib/meta";
import "../globals.css";

// latin-ext carries the Turkish letters in place names (Üsküdar, Şemsi Paşa, Karaköy).
// Only the basic Latin file is preloaded; the extended file (Turkish letters) still loads when a page uses it.
const serif = Instrument_Serif({ weight: "400", subsets: ["latin"], variable: "--font-serif", display: "swap" });
const sans = Instrument_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-sans", display: "swap" });
// Arabic faces are not preloaded: English pages only need them for the wordmark and two credits.
const arDisplay = Aref_Ruqaa({ weight: ["400", "700"], subsets: ["arabic"], variable: "--font-ar-display", display: "swap", preload: false });
const arText = IBM_Plex_Sans_Arabic({ weight: ["400", "500", "600"], subsets: ["arabic"], variable: "--font-ar-text", display: "swap", preload: false });

export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }));

export const viewport: Viewport = { themeColor: "#f4eee3", width: "device-width", initialScale: 1 };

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
      className={`${serif.variable} ${sans.variable} ${arDisplay.variable} ${arText.variable}`}
    >
      <body>
        <a className="skip" href="#main">
          {t.skip}
        </a>
        <Masthead locale={locale} />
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
