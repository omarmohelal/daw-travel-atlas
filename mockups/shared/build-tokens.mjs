// Generates tokens.css from one table of OKLCH values, then measures every pair with the WCAG formula.
// Run from the project root:  node mockups/shared/build-tokens.mjs
// Writes tokens.css and metrics.js (photo and pair numbers that specimen.html prints next to its samples).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");

/* ---------- colour maths: OKLCH -> sRGB, WCAG relative luminance ---------- */
const toLin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
function oklch([L, C, H]) {
  const h = (H * Math.PI) / 180;
  return oklab([L, C * Math.cos(h), C * Math.sin(h)]);
}
function oklab([L, a, b]) {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ ** 3, m = m_ ** 3, s = s_ ** 3;
  const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bl = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  return [r, g, bl]; // linear, may be out of gamut
}
const inGamut = (rgb) => rgb.every((v) => v >= -0.0005 && v <= 1.0005);
const clip = (rgb) => rgb.map((v) => Math.min(1, Math.max(0, v)));
// 8 bit round trip, the same thing a canvas or a screenshot would see
const to8 = (lin) => clip(lin).map((v) => Math.round(toGam(v) * 255));
const lum8 = ([r, g, b]) => 0.2126 * toLin(r / 255) + 0.7152 * toLin(g / 255) + 0.0722 * toLin(b / 255);
const ratio = (a, b) => {
  const [x, y] = [lum8(a), lum8(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
const rgb8 = (spec) => to8(oklch(spec));
const over = (fg, bg, alpha) => fg.map((v, i) => Math.round(v * alpha + bg[i] * (1 - alpha)));
const css = (s) => `oklch(${s[0]} ${s[1]} ${s[2]}${s[3] !== undefined ? ` / ${s[3]}` : ""})`;
const hex = (c) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");

/* ---------- the table ----------
   Seeds, sampled from the three Istanbul photographs (8 x 6 averages):
   dawn      blush sky #ebcdc5, grey blue water #a0b5be, mauve dark shore #413b40
   afternoon teal green water #668e89, brick #892525, ochre #ca8f5b, pale stone #c4beb2
   dusk      lilac grey sky #aaaeb7, slate #797c89, copper #a55d51, charcoal #353236 */
const ramps = {
  dawn: {
    note: "blush sky and mauve shore",
    s0: [0.968, 0.012, 35], s1: [0.94, 0.02, 33], s2: [0.905, 0.03, 32],
    i0: [0.25, 0.02, 330], i1: [0.36, 0.02, 332], i2: [0.45, 0.02, 335],
    line: [0.84, 0.025, 30], edge: [0.58, 0.03, 330],
    onPhoto: [0.985, 0.006, 60], scrim: [0.2, 0.025, 330, 0.66],
  },
  afternoon: {
    note: "teal water and pale stone",
    s0: [0.976, 0.014, 95], s1: [0.947, 0.024, 92], s2: [0.912, 0.034, 88],
    i0: [0.24, 0.03, 205], i1: [0.36, 0.03, 205], i2: [0.45, 0.03, 200],
    line: [0.85, 0.028, 92], edge: [0.58, 0.04, 200],
    onPhoto: [0.985, 0.008, 95], scrim: [0.2, 0.03, 205, 0.66],
  },
  dusk: {
    note: "lilac slate and charcoal, a dark ramp",
    s0: [0.2, 0.018, 300], s1: [0.245, 0.022, 300], s2: [0.295, 0.026, 300],
    i0: [0.955, 0.01, 300], i1: [0.87, 0.014, 300], i2: [0.77, 0.02, 295],
    line: [0.36, 0.03, 300], edge: [0.6, 0.035, 300],
    onPhoto: [0.975, 0.01, 300], scrim: [0.14, 0.02, 295, 0.66],
  },
};
// accent, on-accent, detail per city; `dusk` overrides keep them readable on the dark ramp
const cities = {
  istanbul: {
    note: "ferry blue, warm paper, vermilion",
    accent: [0.42, 0.09, 245], on: [0.985, 0.004, 90], detail: [0.58, 0.19, 35],
    dusk: { accent: [0.75, 0.085, 240], on: [0.2, 0.02, 300], detail: [0.7, 0.17, 38] },
  },
  cairo: {
    note: "limestone, ink, mulberry",
    accent: [0.38, 0.11, 355], on: [0.985, 0.004, 90], detail: [0.5, 0.15, 355],
    dusk: { accent: [0.75, 0.085, 352], on: [0.2, 0.02, 300], detail: [0.72, 0.13, 350] },
  },
  siwa: {
    note: "chalk, olive, dusk blue",
    accent: [0.43, 0.085, 125], on: [0.985, 0.004, 90], detail: [0.44, 0.1, 262],
    dusk: { accent: [0.76, 0.085, 125], on: [0.2, 0.02, 300], detail: [0.72, 0.1, 250] },
  },
};
const accentFor = (city, time) => ({ ...cities[city], ...(time === "dusk" ? cities[city].dusk : {}) });

/* ---------- measure ---------- */
const warn = [];
const checkGamut = (name, spec) => {
  if (!inGamut(oklch(spec))) warn.push(`${name} ${css(spec)} is outside sRGB (clipped)`);
};
const pairs = [];
for (const [t, r] of Object.entries(ramps)) {
  for (const k of ["s0", "s1", "s2", "i0", "i1", "i2", "line", "edge", "onPhoto", "scrim"]) checkGamut(`${t}.${k}`, r[k]);
  for (const c of Object.keys(cities)) {
    const a = accentFor(c, t);
    for (const k of ["accent", "on", "detail"]) checkGamut(`${t}.${c}.${k}`, a[k]);
    const S0 = rgb8(r.s0), S1 = rgb8(r.s1), S2 = rgb8(r.s2);
    const acc = rgb8(a.accent), on = rgb8(a.on), det = rgb8(a.detail);
    const add = (id, need, fg, bg) => pairs.push({ time: t, city: c, id, need, ratio: +ratio(fg, bg).toFixed(2) });
    add("ink0/s0", 4.5, rgb8(r.i0), S0);
    add("ink1/s0", 4.5, rgb8(r.i1), S0);
    add("ink2/s0", 4.5, rgb8(r.i2), S0);
    add("ink2/s2", 4.5, rgb8(r.i2), S2);
    add("ink0/s2", 4.5, rgb8(r.i0), S2);
    add("accent text/s0", 4.5, acc, S0);
    add("accent text/s2", 4.5, acc, S2);
    add("on-accent/accent", 4.5, on, acc);
    add("detail/s0", 3, det, S0);
    add("detail/s2", 3, det, S2);
    add("edge/s0", 3, rgb8(r.edge), S0);
    add("accent/s0 boundary", 3, acc, S0);
        // pressed button: color-mix(in oklab, accent 75%, ink-0), the same mix the specimen CSS uses
    const lab = ([L, C, H]) => [L, C * Math.cos((H * Math.PI) / 180), C * Math.sin((H * Math.PI) / 180)];
    const A = lab(a.accent), I = lab(r.i0);
    const pressed = to8(oklab(A.map((v, i) => v * 0.75 + I[i] * 0.25)));
    add("on-accent/pressed", 4.5, on, pressed);
  }
}
const fails = pairs.filter((p) => p.ratio < p.need);

/* ---------- photographs ---------- */
const photoOut = {};
const regionFrac = { x0: 0.04, x1: 0.96, y0: 0.42, y1: 0.96 };
for (const t of Object.keys(ramps)) {
  const f = path.join(root, `public/photos/istanbul-${t}-wide-1536.webp`);
  const { data, info } = await sharp(f).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const x0 = Math.round(regionFrac.x0 * W), x1 = Math.round(regionFrac.x1 * W);
  const y0 = Math.round(regionFrac.y0 * H), y1 = Math.round(regionFrac.y1 * H);
  let minL = 9, maxL = -1, minPx, maxPx;
  const ls = [];
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const i = (y * W + x) * 3, px = [data[i], data[i + 1], data[i + 2]];
    const L = lum8(px);
    ls.push(L);
    if (L < minL) { minL = L; minPx = px; }
    if (L > maxL) { maxL = L; maxPx = px; }
  }
  ls.sort((a, b) => a - b);
  const p99 = ls[Math.floor(ls.length * 0.99)];
  const r = ramps[t];
  const photo = rgb8(r.onPhoto);
  const sc = rgb8(r.scrim);
  const a = r.scrim[3];
  const lightest = over(sc, maxPx, a), darkest = over(sc, minPx, a);
  photoOut[t] = {
    region: "x 4 to 96 percent, y 42 to 96 percent",
    lightestPx: hex(maxPx), darkestPx: hex(minPx),
    bareOnLightest: +ratio(photo, maxPx).toFixed(2),
    scrimOnLightest: +ratio(photo, lightest).toFixed(2),
    scrimOnDarkest: +ratio(photo, darkest).toFixed(2),
    p99Lum: +p99.toFixed(3), maxLum: +maxL.toFixed(3), minLum: +minL.toFixed(3),
    // whole photograph, in case a layout moves the panel
    note: "scrim alpha " + a,
  };
}

/* ---------- write tokens.css ---------- */
const sel = (time, city) =>
  `:is([data-city="${city}"][data-time="${time}"], [data-time="${time}"] [data-city="${city}"], [data-city="${city}"] [data-time="${time}"])`;
let out = `/* DAW shared tokens. One arc, two scripts.
   Generated by build-tokens.mjs (edit the table there, not this file).
   Put data-time and data-city on the same element (html or body); nested elements also work.

   Seeds sampled from the three Istanbul photographs:
     dawn       blush sky #ebcdc5, grey blue water #a0b5be, mauve dark shore #413b40
     afternoon  teal green water #668e89, brick #892525, ochre #ca8f5b, pale stone #c4beb2
     dusk       lilac grey sky #aaaeb7, slate #797c89, copper #a55d51, charcoal #353236 */

:root {
  /* Space: a 4px grid. Every step is a multiple of 4. */
  --sp-1: 4px;
  --sp-2: 8px;
  --sp-3: 12px;
  --sp-4: 16px;
  --sp-5: 24px;
  --sp-6: 32px;
  --sp-7: 48px;
  --sp-8: 64px;
  --sp-9: 96px;
  --gutter: clamp(16px, 4vw, 48px);
  --measure: 62ch;

  /* Radius rule: controls 2px, panels and cards 4px, nothing softer except true circles (beads, counts). */
  --r-control: 2px;
  --r-panel: 4px;
  --r-round: 999px;
  --line-w: 1px;
  --ring-w: 2px;
  --ring-offset: 3px;

  /* Fonts. Latin and Arabic each get a display face and a text face; the other script is the fallback. */
  --font-display-en: "Instrument Serif", "Aref Ruqaa", "Times New Roman", serif;
  --font-text-en: "Instrument Sans", "IBM Plex Sans Arabic", system-ui, sans-serif;
  --font-display-ar: "Aref Ruqaa", "Instrument Serif", "Times New Roman", serif;
  --font-text-ar: "IBM Plex Sans Arabic", "Instrument Sans", system-ui, sans-serif;

  /* Type scale, named roles. English values here, Arabic values in the :lang(ar) block below.
     Sentence case only: labels never use capitals or letter spacing as a style. */
  --fs-display: clamp(2.75rem, 1.5rem + 4.6vw, 5.25rem);
  --lh-display: 1;
  --ls-display: -0.015em;
  --fw-display: 400;

  --fs-title: clamp(1.75rem, 1.3rem + 1.9vw, 2.75rem);
  --lh-title: 1.08;
  --ls-title: -0.01em;
  --fw-title: 400;

  --fs-body: 1rem;
  --lh-body: 1.55;
  --ls-body: 0;
  --fw-body: 400;

  --fs-label: 0.8125rem;
  --lh-label: 1.4;
  --ls-label: 0.01em;
  --fw-label: 600;

  --font-display: var(--font-display-en);
  --font-text: var(--font-text-en);

  /* Motion. Slow is for the photograph and the hour change, fast is for pressing things. */
  --dur-instant: 80ms;
  --dur-fast: 160ms;
  --dur-base: 240ms;
  --dur-slow: 700ms;
  --dur-arc: 900ms;
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --ease-linear: linear;
}

/* Arabic runs taller and heavier than Latin at the same size: more leading, no tracking, display at 86%. */
:is(:lang(ar), [dir="rtl"]) {
  --font-display: var(--font-display-ar);
  --font-text: var(--font-text-ar);
  --fs-display: calc(clamp(2.75rem, 1.5rem + 4.6vw, 5.25rem) * 0.86);
  --lh-display: 1.4;
  --ls-display: 0;
  --fw-display: 700;
  --fs-title: calc(clamp(1.75rem, 1.3rem + 1.9vw, 2.75rem) * 0.9);
  --lh-title: 1.5;
  --ls-title: 0;
  --fw-title: 700;
  --fs-body: 1.0625rem;
  --lh-body: 1.85;
  --fs-label: 0.875rem;
  --lh-label: 1.7;
  --ls-label: 0;
  --fw-label: 500;
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --dur-instant: 0.01ms;
    --dur-fast: 0.01ms;
    --dur-base: 0.01ms;
    --dur-slow: 0.01ms;
    --dur-arc: 0.01ms;
  }
}


/* ---------- Time ramps ----------
   surface-0 page, surface-1 raised, surface-2 sunken or hovered.
   ink-0 main text, ink-1 secondary, ink-2 tertiary (still 4.5:1 on surface-0 and surface-2).
   line is a hairline for decoration; edge is the 3:1 boundary of controls.
   on-photo and scrim: text over a photograph sits on a flat scrim panel, never on the bare image. */
`;
for (const [t, r] of Object.entries(ramps)) {
  out += `
[data-time="${t}"] {
  color-scheme: ${t === "dusk" ? "dark" : "light"};
  --surface-0: ${css(r.s0)};
  --surface-1: ${css(r.s1)};
  --surface-2: ${css(r.s2)};
  --ink-0: ${css(r.i0)};
  --ink-1: ${css(r.i1)};
  --ink-2: ${css(r.i2)};
  --line: ${css(r.line)};
  --edge: ${css(r.edge)};
  --focus: ${css(r.i0)};
  --on-photo: ${css(r.onPhoto)};
  --scrim: ${css(r.scrim)};
}
`;
}
out += `
/* ---------- City identities ----------
   accent: buttons, links, the active hour. on-accent: text on an accent fill. detail: the sun bead and small marks.
   Defaults are the light ramps; the compound selectors below retune for dusk, which is a dark ramp. */
`;
for (const [c, d] of Object.entries(cities)) {
  out += `
[data-city="${c}"] {
  /* ${d.note} */
  --accent: ${css(d.accent)};
  --on-accent: ${css(d.on)};
  --detail: ${css(d.detail)};
}
${sel("dusk", c)} {
  --accent: ${css(d.dusk.accent)};
  --on-accent: ${css(d.dusk.on)};
  --detail: ${css(d.dusk.detail)};
}
`;
}
fs.writeFileSync(path.join(here, "tokens.css"), out);

/* ---------- write metrics.js and print ---------- */
const hexes = {};
for (const [t, r] of Object.entries(ramps)) {
  hexes[t] = Object.fromEntries(["s0", "s1", "s2", "i0", "i1", "i2", "line", "edge"].map((k) => [k, hex(rgb8(r[k]))]));
}
fs.writeFileSync(
  path.join(here, "metrics.js"),
  `/* generated by build-tokens.mjs */\nwindow.DAW_PAIRS = ${JSON.stringify(pairs)};\nwindow.DAW_PHOTOS = ${JSON.stringify(photoOut, null, 1)};\n`
);
const pad = (s, n) => String(s).padEnd(n);
console.log("gamut warnings:", warn.length ? warn : "none");
for (const t of Object.keys(ramps)) for (const c of Object.keys(cities)) {
  console.log(`\n${t} x ${c}`);
  for (const p of pairs.filter((q) => q.time === t && q.city === c))
    console.log("  " + pad(p.id, 22) + pad(p.ratio, 7) + "need " + p.need + (p.ratio < p.need ? "  FAIL" : ""));
}
console.log("\nFAILS:", fails.length);
for (const f of fails) console.log(" ", f.time, f.city, f.id, f.ratio, "need", f.need);
console.log("\nphotos", JSON.stringify(photoOut, null, 1));
console.log(JSON.stringify(hexes));
