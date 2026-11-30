import type { Metadata } from "next";
import { NotFoundView } from "@/components/NotFoundView";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = { title: "404 · DAW ضَوّ" };

/**
 * The single 404 document of the static export (out/404.html). It is served for any address that
 * matches no page, in either language, so the view reads the language from the address in the browser.
 */
export default function GlobalNotFound() {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <main id="main">
          <NotFoundView />
        </main>
      </body>
    </html>
  );
}
