import { defineConfig, devices } from "@playwright/test";

/*
  End-to-end checks of the brief's acceptance list.
  Local:  npm run build && npm start   (serves out/ under /daw-travel-atlas on port 3211), then npm test
  Live:   BASE_URL=https://<user>.github.io/daw-travel-atlas/ npm test
*/
const BASE_URL = process.env.BASE_URL ?? "http://localhost:3211/daw-travel-atlas/";

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL: BASE_URL.endsWith("/") ? BASE_URL : `${BASE_URL}/`,
    // The system Chrome when there is no bundled browser on this machine.
    channel: process.env.PW_CHANNEL ?? (process.env.CI ? undefined : "chrome"),
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "phone", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
  ],
});
