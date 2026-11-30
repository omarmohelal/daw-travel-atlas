import type { Metadata } from "next";

export const metadata: Metadata = { title: "DAW · ضَوّ", robots: { index: false, follow: true } };

/**
 * The bare address has no page of its own: the atlas opens in English at en/ and Arabic lives at ar/.
 * A static host cannot redirect, so this document forwards with a meta refresh. The target is relative,
 * which keeps it correct under any base path.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta httpEquiv="refresh" content="0; url=en/" />
      </head>
      <body style={{ margin: 0, padding: "2rem", fontFamily: "system-ui, sans-serif", background: "#f4eee3", color: "#15212c" }}>
        {children}
      </body>
    </html>
  );
}
