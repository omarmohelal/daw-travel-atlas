import { Bricolage_Grotesque, Readex_Pro } from "next/font/google";

// Light Table: one grotesque with a width axis (the giant city word is set narrow and heavy, headlines at normal
// width), and Readex Pro for the same roles in Arabic. Same variable names as the other art directions.
const display = Bricolage_Grotesque({ subsets: ["latin", "latin-ext"], axes: ["opsz", "wdth"], variable: "--font-serif", display: "swap" });
const arDisplay = Readex_Pro({ subsets: ["arabic"], variable: "--font-ar-display", display: "swap", preload: false });

export const displayVariables = `${display.variable} ${arDisplay.variable}`;
