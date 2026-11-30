/**
 * The art direction of this build. One codebase, four directions, chosen when the site is built:
 * "cinema" (the default: the photograph fills the screen), "hours" (Three Hours: flat colour per hour)
 * "guide" (a printed guide on cream paper: a deck of three posters, pills and a route table) and "horizon"
 * (the photograph in a viewfinder frame, with the city's name across it in giant hairline letters). The fifth,
 * "table" (Light Table), is built from nothing: its own stylesheet, a featured photograph beside a three by
 * three table of every city and hour.
 */
/**
 * The sixth, "day", is the default: the scroll is the time of day. It keeps the inner pages of Light Table and
 * adds a scroll-driven opening and motion (GSAP).
 */
export type Design = "day" | "cinema" | "hours" | "guide" | "horizon" | "table";

const raw = process.env.NEXT_PUBLIC_DESIGN;
export const DESIGN: Design = raw === "cinema" || raw === "hours" || raw === "guide" || raw === "horizon" || raw === "table" ? raw : "day";

/** Sub-path each direction is published under when they are built side by side (scripts/build-both.mjs). */
export const DESIGN_PATH: Record<Design, string> = { day: "", cinema: "/cinema", hours: "/hours", guide: "/guide", horizon: "/horizon", table: "/table" };

/** Guide: the width the poster takes, most of a phone and about a third of a wide screen. Shared with the preload. */
export const GUIDE_SIZES = "(min-width: 900px) 25rem, 82vw";
