import { Bricolage_Grotesque, Lalezar } from "next/font/google";

// Three Hours: a heavy grotesque with a width axis, set condensed for the giant city names, and Lalezar,
// a poster face, for the Arabic ones. They use the same variable names as the Cinema faces, so every rule
// that asks for the display family follows the build.
const display = Bricolage_Grotesque({ subsets: ["latin", "latin-ext"], axes: ["opsz", "wdth"], variable: "--font-serif", display: "swap" });
const arDisplay = Lalezar({ weight: "400", subsets: ["arabic"], variable: "--font-ar-display", display: "swap", preload: false });

export const displayVariables = `${display.variable} ${arDisplay.variable}`;
