import { DM_Mono, Fraunces, Rakkas } from "next/font/google";

// Guide: Fraunces set black and tight for the titles, Rakkas, a heavy display naskh, for the Arabic ones, and
// a mono face for the small path and table labels. The first two use the same variable names as the other
// art directions, so every rule that asks for the display family follows the build.
const display = Fraunces({ subsets: ["latin", "latin-ext"], axes: ["opsz"], variable: "--font-serif", display: "swap" });
const arDisplay = Rakkas({ weight: "400", subsets: ["arabic"], variable: "--font-ar-display", display: "swap", preload: false });
const mono = DM_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-mono", display: "swap", preload: false });

export const displayVariables = `${display.variable} ${arDisplay.variable} ${mono.variable}`;
