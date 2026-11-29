import type { TimeId } from "@/content/types";

const base = {
  width: 20,
  height: 20,
  viewBox: "0 0 20 20",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

/** The sun on its arc: low in the east, high, low in the west. Never mirrored: east stays east in Arabic. */
export function SunIcon({ time }: { time: TimeId }) {
  const pos = { dawn: [15.8, 11.4], afternoon: [7.4, 5.2], dusk: [3.4, 12.6] }[time];
  return (
    <svg {...base} className="sun-icon">
      <path d="M2 15h16" />
      <path d="M3 15a7 7 0 0 1 14 0" strokeDasharray="1.5 2.5" />
      <circle cx={pos[0]} cy={pos[1]} r="2.2" fill="currentColor" stroke="none" />
    </svg>
  );
}
export const ArrowIcon = () => (
  <svg {...base} className="icon-dir">
    <path d="M4 10h12M11 5l5 5-5 5" />
  </svg>
);
export const BookmarkIcon = ({ filled = false }: { filled?: boolean }) => (
  <svg {...base} fill={filled ? "currentColor" : "none"}>
    <path d="M5.5 3h9v14L10 13.5 5.5 17z" />
  </svg>
);
export const ShareIcon = () => (
  <svg {...base}>
    <path d="M10 3v10M6.5 6.5 10 3l3.5 3.5M4 11v5h12v-5" />
  </svg>
);
export const CloseIcon = () => (
  <svg {...base}>
    <path d="M5 5l10 10M15 5 5 15" />
  </svg>
);
