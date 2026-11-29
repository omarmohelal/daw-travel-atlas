"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isLocale, type Locale } from "@/content/types";
import { ui } from "@/content/ui";
import { ArrowIcon } from "./Icons";

/** not-found.tsx receives no params, so the language is read from the address. */
export function NotFoundView() {
  const first = usePathname().split("/")[1] ?? "";
  const locale: Locale = isLocale(first) ? first : "en";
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
