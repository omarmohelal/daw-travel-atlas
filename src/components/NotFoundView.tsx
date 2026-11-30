"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { localeOf, withBase } from "@/lib/paths";
import { ui } from "@/content/ui";

const noop = () => () => {};
/** Earlier versions of the site lived under these folders. Their addresses now lead to the same page without them. */
const RETIRED = ["day", "cinema", "hours", "guide", "horizon", "table"];

/** not-found.tsx receives no params, so the language is read from the address. */
export function NotFoundView() {
  const pathname = usePathname();
  // The static 404 document is written once, in English, and the first render in the browser must match it.
  // Only after hydration does the view take the language of the address it was asked for.
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const locale = hydrated ? localeOf(pathname) : "en";
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
  }, [locale]);
  useEffect(() => {
    const parts = pathname.split("/").filter(Boolean);
    if (parts.length > 1 && RETIRED.includes(parts[0])) window.location.replace(withBase(`/${parts.slice(1).join("/")}/`));
  }, [pathname]);
  const t = ui[locale];
  return (
    <section className="page-head notfound">
      <div className="notfound__sky" aria-hidden="true">
        <span className="notfound__sun" />
        <p className="notfound__code">404</p>
      </div>
      <h1 className="display display--2">{t.notFoundTitle}</h1>
      <p className="page-head__intro">{t.notFoundBody}</p>
      <Link className="btn btn--primary" href={`/${locale}`}>
        {t.notFoundAction}
      </Link>
    </section>
  );
}
