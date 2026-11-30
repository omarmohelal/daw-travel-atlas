"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CityId, EditionKey, Locale, TimeId } from "@/content/types";
import { ui } from "@/content/ui";
import { atlasPath, parseAtlasPath, routePath, withBase } from "@/lib/paths";
import { editionTitle } from "@/lib/meta";
import type { AtlasView } from "@/lib/view";
import { ArcControl } from "./ArcControl";
import { SunIcon } from "./Icons";
import { Photo } from "./Photo";

/**
 * Art direction per photograph. `d` is the object-position of the landscape crop, `m` of the phone crop.
 * `side` is the physical side the panel takes on wide screens: the photographs are never mirrored, so in
 * Arabic the panel stays on the same side and never covers the subject.
 */
const CROP: Record<EditionKey, { d: string; m: string; side: "left" | "right" }> = {
  "istanbul-dawn": { d: "50% 62%", m: "88% 70%", side: "left" },
  "istanbul-afternoon": { d: "50% 40%", m: "28% 50%", side: "right" },
  "istanbul-dusk": { d: "50% 52%", m: "58% 50%", side: "left" },
  "cairo-dawn": { d: "50% 70%", m: "50% 75%", side: "left" },
  "cairo-afternoon": { d: "50% 30%", m: "34% 30%", side: "right" },
  "cairo-dusk": { d: "50% 40%", m: "62% 45%", side: "left" },
  "siwa-dawn": { d: "50% 50%", m: "50% 55%", side: "left" },
  "siwa-afternoon": { d: "50% 45%", m: "54% 55%", side: "right" },
  "siwa-dusk": { d: "50% 60%", m: "60% 60%", side: "left" },
};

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
 * The opening: one photograph, and one panel where the city, the edition title, the light arc (the hour
 * control) and the route action sit together. Destination and hour are read from the address
 * (/ar/cairo/dusk), so every state is a real, shareable URL and back and forward work without extra code.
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

  /** The crossfade finished: the new photograph becomes the base and the old one is dropped. */
  const commit = useCallback((k: EditionKey) => {
    setLayers((prev) => (prev.incoming === k && prev.ready ? { ...prev, shown: k, incoming: null, ready: false } : prev));
  }, []);

  // A photograph that is already in memory never fires a load event, so check for it after each change.
  // Waiting one frame lets the hidden state paint first, which keeps the crossfade.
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

  // The words change with the photograph, not before it: photo, title and first stop arrive together.
  // The arc answers the press at once, so the visitor always sees that the choice was taken.
  const visibleKey = layers.incoming && layers.ready ? layers.incoming : layers.shown;
  const visible = view.editions[visibleKey];
  const loading = layers.incoming !== null && !layers.ready;
  const stack = layers.incoming ? [layers.shown, layers.incoming] : [layers.shown];
  const crop = CROP[visibleKey];

  // Every edition of this city shares one grid cell, so the panel keeps the height of the longest title.
  const siblings = view.times.map((x) => view.editions[`${city}-${x.id}` as EditionKey]);
  const ghosts = siblings.filter((e) => e !== visible);

  return (
    <div className="theme atlas" data-city={city} data-time={time}>
      <section className="stage" aria-labelledby="hero-headline" data-side={crop.side}>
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
          <span className="frame__progress" aria-hidden="true" />
        </div>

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

        <div className="panel">
          <div className="panel__title">
            <nav className="cities" aria-label={t.chooseCity}>
              <ul>
                {view.cities.map((c) => (
                  <li key={c.id}>
                    <a
                      href={withBase(atlasPath(locale, c.id, time))}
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
            <div className="stack">
              <h1 id="hero-headline" className="display panel__headline">
                {visible.headline}
              </h1>
              {ghosts.map((e) => (
                <span key={e.headline} className="display panel__headline stack__ghost" aria-hidden="true">
                  {e.headline}
                </span>
              ))}
            </div>
          </div>

          <div className="panel__control">
            <ArcControl
              locale={locale}
              times={view.times}
              time={time}
              legend={t.chooseTime}
              onSelect={(next) => select(city, next)}
            />
            <div className="panel__go">
              <p className="first-stop">
                <span className="first-stop__label">{t.firstStop}</span>
                <span className="stack">
                  <bdi className="first-stop__name">{visible.stops[0]}</bdi>
                  {ghosts.map((e) => (
                    <bdi key={e.headline} className="first-stop__name stack__ghost" aria-hidden="true">
                      {e.stops[0]}
                    </bdi>
                  ))}
                </span>
              </p>
              <Link className="btn btn--photo" href={routePath(locale, city, time)}>
                {t.explore}
              </Link>
            </div>
          </div>
        </div>

        <p className="sr-only" role="status" aria-live="polite">
          {loading ? t.loadingPhoto(timeName) : ""}
        </p>
      </section>
      {children}
    </div>
  );
}
