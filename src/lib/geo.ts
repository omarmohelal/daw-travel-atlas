import type { Locale } from "@/content/types";
import { ui } from "@/content/ui";

export interface LatLon {
  lat: number;
  lon: number;
}

/** Great circle distance in metres. Used only for labelled, approximate, straight line figures. */
export function haversine(a: LatLon, b: LatLon): number {
  const R = 6371000;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Western digits in both languages, so figures match the years written in the copy. */
export const numberFormat = (locale: Locale) =>
  new Intl.NumberFormat(locale === "ar" ? "ar-u-nu-latn" : "en", { maximumFractionDigits: 1 });

/** Rounds hard so the figure reads as an approximation: 350 m, 1.2 km. */
export function formatDistance(metres: number, locale: Locale): string {
  const t = ui[locale];
  const nf = numberFormat(locale);
  if (metres < 950) return `${nf.format(Math.max(50, Math.round(metres / 50) * 50))} ${t.m}`;
  return `${nf.format(Math.round(metres / 100) / 10)} ${t.km}`;
}

/** A round scale bar length (in metres) that fits within maxPx at the given ground resolution. */
export function scaleBar(metersPerPx: number, maxPx: number): { metres: number; px: number } {
  const steps = [50, 100, 200, 250, 500, 1000, 2000];
  let metres = steps[0];
  for (const s of steps) if (s / metersPerPx <= maxPx) metres = s;
  return { metres, px: metres / metersPerPx };
}

/**
 * Map markers that would overlap are pushed apart along the line between them.
 * Positions are percentages of a 4:3 canvas; `min` is the smallest allowed gap as a share of the width
 * (14% keeps 44px touch targets apart on a 328px wide phone map).
 */
export function spreadMarkers(points: readonly { x: number; y: number }[], min = 14): { x: number; y: number; moved: boolean }[] {
  const pts = points.map((p) => ({ x: p.x, y: p.y * 0.75 }));
  for (let pass = 0; pass < 12; pass++) {
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        let dx = pts[j].x - pts[i].x;
        let dy = pts[j].y - pts[i].y;
        let d = Math.hypot(dx, dy);
        if (d >= min) continue;
        if (d < 0.001) {
          dx = 1;
          dy = 0;
          d = 1;
        }
        const push = (min - d) / 2;
        pts[i].x -= (dx / d) * push;
        pts[i].y -= (dy / d) * push;
        pts[j].x += (dx / d) * push;
        pts[j].y += (dy / d) * push;
      }
    }
    for (const p of pts) {
      p.x = Math.min(93, Math.max(7, p.x));
      p.y = Math.min(69, Math.max(6, p.y));
    }
  }
  return pts.map((p, i) => ({
    x: Math.round(p.x * 100) / 100,
    y: Math.round((p.y / 0.75) * 100) / 100,
    moved: Math.hypot(p.x - points[i].x, p.y - points[i].y * 0.75) > 0.5,
  }));
}
