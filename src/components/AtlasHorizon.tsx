"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import type { CityId, EditionKey, Locale, TimeId } from "@/content/types";
import { ui } from "@/content/ui";
import { atlasPath, parseAtlasPath, routePath, withBase } from "@/lib/paths";
import { editionTitle } from "@/lib/meta";
import type { AtlasView } from "@/lib/view";
import { CROP } from "./Atlas";
import { ArrowIcon } from "./Icons";
import { Photo } from "./Photo";

/**
 * The opening, Horizon: the photograph fills the screen inside a thin viewfinder frame, and the city's name
 * stands across it in giant hairline letters that drift apart as the page scrolls. Destinations and hours
 * are two quiet rows of frosted pills at the top of the frame; the edition headline, the way in and the
 * stops of the route sit along its foot. The hours are a native radio group, the cities are links, and the
 * state is read from the address, as in the other art directions.
 */
export function AtlasHorizon({ locale, view, children }: { locale: Locale; view: AtlasView; children?: React.ReactNode }) {
  const t = ui[locale];
  const pathname = usePathname();
  const { city, time } = parseAtlasPath(pathname);
  const key: EditionKey = `${city}-${time}`;
  const edition = view.editions[key];
  const cityInfo = view.cities.find((c) => c.id === city)!;
  const timeName = view.times.find((x) => x.id === time)!.name;
  // Latin letters can part from each other; Arabic letters are joined, so the Arabic word moves as one.
  const letters = locale === "ar" ? null : Array.from(cityInfo.name);
  const count = Array.from(cityInfo.name).length;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/immutability -- the tab title follows the edition on screen
    document.title = editionTitle(locale, edition.headline, cityInfo.name, timeName);
  }, [locale, edition.headline, cityInfo.name, timeName]);

  const go = (nextCity: CityId, nextTime: TimeId) => {
    if (nextCity === city && nextTime === time) return;
    window.history.pushState(null, "", withBase(atlasPath(locale, nextCity, nextTime)));
  };

  return (
    <div className="theme atlas hz" data-city={city} data-time={time}>
      <section className="hz-stage" aria-labelledby="hero-title">
        <div className="hz-photos">
          {view.times.map((x) => {
            const k: EditionKey = `${city}-${x.id}`;
            const e = view.editions[k];
            const on = x.id === time;
            return (
              <div
                key={k}
                className="hz-photo"
                data-on={on || undefined}
                style={{ backgroundColor: e.photo.wide.color, "--pd": CROP[k].d, "--pm": CROP[k].m } as React.CSSProperties}
              >
                <Photo photo={e.photo} alt={on ? e.caption : ""} sizes="100vw" priority={on} />
              </div>
            );
          })}
        </div>
        <div className="hz-veil" aria-hidden="true" />
        <p className="hz-word" aria-hidden="true" key={city} style={{ "--n": count } as React.CSSProperties}>
          {letters
            ? letters.map((ch, i) => (
                <span key={i} style={{ "--i": i - (letters.length - 1) / 2 } as React.CSSProperties}>
                  {ch}
                </span>
              ))
            : cityInfo.name}
        </p>
        <div className="hz-frame" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>

        <nav className="hz-cities" data-cities="" aria-label={t.chooseCity}>
          <ul>
            {view.cities.map((c) => (
              <li key={c.id}>
                <a
                  className="hz-pill"
                  href={withBase(atlasPath(locale, c.id, time))}
                  aria-current={c.id === city ? "page" : undefined}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    go(c.id, time);
                  }}
                >
                  {c.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <fieldset className="hz-hours">
          <legend className="sr-only">{t.chooseTime}</legend>
          {view.times.map((x) => (
            <label key={x.id} className="hz-pill" data-hour={x.id} data-on={x.id === time || undefined}>
              <input type="radio" className="sr-only" name="hour" value={x.id} checked={x.id === time} onChange={() => go(city, x.id)} />
              <i aria-hidden="true" />
              {x.name}
            </label>
          ))}
        </fieldset>

        <div className="hz-head">
          <p className="hz-meta">
            <span>{t.edition(timeName)}</span>
            <i aria-hidden="true">/</i>
            <span>
              {cityInfo.name}
              {locale === "ar" ? "، " : ", "}
              {cityInfo.country}
            </span>
          </p>
          <h1 id="hero-title" className="hz-title">
            <span id="hero-headline" key={key}>
              {edition.headline}
            </span>
          </h1>
        </div>

        <div className="hz-cta">
          <Link className="hz-go" data-go="" href={routePath(locale, city, time)}>
            <span>{t.explore}</span>
            <i aria-hidden="true">
              <ArrowIcon />
            </i>
          </Link>
          <details className="hz-credit">
            <summary>
              {t.photoBy} <bdi>{edition.credit.creator}</bdi>
            </summary>
            <p>
              <span>{edition.caption}</span>
              <a href={edition.credit.licenseUrl} rel="noreferrer">
                {t.license} <bdi>{edition.credit.license}</bdi>
              </a>
              <a href={edition.credit.source} rel="noreferrer">
                {t.viewSource}
              </a>
            </p>
          </details>
        </div>

        <aside className="hz-route" aria-labelledby="hz-route-title">
          <header>
            <h2 id="hz-route-title">{t.routePreview}</h2>
            <p className="hz-mono">{t.stopsCount(edition.stops.length)}</p>
          </header>
          <ol>
            {edition.stops.map((s) => (
              <li key={s.place}>
                <Link href={`${routePath(locale, city, time)}?stop=${s.place}`} prefetch={false}>
                  <bdi>{s.name}</bdi>
                </Link>
              </li>
            ))}
          </ol>
          <p className="hz-mono">{t.totalDistance(edition.total)}</p>
        </aside>
      </section>
      {children}
    </div>
  );
}
