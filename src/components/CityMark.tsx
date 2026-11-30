import type { CityId } from "@/content/types";

/**
 * One small drawing per city, taken from its route: the ferry that crosses the Golden Horn in Istanbul,
 * the line of shade a Cairo wall throws across the street, the palm edge of a Siwa lake.
 * Original line work in the ink of the page; the accent marks the one thing the route is about.
 */
export function CityMark({ city, className = "city-mark" }: { city: CityId; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 40" width="120" height="40" aria-hidden="true" focusable="false">
      {city === "istanbul" && <Ferry />}
      {city === "cairo" && <SunAndShade />}
      {city === "siwa" && <PalmEdge />}
    </svg>
  );
}

const Ferry = () => (
  <g className="city-mark__ink">
    <path d="M12 26h88l-7 7H20z" />
    <path d="M28 26v-7h52v7M38 19v-5h28v5" />
    <path d="M33 22.5h3M41 22.5h3M49 22.5h3M57 22.5h3M65 22.5h3M73 22.5h3" />
    <rect className="city-mark__accent" x="70" y="7" width="6" height="7" />
    <path d="M2 37c5-2.5 9-2.5 14 0s9 2.5 14 0 9-2.5 14 0 9 2.5 14 0 9-2.5 14 0 9 2.5 14 0 9-2.5 14 0 9 2.5 14 0" />
  </g>
);

const SunAndShade = () => (
  <g className="city-mark__ink">
    <circle className="city-mark__accent" cx="14" cy="9" r="5" />
    <path d="M14 0v2.5M14 15.5V18M5 9h2.5M20.5 9H23M7.6 2.6l1.8 1.8M18.6 13.6l1.8 1.8M7.6 15.4l1.8-1.8M18.6 4.4l1.8-1.8" />
    <path d="M64 35V13h46v22" />
    <path d="M82 35V25a5 5 0 0 1 10 0v10" />
    <path d="M64 13l4-4h38l4 4" />
    {/* The shade: the wall's shadow falls away from the sun, hatched, so it reads without colour. */}
    <path d="M64 13L42 35M58 35l6-6M52 35l12-12M46 35l18-18" />
    <path d="M2 35h116" />
  </g>
);

const PalmEdge = () => (
  <g className="city-mark__ink">
    <path d="M30 35c-1-9 0-17 4-24" />
    <path d="M34 11c-6-4-12-3-17 1M34 11c-3-6-9-8-14-7M34 11c2-6 8-8 13-6M34 11c6-2 11 0 15 5M34 11c-1 5-4 9-8 11" />
    <path d="M52 35c0-7 1-12 3-17" />
    <path d="M55 18c-4-3-9-2-12 1M55 18c2-4 6-6 10-4M55 18c4-1 8 1 10 5" />
    <path d="M2 35h70" />
    <path className="city-mark__accent-line" d="M78 33h40M84 37.5h30" />
  </g>
);
