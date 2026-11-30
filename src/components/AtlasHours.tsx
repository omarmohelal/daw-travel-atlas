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
import { Photo } from "./Photo";

/**
 * The opening, Three Hours: the city's three photographs stand side by side, one per hour. The chosen hour
 * is wide and the other two are slivers you can press, so the day is always on screen. The page takes the
 * colour of the hour, and the city name is set across the photographs as a poster word. The hours are a
 * native radio group; the cities are links. State is read from the address, as in the Cinema build.
 */
export function AtlasHours({ locale, view, children }: { locale: Locale; view: AtlasView; children?: React.ReactNode }) {
  const t = ui[locale];
  const pathname = usePathname();
  const { city, time } = parseAtlasPath(pathname);
  const key: EditionKey = `${city}-${time}`;
  const edition = view.editions[key];
  const cityInfo = view.cities.find((c) => c.id === city)!;
  const timeName = view.times.find((x) => x.id === time)!.name;

  useEffect(() => {
    document.title = editionTitle(locale, edition.headline, cityInfo.name, timeName);
  }, [locale, edition.headline, cityInfo.name, timeName]);

  const go = (nextCity: CityId, nextTime: TimeId) => {
    if (nextCity === city && nextTime === time) return;
    window.history.pushState(null, "", withBase(atlasPath(locale, nextCity, nextTime)));
  };

  return (
    <div className="theme atlas th" data-city={city} data-time={time}>
      <section className="th-stage" aria-labelledby="hero-title">
        <fieldset className="th-slats">
          <legend className="sr-only">{t.chooseTime}</legend>
          {view.times.map((x) => {
            const k: EditionKey = `${city}-${x.id}`;
            const e = view.editions[k];
            const on = x.id === time;
            return (
              <label
                key={k}
                className="th-slat"
                data-hour={x.id}
                data-on={on || undefined}
                style={{ backgroundColor: e.photo.wide.color, "--pd": CROP[k].d, "--pm": CROP[k].m } as React.CSSProperties}
              >
                <input type="radio" className="sr-only" name="hour" value={x.id} checked={on} onChange={() => go(city, x.id)} />
                <Photo photo={e.photo} alt={on ? e.caption : ""} mode="wide" sizes="(min-width: 900px) 80vw, 100vw" priority={on} />
                <span className="th-slat__name">{x.name}</span>
              </label>
            );
          })}
        </fieldset>

        <div className="th-lower">
          <h1 id="hero-title" className="th-title">
            <span className="th-title__city" key={city}>
              {cityInfo.name}
            </span>
            <span className="th-title__edition">{t.edition(timeName)}</span>
            <span className="th-title__head" id="hero-headline" key={key}>
              {edition.headline}
            </span>
          </h1>

          <div className="th-side">
            <nav className="th-cities" data-cities="" aria-label={t.chooseCity}>
              <ul>
                {view.cities.map((c) => (
                  <li key={c.id}>
                    <a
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
            <div className="th-go">
              <p className="th-stop">
                <span>{t.firstStop}</span>
                <bdi>{edition.stops[0]?.name}</bdi>
              </p>
              <Link className="btn btn--primary th-btn" data-go="" href={routePath(locale, city, time)}>
                {t.explore}
              </Link>
            </div>
          </div>

          <details className="th-credit">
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
      </section>
      {children}
    </div>
  );
}
