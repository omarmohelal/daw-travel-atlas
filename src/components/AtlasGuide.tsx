"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import type { CityId, EditionKey, Locale, TimeId } from "@/content/types";
import { ui } from "@/content/ui";
import { asset, atlasPath, parseAtlasPath, routePath, withBase } from "@/lib/paths";
import { editionTitle } from "@/lib/meta";
import type { AtlasView, PhotoView } from "@/lib/view";
import { GUIDE_SIZES } from "@/lib/design";
import { CROP } from "./Atlas";

/** The portrait crop at every size: the poster is upright on phones and on wide screens alike. */
function Poster({ photo, alt, priority }: { photo: PhotoView; alt: string; priority: boolean }) {
  const set = (ext: string) => photo.tall.widths.map((w) => `${asset(`/photos/${photo.id}-tall-${w}.${ext}`)} ${w}w`).join(", ");
  return (
    <picture>
      <source type="image/avif" srcSet={set("avif")} sizes={GUIDE_SIZES} />
      <source type="image/webp" srcSet={set("webp")} sizes={GUIDE_SIZES} />
      <img
        src={asset(`/photos/${photo.id}-tall.jpg`)}
        alt={alt}
        width={828}
        height={932}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
      />
    </picture>
  );
}

/**
 * The opening, Guide: a printed guide on paper. The city's three hours are a deck of posters with a tab
 * each; the chosen hour lies on top and the other two show their tabs behind it. Beside the deck: the city,
 * the edition headline, the three destinations as pills and the stops of the route as a table. The way into
 * the route rides in a bar at the foot of the screen. The hours are a native radio group, the cities are
 * links, and the state is read from the address, as in the other two art directions.
 */
export function AtlasGuide({ locale, view, children }: { locale: Locale; view: AtlasView; children?: React.ReactNode }) {
  const t = ui[locale];
  const pathname = usePathname();
  const { city, time } = parseAtlasPath(pathname);
  const key: EditionKey = `${city}-${time}`;
  const edition = view.editions[key];
  const cityInfo = view.cities.find((c) => c.id === city)!;
  const timeName = view.times.find((x) => x.id === time)!.name;
  const behind = view.times.filter((x) => x.id !== time).map((x) => x.id);

  useEffect(() => {
    document.title = editionTitle(locale, edition.headline, cityInfo.name, timeName);
  }, [locale, edition.headline, cityInfo.name, timeName]);

  const go = (nextCity: CityId, nextTime: TimeId) => {
    if (nextCity === city && nextTime === time) return;
    window.history.pushState(null, "", withBase(atlasPath(locale, nextCity, nextTime)));
  };

  return (
    <div className="theme atlas gd" data-city={city} data-time={time}>
      <section className="gd-stage" aria-labelledby="hero-title">
        <div className="gd-intro">
          <p className="gd-crumb">
            <span>{t.navAtlas}</span>
            <i aria-hidden="true">/</i>
            <span>{cityInfo.name}</span>
            <i aria-hidden="true">/</i>
            <span>{timeName}</span>
          </p>
          <h1 id="hero-title" className="gd-title">
            <span className="gd-title__city">{cityInfo.name}</span>
            <span className="gd-title__head" id="hero-headline" key={key}>
              {edition.headline}
            </span>
          </h1>
        </div>

        <div className="gd-cover">
          <fieldset className="gd-deck">
            <legend className="sr-only">{t.chooseTime}</legend>
            {view.times.map((x, slot) => {
              const k: EditionKey = `${city}-${x.id}`;
              const e = view.editions[k];
              const on = x.id === time;
              return (
                <div
                  key={k}
                  className="gd-card"
                  data-on={on || undefined}
                  data-rank={on ? 0 : 1 + behind.indexOf(x.id)}
                  data-slot={slot}
                  style={{ "--tone": e.photo.tall.color, "--pm": CROP[k].m } as React.CSSProperties}
                  onClick={(ev) => {
                    // The tab is the control; pressing the visible edge of a poster behind does the same.
                    if (!(ev.target as HTMLElement).closest("label")) go(city, x.id);
                  }}
                >
                  <Poster photo={e.photo} alt={on ? e.caption : ""} priority={on} />
                  <label className="gd-card__tab" data-hour={x.id}>
                    <input type="radio" className="sr-only" name="hour" value={x.id} checked={on} onChange={() => go(city, x.id)} />
                    {x.name}
                  </label>
                </div>
              );
            })}
          </fieldset>
          <details className="gd-credit">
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

        <p className="gd-lede">{edition.excerpt}</p>

        <div className="gd-pick">
          <h2 className="gd-h" id="gd-cities-title">
            {t.chooseCity}
          </h2>
          <nav className="gd-cities" data-cities="" aria-labelledby="gd-cities-title">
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
                    <span className="gd-cities__thumb" style={{ backgroundColor: view.editions[`${c.id}-${time}` as EditionKey].photo.wide.color }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={asset(`/photos/${c.id}-${time}-wide-640.webp`)} alt="" width={64} height={64} decoding="async" />
                    </span>
                    <span>{c.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="gd-route">
          <header className="gd-route__head">
            <h2 className="gd-h">{t.routePreview}</h2>
            <p className="gd-mono">{t.stopsCount(edition.stops.length)}</p>
          </header>
          <div className="gd-table">
            <ol>
              {edition.stops.map((s, i) => (
                <li key={s.place}>
                  <span className="gd-table__n" aria-hidden="true">
                    {i + 1}
                  </span>
                  <Link className="gd-table__name" href={`${routePath(locale, city, time)}?stop=${s.place}`} prefetch={false}>
                    <bdi>{s.name}</bdi>
                  </Link>
                  {s.photo && (
                    <span className="gd-table__thumb" style={{ backgroundColor: s.photo.color }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`${s.photo.base}-480.webp`} alt="" width={72} height={54} loading="lazy" decoding="async" />
                    </span>
                  )}
                </li>
              ))}
            </ol>
            <p className="gd-table__foot gd-mono">{t.totalDistance(edition.total)}</p>
          </div>
        </div>
      </section>

      {children}

      {/* The way in stays within reach: a bar at the foot of the screen for as long as the atlas is on it. */}
      <div className="gd-bar">
        <span className="gd-bar__thumb" style={{ backgroundColor: edition.photo.wide.color }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset(`/photos/${key}-wide-640.webp`)} alt="" width={48} height={48} decoding="async" />
        </span>
        <p className="gd-bar__text">
          <strong>
            {cityInfo.name}
            {locale === "ar" ? "، " : ", "}
            {t.edition(timeName)}
          </strong>
          <span>
            {t.firstStop}: <bdi>{edition.stops[0]?.name}</bdi>
          </span>
        </p>
        <Link className="btn btn--primary gd-bar__go" data-go="" href={routePath(locale, city, time)}>
          {t.explore}
        </Link>
      </div>
    </div>
  );
}
