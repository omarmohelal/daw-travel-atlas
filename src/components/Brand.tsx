import type { Locale } from "@/content/types";

/** The DAW / ضَوّ wordmark: the two words on one baseline. English pages lead with DAW, Arabic pages with ضَوّ. */
export function Lockup({ locale, className }: { locale: Locale; className?: string }) {
  const ar = locale === "ar";
  return (
    <span
      className={`lockup lockup--${locale}${className ? ` ${className}` : ""}`}
      role="img"
      aria-label={ar ? "ضَوّ، DAW" : "DAW, ضَوّ"}
      dir={ar ? "rtl" : "ltr"}
    >
      {ar ? (
        <>
          <span className="lockup__ar" lang="ar" aria-hidden="true">
            ضَوّ
          </span>
          <span className="lockup__en" lang="en" dir="ltr" aria-hidden="true">
            Daw
          </span>
        </>
      ) : (
        <>
          <span className="lockup__en" lang="en" aria-hidden="true">
            Daw
          </span>
          <span className="lockup__ar" lang="ar" dir="rtl" aria-hidden="true">
            ضَوّ
          </span>
        </>
      )}
    </span>
  );
}
