import { Bricolage_Grotesque, Geist, IBM_Plex_Sans_Arabic, Readex_Pro } from "next/font/google";

// The text face carries latin-ext for the Turkish letters in place names (Üsküdar, Şemsi Paşa, Karaköy).
const sans = Geist({ subsets: ["latin", "latin-ext"], variable: "--font-sans", display: "swap" });
const arText = IBM_Plex_Sans_Arabic({ weight: ["400", "500", "600"], subsets: ["arabic"], variable: "--font-ar-text", display: "swap", preload: false });


// One grotesque with a width axis for display (the giant city word is set narrow and heavy), Readex Pro for Arabic.
const display = Bricolage_Grotesque({ subsets: ["latin", "latin-ext"], axes: ["opsz", "wdth"], variable: "--font-serif", display: "swap" });
const arDisplay = Readex_Pro({ subsets: ["arabic"], variable: "--font-ar-display", display: "swap", preload: false });

const displayVariables = `${display.variable} ${arDisplay.variable}`;

/** Class list for <html>: exposes the four families as CSS variables. */
export const fontVariables = `${displayVariables} ${sans.variable} ${arText.variable}`;
