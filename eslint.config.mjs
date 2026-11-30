import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Design mockups and local originals are not part of the app.
    "mockups/**",
    "photo-src/**",
    "test-results/**",
    "playwright-report/**",
    // The bundled design skill and per-design export folders are not app code.
    "skills/**",
    ".out-*/**",
  ]),
]);

export default eslintConfig;
