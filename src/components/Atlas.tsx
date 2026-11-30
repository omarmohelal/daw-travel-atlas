"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CityId, EditionKey, Locale, TimeId } from "@/content/types";
import { ui } from "@/content/ui";
import { asset, atlasPath, parseAtlasPath, routePath, withBase } from "@/lib/paths";
import { editionTitle } from "@/lib/meta";
import type { AtlasView } from "@/lib/view";
import { HourDock } from "./HourDock";
import { SunIcon } from "./Icons";
import { Photo } from "./Photo";

/** Art direction per photograph: the object-position of the landscape crop (`d`) and of the phone crop (`m`). */
export const CROP: Record<EditionKey, { d: string; m: string }> = {
  "istanbul-dawn": { d: "50% 62%", m: "88% 70%" },
  "istanbul-afternoon": { d: "50% 40%", m: "28% 50%" },
  "istanbul-dusk": { d: "50% 52%", m: "58% 50%" },
  "cairo-dawn": { d: "50% 70%", m: "50% 75%" },
  "cairo-afternoon": { d: "50% 30%", m: "34% 30%" },
  "cairo-dusk": { d: "50% 40%", m: "62% 45%" },
  "siwa-dawn": { d: "50% 50%", m: "50% 55%" },
  "siwa-afternoon": { d: "50% 45%", m: "54% 55%" },
  "siwa-dusk": { d: "50% 60%", m: "60% 60%" },
};

interface Layers {
  /** The selection these layers were computed for. */
  forKey: EditionKey;
  /** The photograph that is fully visible. It stays until its replacement has loaded. */
  shown: EditionKey;
  /** The photograph being loaded on top of it, if any. */
  incoming: EditionKey | null;
  /** True once `incoming` has loaded and is opening over the old one. */
  ready: boolean;
}

/**
 * The opening: the photograph is the whole first screen, and the controls float on it as glass. City chips at
 * the top, the city name and edition title low at the reading start, the hour dock at the bottom, the route
 * card at the reading end. Destination and hour are read from the address (/ar/cairo/dusk), so every state is
 * a real, shareable URL and back and forward work without extra code.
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
  const stage = useRef<HTMLElement>(null);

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

  /** The new photograph opens as a circle of light from the control that was used. */
  const select = useCallback(
    (nextCity: CityId, nextTime: TimeId, from: HTMLElement | null) => {
      if (nextCity === city && nextTime === time) return;
      const box = stage.current;
      if (box && from) {
        const a = box.getBoundingClientRect();
        const b = from.getBoundingClientRect();
        box.style.setProperty("--cx", `${Math.round(b.left + b.width / 2 - a.left)}px`);
        box.style.setProperty("--cy", `${Math.round(b.top + b.height / 2 - a.top)}px`);
      }
      window.history.pushState(null, "", withBase(atlasPath(locale, nextCity, nextTime)));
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

  /** The opening finished: the new photograph becomes the base and the old one is dropped. */
  const commit = useCallback((k: EditionKey) => {
    setLayers((prev) => (prev.incoming === k && prev.ready ? { ...prev, shown: k, incoming: null, ready: false } : prev));
  }, []);

  // A photograph that is already in memory never fires a load event, so check for it after each change.
  // Waiting one frame lets the hidden state paint first, which keeps the opening.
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

  // The words change with the photograph, not before it: photo, title and route arrive together.
  // The dock and the chips answer the press at once, so the visitor always sees that the choice was taken.
  const visibleKey = layers.incoming && layers.ready ? layers.incoming : layers.shown;
  const visible = view.editions[visibleKey];
  const visibleCity = view.cities.find((c) => c.id === visible.city)!;
  const visibleTime = view.times.find((x) => x.id === visible.time)!.name;
  const loading = layers.incoming !== null && !layers.ready;
  const stack = layers.incoming ? [layers.shown, layers.incoming] : [layers.shown];

  return (
    <div className="theme atlas" data-city={city} data-time={time}>
      <section className="stage" aria-labelledby="hero-title" ref={stage}>
        <div className="stage__photo" data-loading={loading || undefined}>
          {stack.map((k, i) => {
            const top = i === 1;
            const e = view.editions[k];
            return (
              <div
                key={k}
                className="stage__layer"
                data-state={top ? (layers.ready ? "in" : "wait") : "base"}
                style={
                  {
                    backgroundColor: e.photo.wide.color,
                    "--pd": CROP[k].d,
                    "--pm": CROP[k].m,
                  } as React.CSSProperties
                }
                onAnimationEnd={top ? (ev) => ev.animationName === "stage-open" && commit(k) : undefined}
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
                    sizes="100vw"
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
          <span className="stage__veil" aria-hidden="true" />
          <span className="frame__progress" aria-hidden="true" />
        </div>

        <div className="stage__hero">
          <nav className="cities glass" data-cities="" aria-label={t.chooseCity}>
            <ul>
              {view.cities.map((c) => (
                <li key={c.id}>
                  <a
                    className="city"
                    href={withBase(atlasPath(locale, c.id, time))}
                    aria-current={c.id === city ? "page" : undefined}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      select(c.id, time, e.currentTarget);
                    }}
                  >
                    <span className="city__thumb" style={{ backgroundColor: view.editions[`${c.id}-${time}` as EditionKey].photo.wide.color }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={asset(`/photos/${c.id}-${time}-wide-640.webp`)} alt="" width={96} height={96} decoding="async" />
                    </span>
                    <span className="city__name">
                      <span>{c.name}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="title" key={visibleKey}>
            <p className="title__edition">
              <i aria-hidden="true" />
              {t.edition(visibleTime)}
            </p>
            <h1 id="hero-title">
              <span className="title__city">{visibleCity.name}</span>
              <span className="title__head" id="hero-headline">
                {visible.headline}
              </span>
            </h1>
          </div>

          <HourDock times={view.times} time={time} legend={t.chooseTime} onSelect={(next, from) => select(city, next, from)} />

          <a className="stage__jump btn btn--primary" href="#route-card">
            {t.routePreview}
          </a>
        </div>

        <aside className="route-card glass" id="route-card" aria-labelledby="route-card-title">
          <h2 id="route-card-title">
            {t.routePreview}
            <small>{t.stopsCount(visible.stops.length)}</small>
          </h2>
          <ol key={visibleKey}>
            {visible.stops.map((s, i) => (
              <li key={s.place} style={{ "--i": i } as React.CSSProperties}>
                <span className="route-card__pic" style={{ backgroundColor: s.photo?.color }}>
                  {s.photo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={`${s.photo.base}-480.webp`} alt="" width={128} height={128} loading="lazy" decoding="async" />
                  )}
                </span>
                <span className="route-card__n" aria-hidden="true">
                  {i + 1}
                </span>
                <bdi className="route-card__name">{s.name}</bdi>
              </li>
            ))}
          </ol>
          <Link className="btn btn--primary route-card__go" data-go="" href={routePath(locale, city, time)}>
            {t.explore}
          </Link>
          <details className="credit">
            <summary>
              {t.photoBy} <bdi>{visible.credit.creator}</bdi>
            </summary>
            <p>
              <span>{visible.caption}</span>
              <a href={visible.credit.licenseUrl} rel="noreferrer">
                {t.license} <bdi>{visible.credit.license}</bdi>
              </a>
              <a href={visible.credit.source} rel="noreferrer">
                {t.viewSource}
              </a>
            </p>
          </details>
        </aside>

        <p className="sr-only" role="status" aria-live="polite">
          {loading ? t.loadingPhoto(timeName) : ""}
        </p>
      </section>
      {children}
    </div>
  );
}
