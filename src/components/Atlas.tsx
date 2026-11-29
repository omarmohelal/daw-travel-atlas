"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CityId, EditionKey, Locale, TimeId } from "@/content/types";
import { ui } from "@/content/ui";
import { atlasPath, parseAtlasPath, routePath } from "@/lib/paths";
import { editionTitle } from "@/lib/meta";
import type { AtlasView } from "@/lib/view";
import { ArrowIcon, SunIcon } from "./Icons";
import { Photo } from "./Photo";

const HERO_SIZES = "(max-width: 1099px) 100vw, 62vw";

interface Layers {
  /** The selection these layers were computed for. */
  forKey: EditionKey;
  /** The photograph that is fully visible. It stays until its replacement has loaded. */
  shown: EditionKey;
  /** The photograph being loaded on top of it, if any. */
  incoming: EditionKey | null;
  /** True once `incoming` has loaded and is fading in. */
  ready: boolean;
}

/**
 * The atlas hero. Destination and time are read from the address (/ar/cairo/dusk), so every state is a
 * real, shareable URL and the browser's back and forward buttons work without extra code.
 */
export function Atlas({ locale, view, children }: { locale: Locale; view: AtlasView; children?: React.ReactNode }) {
  const t = ui[locale];
  const pathname = usePathname();
  const { city, time } = parseAtlasPath(pathname);
  const key: EditionKey = `${city}-${time}`;
  const edition = view.editions[key];
  const cityInfo = view.cities.find((c) => c.id === city)!;
  const timeName = view.times.find((x) => x.id === time)!.name;

  const [layers, setLayers] = useState<Layers>({ forKey: key, shown: key, incoming: null, ready: false });
  const [failed, setFailed] = useState<ReadonlySet<EditionKey>>(new Set());
  const latest = useRef(key);

  // Selection changed (click, keyboard, or back/forward): recompute the photo layers during render.
  if (layers.forKey !== key) {
    // A replacement that already loaded becomes the visible base, so rapid switching never flashes back.
    const shown = layers.ready && layers.incoming ? layers.incoming : layers.shown;
    setLayers({ forKey: key, shown, incoming: shown === key ? null : key, ready: false });
  }

  const imgs = useRef(new Map<EditionKey, HTMLImageElement>());

  useEffect(() => {
    latest.current = key;
    document.title = editionTitle(locale, edition.headline, cityInfo.name, timeName);
  }, [key, locale, edition.headline, cityInfo.name, timeName]);

  const select = useCallback(
    (nextCity: CityId, nextTime: TimeId) => {
      if (nextCity === city && nextTime === time) return;
      window.history.pushState(null, "", atlasPath(locale, nextCity, nextTime));
    },
    [city, time, locale],
  );

  /** Called when a layer's image has loaded (or failed). Only the latest selection may win. */
  const settle = useCallback((k: EditionKey, ok: boolean) => {
    if (!ok) setFailed((prev) => new Set(prev).add(k));
    if (k !== latest.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setLayers((prev) => {
      // Returning the same object when nothing changes matters: the image ref runs on every render.
      if (prev.incoming !== k || prev.ready) return prev;
      return reduce ? { ...prev, shown: k, incoming: null, ready: false } : { ...prev, ready: true };
    });
  }, []);

  /** The crossfade finished: the new photograph becomes the base and the old one is dropped. */
  const commit = useCallback((k: EditionKey) => {
    setLayers((prev) => (prev.incoming === k && prev.ready ? { ...prev, shown: k, incoming: null, ready: false } : prev));
  }, []);

  // A photograph that is already in memory (seen before, or cached) never fires a load event, so check for it
  // after each change. Waiting one frame lets the hidden state paint first, which keeps the crossfade.
  const pending = layers.incoming !== null && !layers.ready ? layers.incoming : null;
  useEffect(() => {
    if (!pending) return;
    const check = () => {
      const img = imgs.current.get(pending);
      if (img?.complete) settle(pending, img.naturalWidth > 0);
    };
    const frame = requestAnimationFrame(check);
    // Frames stop in a background tab and a load event can be missed; a slow timer is the safety net.
    const timer = window.setInterval(check, 300);
    return () => {
      cancelAnimationFrame(frame);
      window.clearInterval(timer);
    };
  }, [pending, settle]);

  // Reserve room for the longest headline, excerpt and stop list among this city's three editions.
  const siblings = view.times.map((x) => view.editions[`${city}-${x.id}` as EditionKey]);
  const others = siblings.filter((e) => e !== edition);
  const rows = Math.max(...siblings.map((e) => e.stops.length));

  const visibleKey = layers.incoming && layers.ready ? layers.incoming : layers.shown;
  const visible = view.editions[visibleKey];
  const loading = layers.incoming !== null && !layers.ready;
  const stack = layers.incoming ? [layers.shown, layers.incoming] : [layers.shown];

  return (
    <div className="theme atlas" data-city={city} data-time={time}>
      <section className="hero" aria-labelledby="hero-headline">
        <nav className="cities" aria-label={t.chooseCity}>
          <ul>
            {view.cities.map((c) => (
              <li key={c.id}>
                <a
                  href={atlasPath(locale, c.id, time)}
                  aria-current={c.id === city ? "page" : undefined}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    select(c.id, time);
                  }}
                >
                  {c.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <figure className="hero__figure">
          <div className="frame frame--hero" data-loading={loading || undefined}>
            {stack.map((k, i) => {
              const top = i === 1;
              const e = view.editions[k];
              return (
                <div
                  key={k}
                  className="frame__layer"
                  data-state={top ? (layers.ready ? "in" : "wait") : "base"}
                  style={{ backgroundColor: e.photo.wide.color }}
                  onTransitionEnd={top ? (ev) => ev.propertyName === "opacity" && commit(k) : undefined}
                >
                  {failed.has(k) ? (
                    <div className="frame__fallback" role="img" aria-label={e.caption}>
                      <SunIcon time={e.time} />
                      <p>{t.photoFailed}</p>
                    </div>
                  ) : (
                    <Photo
                      photo={e.photo}
                      alt={e.caption}
                      sizes={HERO_SIZES}
                      priority
                      imgRef={(img) => {
                        if (img) imgs.current.set(k, img);
                        else imgs.current.delete(k);
                      }}
                      onLoad={() => settle(k, true)}
                      onError={() => settle(k, false)}
                    />
                  )}
                </div>
              );
            })}
            <span className="frame__progress" aria-hidden="true" />
          </div>
          <figcaption className="caption">
            <span>{visible.caption}</span>{" "}
            <span className="caption__credit">
              {t.photoBy}:{" "}
              <a href={visible.credit.source} rel="noreferrer">
                <bdi>{visible.credit.creator}</bdi>
              </a>
              {locale === "ar" ? "، " : ", "}
              <bdi>{visible.credit.license}</bdi>
            </span>
          </figcaption>
          <p className="sr-only" role="status" aria-live="polite">
            {loading ? t.loadingPhoto(timeName) : ""}
          </p>
        </figure>

        <fieldset className="times" style={{ "--i": view.times.findIndex((x) => x.id === time) } as React.CSSProperties}>
          <legend className="sr-only">{t.chooseTime}</legend>
          <span className="times__bead" aria-hidden="true" />
          {view.times.map((x) => (
            <label key={x.id} className="times__opt" data-active={x.id === time || undefined}>
              <input
                type="radio"
                name="time-of-day"
                value={x.id}
                checked={x.id === time}
                onChange={() => select(city, x.id)}
              />
              <SunIcon time={x.id} />
              <span className="times__text">
                <span className="times__name">{x.name}</span>
                <span className="times__line">{view.editions[`${city}-${x.id}`].headline}</span>
              </span>
            </label>
          ))}
        </fieldset>

        <div className="hero__head">
          <p className="kicker">
            <span>
              {cityInfo.name}
              {locale === "ar" ? "، " : ", "}
              {cityInfo.country}
            </span>
            <span className="kicker__dot" aria-hidden="true" />
            <span>{t.edition(timeName)}</span>
          </p>
          {/* The other hours of this city sit invisibly in the same cell, so the tallest one sets the height. */}
          <div className="stack">
            <h1 id="hero-headline" className="display hero__headline">
              {edition.headline}
            </h1>
            {others.map((e) => (
              <span key={e.headline} className="display hero__headline stack__ghost" aria-hidden="true">
                {e.headline}
              </span>
            ))}
          </div>
        </div>

        <div className="hero__body">
          <div className="stack">
            <p className="hero__excerpt">{edition.excerpt}</p>
            {others.map((e) => (
              <span key={e.headline} className="hero__excerpt stack__ghost" aria-hidden="true">
                {e.excerpt}
              </span>
            ))}
          </div>
          <div className="preview" style={{ "--rows": rows } as React.CSSProperties}>
            <p className="label">
              {t.routePreview}
              <span className="preview__meta">
                <span>{t.stopsCount(edition.stops.length)}</span>
                <span>{t.totalDistance(edition.total)}</span>
              </span>
            </p>
            <ol>
              {edition.stops.map((name, i) => (
                <li key={name}>
                  <span className="num" aria-hidden="true">
                    {i + 1}
                  </span>
                  {name}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="hero__cta">
          <Link className="btn btn--primary" href={routePath(locale, city, time)}>
            {t.explore}
            <ArrowIcon />
          </Link>
        </div>
      </section>
      {children}
    </div>
  );
}
