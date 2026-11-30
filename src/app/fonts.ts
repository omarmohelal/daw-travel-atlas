import { Aref_Ruqaa, Bodoni_Moda, Geist, IBM_Plex_Sans_Arabic } from "next/font/google";

// The display face is a high-contrast Bodoni, set italic for the city names on the opening. The optical-size
// axis keeps its hairlines readable at heading sizes. Only the basic Latin file is preloaded.
const serif = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--font-serif", display: "swap" });
// The text face also carries latin-ext for the Turkish letters in place names (Üsküdar, Şemsi Paşa, Karaköy).
const sans = Geist({ subsets: ["latin", "latin-ext"], variable: "--font-sans", display: "swap" });
// Arabic faces are not preloaded: English pages only need them for the wordmark and two credits.
const arDisplay = Aref_Ruqaa({ weight: ["400", "700"], subsets: ["arabic"], variable: "--font-ar-display", display: "swap", preload: false });
const arText = IBM_Plex_Sans_Arabic({ weight: ["400", "500", "600"], subsets: ["arabic"], variable: "--font-ar-text", display: "swap", preload: false });

/** Class list for <html>: exposes the four families as CSS variables. */
export const fontVariables = `${serif.variable} ${sans.variable} ${arDisplay.variable} ${arText.variable}`;
