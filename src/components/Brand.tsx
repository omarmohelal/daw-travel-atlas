import type { Locale, TimeId } from "@/content/types";

/**
 * The DAW / ضَوّ brand: one baseline carries both words, one arc of light rises over them and ends in a sun bead.
 * The same arc geometry is the hour control on the opening screen and the start of every route line.
 * Source and measurements: mockups/shared (brand.js, specimen.html).
 */
export const ARC = {
  viewBox: "0 0 240 80",
  path: "M8 72A112 64 0 0 1 232 72",
  horizon: "M0 72H240",
  /** Bead centres in viewBox units, and the share of the arc length travelled (0 to 1). */
  positions: {
    dawn: { x: 13.5, y: 52.2, t: 0.074 },
    afternoon: { x: 120, y: 8, t: 0.5 },
    dusk: { x: 226.5, y: 52.2, t: 0.926 },
  } satisfies Record<TimeId, { x: number; y: number; t: number }>,
  beadRadius: 7,
} as const;

/** The two words on one baseline. English pages lead with DAW, Arabic pages with ضَوّ. */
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
            DAW
          </span>
        </>
      ) : (
        <>
          <span className="lockup__en" lang="en" aria-hidden="true">
            DAW
          </span>
          <span className="lockup__ar" lang="ar" dir="rtl" aria-hidden="true">
            ضَوّ
          </span>
        </>
      )}
      <svg className="lockup__arc" viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 50A50 50 0 0 1 100 50" />
      </svg>
      <span className="lockup__bead" aria-hidden="true" />
    </span>
  );
}
