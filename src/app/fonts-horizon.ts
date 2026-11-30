import { Alexandria, DM_Mono, Outfit } from "next/font/google";

// Horizon: one geometric sans from hairline to medium (the giant city word is set at its thinnest), Alexandria
// for the same range in Arabic, and a mono face for the small frame labels. The first two use the same
// variable names as the other art directions, so every rule that asks for the display family follows the build.
const display = Outfit({ subsets: ["latin", "latin-ext"], variable: "--font-serif", display: "swap" });
const arDisplay = Alexandria({ subsets: ["arabic"], variable: "--font-ar-display", display: "swap", preload: false });
const mono = DM_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-mono", display: "swap", preload: false });

export const displayVariables = `${display.variable} ${arDisplay.variable} ${mono.variable}`;
