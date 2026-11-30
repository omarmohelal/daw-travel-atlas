import { Geist, IBM_Plex_Sans_Arabic } from "next/font/google";
import { displayVariables } from "daw-display-fonts";

// The text face carries latin-ext for the Turkish letters in place names (Üsküdar, Şemsi Paşa, Karaköy).
const sans = Geist({ subsets: ["latin", "latin-ext"], variable: "--font-sans", display: "swap" });
const arText = IBM_Plex_Sans_Arabic({ weight: ["400", "500", "600"], subsets: ["arabic"], variable: "--font-ar-text", display: "swap", preload: false });

// The display faces belong to the art direction; next.config.ts points this name at one of the two files.
/** Class list for <html>: exposes the four families as CSS variables. */
export const fontVariables = `${displayVariables} ${sans.variable} ${arText.variable}`;
