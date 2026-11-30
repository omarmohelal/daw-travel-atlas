/**
 * The art direction of this build. One codebase, three directions, chosen when the site is built:
 * "cinema" (the default: the photograph fills the screen), "hours" (Three Hours: flat colour per hour)
 * and "guide" (a printed guide on cream paper: a deck of three posters, pills and a route table).
 */
export type Design = "cinema" | "hours" | "guide";

const raw = process.env.NEXT_PUBLIC_DESIGN;
export const DESIGN: Design = raw === "hours" || raw === "guide" ? raw : "cinema";

/** Sub-path each direction is published under when they are built side by side (scripts/build-both.mjs). */
export const DESIGN_PATH: Record<Design, string> = { cinema: "", hours: "/hours", guide: "/guide" };

/** Guide: the width the poster takes, most of a phone and about a third of a wide screen. Shared with the preload. */
export const GUIDE_SIZES = "(min-width: 900px) 25rem, 82vw";
