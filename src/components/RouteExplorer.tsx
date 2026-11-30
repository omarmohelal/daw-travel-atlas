"use client";

import { useCallback, useRef, useState, useSyncExternalStore } from "react";
import type { Locale } from "@/content/types";
import { ui } from "@/content/ui";
import { entryId, toggleEntry, useFieldbook } from "@/lib/fieldbook";
import { formatDistance, scaleBar, spreadMarkers } from "@/lib/geo";
import type { RouteViewModel, StopView } from "@/lib/view";
import { CityMark } from "./CityMark";
import { ArrowIcon, BookmarkIcon } from "./Icons";

const MAP_W = 960; // px of the generated map image; marker positions are percentages of it

const subscribeUrl = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  window.addEventListener("popstate", cb);
  return () => {
    window.removeEventListener("hashchange", cb);
    window.removeEventListener("popstate", cb);
  };
};
/** The stop named in the address: ?stop=<place>, or the older #<place> links. */
const readUrlStop = () =>
  new URLSearchParams(window.location.search).get("stop") ?? decodeURIComponent(window.location.hash.slice(1));

/**
 * The map and the ordered list are two views of one selection, and the close-up beside the map shows it.
 * The selection is written to the address (?stop=), so a shared link opens on the same stop.
 * Everything on the map is also in the list, so the route works without the map.
 */
export function RouteExplorer({ locale, model }: { locale: Locale; model: RouteViewModel }) {
  const t = ui[locale];
  const saved = useFieldbook();
  const fromUrl = useSyncExternalStore(subscribeUrl, readUrlStop, () => "");
  const [picked, setPicked] = useState<string | null>(null);
  const [mapFailed, setMapFailed] = useState(false);
  const [announce, setAnnounce] = useState("");
  const listRef = useRef<HTMLOListElement>(null);

  const known = (p: string | null) => (p && model.stops.some((s) => s.place === p) ? p : null);
  const selected = known(picked) ?? known(fromUrl) ?? model.stops[0].place;
  const index = model.stops.findIndex((s) => s.place === selected);
  const active = model.stops[index];

  const select = useCallback(
    (place: string, scrollList: boolean) => {
      setPicked(place);
      const url = new URL(window.location.href);
      url.searchParams.set("stop", place);
      url.hash = "";
      window.history.replaceState(window.history.state, "", url);
      if (scrollList) {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        listRef.current
          ?.querySelector<HTMLElement>(`[data-place="${place}"]`)
          ?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
      }
    },
    [],
  );

  const step = (by: number) => {
    const next = model.stops[index + by];
    if (!next) return;
    select(next.place, true);
    setAnnounce(t.stopN(next.n, next.name));
  };

  const marks = spreadMarkers(model.stops);
  const spread = marks.some((m) => m.moved);
  const bar = scaleBar(model.map.metersPerPx, MAP_W * 0.26);
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <section className="route" aria-labelledby="route-title">
      <header className="route__head">
        <div className="route__title">
          <h2 id="route-title" className="display display--2">
            {t.routeTitle}
          </h2>
          <CityMark city={model.city} />
        </div>
        <p className="route__meta">
          <span>{model.travel}</span>
          <span>{t.totalDistance(model.total)}</span>
        </p>
        <p className="route__help">{t.routeHelp}</p>
      </header>

      <div className="route__grid">
        <div className="map" dir="ltr">
          <div className="map__sticky">
            <div className="map__canvas" role="group" aria-label={t.mapLabel(model.cityName)} data-failed={mapFailed || undefined}>
              {!mapFailed && (
                // eslint-disable-next-line @next/next/no-img-element -- pre-sized static asset, lazy loaded
                <img
                  className="map__tiles"
                  src={model.map.src}
                  alt=""
                  width={960}
                  height={720}
                  loading="lazy"
                  decoding="async"
                  onError={() => setMapFailed(true)}
                />
              )}
              <svg className="map__line" viewBox="0 0 100 75" preserveAspectRatio="none" aria-hidden="true">
                <polyline points={model.stops.map((s) => `${s.x},${s.y * 0.75}`).join(" ")} vectorEffect="non-scaling-stroke" />
                {/* A marker moved off its spot keeps a dot there and a short leader to it. */}
                {model.stops.map((s, i) =>
                  marks[i].moved ? (
                    <g key={s.place} className="map__true">
                      <line x1={s.x} y1={s.y * 0.75} x2={marks[i].x} y2={marks[i].y * 0.75} vectorEffect="non-scaling-stroke" />
                      <circle cx={s.x} cy={s.y * 0.75} r="0.9" />
                    </g>
                  ) : null,
                )}
              </svg>
              {model.stops.map((s, i) => (
                <button
                  key={s.place}
                  type="button"
                  className="pin"
                  style={{ left: `${marks[i].x}%`, top: `${marks[i].y}%` }}
                  aria-pressed={selected === s.place}
                  aria-label={t.stopN(s.n, s.name)}
                  onClick={() => select(s.place, true)}
                >
                  <span aria-hidden="true">{s.n}</span>
                </button>
              ))}
              <span className="map__north" title={t.north}>
                <svg width="10" height="14" viewBox="0 0 10 14" aria-hidden="true">
                  <path d="M5 0l5 14-5-3.5L0 14z" fill="currentColor" />
                </svg>
                <span lang={locale} aria-label={t.north}>
                  {t.northShort}
                </span>
              </span>
              <span className="map__scale" style={{ width: `${(bar.px / MAP_W) * 100}%` }} lang={locale} dir={dir}>
                {formatDistance(bar.metres, locale)}
              </span>
            </div>

            <StopFocus
              locale={locale}
              stop={active}
              total={model.stops.length}
              onPrev={index > 0 ? () => step(-1) : undefined}
              onNext={index < model.stops.length - 1 ? () => step(1) : undefined}
            />
          </div>
          <div className="map__notes" dir={dir} lang={locale}>
            {mapFailed && <p role="status">{t.mapFailed}</p>}
            <p>
              {t.mapNote}
              {spread ? ` ${t.mapSpread}` : ""}
            </p>
            <p>
              <a href="https://www.openstreetmap.org/copyright" rel="noreferrer">
                {t.mapAttribution}
              </a>
            </p>
          </div>
        </div>

        <ol className="stops" ref={listRef}>
          {model.stops.map((s) => {
            const id = entryId(model.city, model.time, s.place);
            const isSaved = saved.includes(id);
            const isSelected = selected === s.place;
            return (
              <li key={s.place} id={s.place} data-place={s.place} className="stop" data-selected={isSelected || undefined}>
                {s.fromPrevious && <p className="stop__leg">{t.fromPrevious(s.fromPrevious)}</p>}
                <div className="stop__card">
                  <h3 className="stop__title">
                    <button type="button" className="stop__select" aria-pressed={isSelected} onClick={() => select(s.place, false)}>
                      <span className="num" aria-hidden="true">
                        {s.n}
                      </span>
                      <span className="sr-only">{t.stopN(s.n, "")}</span>
                      <span className="stop__name">{s.name}</span>
                      <span className="sr-only">. {t.showOnMap}</span>
                    </button>
                  </h3>
                  {s.localName && (
                    <p className="stop__local" lang="tr" dir="ltr">
                      {s.localName}
                    </p>
                  )}
                  <p className="stop__detail">{s.detail}</p>
                  <p className="stop__why">
                    <span className="label">{t.whyNow(model.timeName)}</span>
                    {s.why}
                  </p>
                  {s.note && (
                    <p className="stop__note">
                      <span className="label">{t.goodToKnow}</span>
                      {s.note}
                    </p>
                  )}
                  <button
                    type="button"
                    className="btn btn--quiet save"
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
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>
    </section>
  );
}

/** The selected stop up close: its photograph, its place in the route, the credit, and a step to either side. */
function StopFocus({
  locale,
  stop,
  total,
  onPrev,
  onNext,
}: {
  locale: Locale;
  stop: StopView;
  total: number;
  onPrev?: () => void;
  onNext?: () => void;
}) {
  const t = ui[locale];
  const p = stop.photo;
  const set = (ext: string) => (p ? p.widths.map((w) => `${p.base}-${w}.${ext} ${w}w`).join(", ") : "");
  return (
    <figure className="focus" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
      <div className="focus__photo" style={{ backgroundColor: p?.color }}>
        {p && (
          <picture key={stop.place}>
            <source type="image/avif" srcSet={set("avif")} sizes="(min-width: 900px) 18rem, 6rem" />
            <source type="image/webp" srcSet={set("webp")} sizes="(min-width: 900px) 18rem, 6rem" />
            <img src={`${p.base}-480.webp`} alt={p.alt} width={960} height={720} decoding="async" />
          </picture>
        )}
      </div>
      <figcaption className="focus__text">
        <span className="focus__count">{t.stopOf(stop.n, total)}</span>
        <span className="focus__name">{stop.name}</span>
        {p && (
          <span className="focus__credit">
            {t.photoBy}{" "}
            <a href={p.credit.source} rel="noreferrer">
              <bdi>{p.credit.creator}</bdi>
            </a>
            {locale === "ar" ? "، " : ", "}
            {p.credit.licenseUrl ? (
              <a href={p.credit.licenseUrl} rel="noreferrer">
                <bdi>{p.credit.license}</bdi>
              </a>
            ) : (
              <bdi>{/^public domain$/i.test(p.credit.license) || !p.credit.license ? t.publicDomain : p.credit.license}</bdi>
            )}
          </span>
        )}
      </figcaption>
      <div className="focus__nav">
        <button type="button" className="focus__step focus__step--prev" onClick={onPrev} disabled={!onPrev} aria-label={t.prevStop}>
          <ArrowIcon />
        </button>
        <button type="button" className="focus__step" onClick={onNext} disabled={!onNext} aria-label={t.nextStop}>
          <ArrowIcon />
        </button>
      </div>
    </figure>
  );
}
