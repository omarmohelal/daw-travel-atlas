"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { localeOf } from "@/lib/paths";
import { ui } from "@/content/ui";
import { ArrowIcon } from "./Icons";

const noop = () => () => {};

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
  const t = ui[locale];
  return (
    <section className="page-head notfound">
      <p className="kicker">404</p>
      <h1 className="display">{t.notFoundTitle}</h1>
      <p className="page-head__intro">{t.notFoundBody}</p>
      <Link className="btn btn--primary" href={`/${locale}`}>
        {t.notFoundAction}
        <ArrowIcon />
      </Link>
    </section>
  );
}
