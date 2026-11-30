import { Aref_Ruqaa, IBM_Plex_Sans_Arabic, Instrument_Sans, Instrument_Serif } from "next/font/google";

// Only the basic Latin file of the serif is preloaded; the sans also carries latin-ext for the Turkish
// letters in place names (Üsküdar, Şemsi Paşa, Karaköy), which loads when a page uses them.
const serif = Instrument_Serif({ weight: "400", subsets: ["latin"], variable: "--font-serif", display: "swap" });
const sans = Instrument_Sans({ subsets: ["latin", "latin-ext"], variable: "--font-sans", display: "swap" });
// Arabic faces are not preloaded: English pages only need them for the wordmark and two credits.
const arDisplay = Aref_Ruqaa({ weight: ["400", "700"], subsets: ["arabic"], variable: "--font-ar-display", display: "swap", preload: false });
const arText = IBM_Plex_Sans_Arabic({ weight: ["400", "500", "600"], subsets: ["arabic"], variable: "--font-ar-text", display: "swap", preload: false });

/** Class list for <html>: exposes the four families as CSS variables. */
export const fontVariables = `${serif.variable} ${sans.variable} ${arDisplay.variable} ${arText.variable}`;
