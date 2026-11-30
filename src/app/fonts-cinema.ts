import { Aref_Ruqaa, Bodoni_Moda } from "next/font/google";

// Cinema: a high-contrast Bodoni, set italic for the city names on the opening. The optical-size axis keeps
// its hairlines readable at heading sizes. Only the basic Latin file is preloaded.
const serif = Bodoni_Moda({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--font-serif", display: "swap" });
// Arabic faces are not preloaded: English pages only need them for the wordmark and two credits.
const arDisplay = Aref_Ruqaa({ weight: ["400", "700"], subsets: ["arabic"], variable: "--font-ar-display", display: "swap", preload: false });

export const displayVariables = `${serif.variable} ${arDisplay.variable}`;
