/**
 * The site is built in two art directions from the same content and behaviour, so they can be compared live:
 * "cinema" (the photograph fills the first screen, glass controls) and "hours" (three photographs side by side,
 * one per hour, on a flat page colour). Chosen at build time with NEXT_PUBLIC_DESIGN; cinema is the default.
 */
export type Design = "cinema" | "hours";
export const DESIGN: Design = process.env.NEXT_PUBLIC_DESIGN === "hours" ? "hours" : "cinema";
