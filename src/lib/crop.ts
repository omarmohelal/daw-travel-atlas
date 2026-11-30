import type { EditionKey } from "@/content/types";

/** Where each photograph is framed: the object-position of the landscape crop (`d`) and of the phone crop (`m`). */
export const CROP: Record<EditionKey, { d: string; m: string }> = {
  "istanbul-dawn": { d: "50% 62%", m: "88% 70%" },
  "istanbul-afternoon": { d: "50% 40%", m: "28% 50%" },
  "istanbul-dusk": { d: "50% 52%", m: "58% 50%" },
  "cairo-dawn": { d: "50% 70%", m: "50% 75%" },
  "cairo-afternoon": { d: "50% 30%", m: "34% 30%" },
  "cairo-dusk": { d: "50% 40%", m: "62% 45%" },
  "siwa-dawn": { d: "50% 50%", m: "50% 55%" },
  "siwa-afternoon": { d: "50% 45%", m: "54% 55%" },
  "siwa-dusk": { d: "50% 60%", m: "60% 60%" },
};
