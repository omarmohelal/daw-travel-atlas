"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { CityId, EditionKey, Locale, TimeId } from "@/content/types";
import { ui } from "@/content/ui";
import { entryId, toggleEntry, useFieldbook } from "@/lib/fieldbook";
import { asset, atlasPath, parseAtlasPath, routePath, withBase } from "@/lib/paths";
import { editionTitle } from "@/lib/meta";
import type { AtlasView } from "@/lib/view";
import { CROP } from "./Atlas";
import { ArrowIcon, BookmarkIcon, SunIcon } from "./Icons";
import { Photo } from "./Photo";

/**
 * The opening, Light Table: one featured photograph beside a table of all nine editions, three cities down and
 * three hours across, like slides laid out on a light table. Picking a slide, a city or an hour changes the
 * featured photograph, the headline and the route below, and writes the choice to the address. The hours are a
 * native radio group and the cities are links, as in the other art directions; the slides are links too.
 */
export function AtlasTable({ locale, view }: { locale: Locale; view: AtlasView; children?: React.ReactNode }) {
  const t = ui[locale];
  const pathname = usePathname();
  const { city, time } = parseAtlasPath(pathname);
  const key: EditionKey = `${city}-${time}`;
  const edition = view.editions[key];
  const cityInfo = view.cities.find((c) => c.id === city)!;
  const timeName = view.times.find((x) => x.id === time)!.name;
  const saved = useFieldbook();
  const [announce, setAnnounce] = useState("");
  const sep = locale === "ar" ? "، " : ", ";

  useEffect(() => {
    document.title = editionTitle(locale, edition.headline, cityInfo.name, timeName);
  }, [locale, edition.headline, cityInfo.name, timeName]);

  const go = (nextCity: CityId, nextTime: TimeId) => {
    if (nextCity === city && nextTime === time) return;
    window.history.pushState(null, "", withBase(atlasPath(locale, nextCity, nextTime)));
  };
  const plain = (e: React.MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0);

  return (
    <div className="theme atlas lt" data-city={city} data-time={time}>
      <section className="lt-open" aria-labelledby="hero-title">
        <div className="lt-card">
          {view.times.map((x) => {
            const k: EditionKey = `${city}-${x.id}`;
            const e = view.editions[k];
            const on = x.id === time;
            return (
              <div
                key={k}
                className="lt-photo"
                data-on={on || undefined}
                style={{ backgroundColor: e.photo.wide.color, "--pd": CROP[k].d, "--pm": CROP[k].m } as React.CSSProperties}
              >
                <Photo photo={e.photo} alt={on ? e.caption : ""} sizes="(min-width: 900px) 58vw, 100vw" priority={on} />
              </div>
            );
          })}
          <p className="lt-chip">
            <SunIcon time={time} />
            <span>{t.edition(timeName)}</span>
          </p>
          <details className="lt-credit">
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
          <h1 id="hero-title" className="lt-title">
            <span id="hero-headline" key={key}>
              {edition.headline}
            </span>
          </h1>
          <Link className="lt-go" data-go="" href={routePath(locale, city, time)}>
            <span>{t.explore}</span>
            <i aria-hidden="true">
              <ArrowIcon />
            </i>
          </Link>
        </div>

        <div className="lt-side">
          <p className="lt-tag">{t.tagline}</p>
          <p className="lt-word" aria-hidden="true" key={city}>
            {cityInfo.name}
          </p>
          <p className="lt-excerpt" key={key}>
            {edition.excerpt}
          </p>
          <ol className="lt-chips" aria-label={t.routePreview} key={`chips-${key}`}>
            {edition.stops.map((s, i) => (
              <li key={s.place}>
                <Link href={`${routePath(locale, city, time)}?stop=${s.place}`} prefetch={false}>
                  <b aria-hidden="true">{i + 1}</b>
                  <bdi>{s.name}</bdi>
                </Link>
              </li>
            ))}
          </ol>

          <div className="lt-table">
            <fieldset className="lt-hours">
              <legend className="sr-only">{t.chooseTime}</legend>
              {view.times.map((x, col) => (
                <label key={x.id} className="lt-hour" data-hour={x.id} data-on={x.id === time || undefined} style={{ gridColumn: col + 2 }}>
                  <input type="radio" className="sr-only" name="hour" value={x.id} checked={x.id === time} onChange={() => go(city, x.id)} />
                  <SunIcon time={x.id} />
                  {x.name}
                </label>
              ))}
            </fieldset>
            <nav className="lt-cities" data-cities="" aria-label={t.chooseCity}>
              {view.cities.map((c, row) => (
                <a
                  key={c.id}
                  className="lt-city"
                  style={{ gridRow: row + 2 }}
                  href={withBase(atlasPath(locale, c.id, time))}
                  aria-current={c.id === city ? "page" : undefined}
                  onClick={(e) => {
                    if (!plain(e)) return;
                    e.preventDefault();
                    go(c.id, time);
                  }}
                >
                  {c.name}
                  <small>{c.country}</small>
                </a>
              ))}
            </nav>
            {view.cities.map((c, row) =>
              view.times.map((x, col) => {
                const k: EditionKey = `${c.id}-${x.id}`;
                const e = view.editions[k];
                const on = c.id === city && x.id === time;
                return (
                  <a
                    key={k}
                    className="lt-slide"
                    style={{ gridRow: row + 2, gridColumn: col + 2, backgroundColor: e.photo.wide.color }}
                    href={withBase(atlasPath(locale, c.id, x.id))}
                    data-on={on || undefined}
                    data-row={c.id === city || undefined}
                    aria-label={`${c.name}${sep}${x.name}: ${e.headline}`}
                    title={e.headline}
                    onClick={(ev) => {
                      if (!plain(ev)) return;
                      ev.preventDefault();
                      go(c.id, x.id);
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- tiny pre-sized thumbnail */}
                    <img src={asset(`/photos/${k}-wide-640.webp`)} alt="" width={640} height={427} decoding="async" />
                  </a>
                );
              }),
            )}
          </div>
        </div>
      </section>

      <section className="lt-route" aria-labelledby="lt-route-title">
        <header className="lt-route__head">
          <div>
            <p className="lt-route__meta">
              {cityInfo.name}
              {sep}
              {timeName}
            </p>
            <h2 id="lt-route-title">{t.routePreview}</h2>
          </div>
          <p>
            {t.stopsCount(edition.stops.length)}. {t.totalDistance(edition.total)}.
          </p>
        </header>
        <ol className="lt-stops" key={key}>
          {edition.stops.map((s, i) => {
            const id = entryId(city, time, s.place);
            const isSaved = saved.includes(id);
            return (
              <li key={s.place} className="lt-stop" style={{ "--i": i } as React.CSSProperties}>
                <Link className="lt-stop__photo" href={`${routePath(locale, city, time)}?stop=${s.place}`} prefetch={false} style={{ backgroundColor: s.photo?.color }}>
                  {s.photo && (
                    // eslint-disable-next-line @next/next/no-img-element -- pre-sized stop photograph
                    <img src={`${s.photo.base}-480.webp`} alt={s.photo.alt} width={480} height={360} loading="lazy" decoding="async" />
                  )}
                  <b aria-hidden="true">{i + 1}</b>
                </Link>
                <div className="lt-stop__text">
                  <h3>
                    <Link href={`${routePath(locale, city, time)}?stop=${s.place}`} prefetch={false}>
                      <bdi>{s.name}</bdi>
                    </Link>
                  </h3>
                  <button
                    type="button"
                    className="lt-save"
                    aria-pressed={isSaved}
                    onClick={() => {
                      const now = toggleEntry(id);
                      setAnnounce(now ? t.savedFeedback(s.name) : t.removedFeedback(s.name));
                    }}
                  >
                    <BookmarkIcon filled={isSaved} />
                    {isSaved ? t.saved : t.save}
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="sr-only" role="status" aria-live="polite">
          {announce}
        </p>
      </section>
    </div>
  );
}
