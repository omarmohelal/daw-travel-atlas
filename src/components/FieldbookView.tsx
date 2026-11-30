"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import type { Locale } from "@/content/types";
import { ui } from "@/content/ui";
import { parseEntry, removeEntry, useFieldbook, useStorageBlocked } from "@/lib/fieldbook";
import type { FieldbookIndex } from "@/lib/view";
import { CityMark } from "./CityMark";
import { ArrowIcon, BookmarkIcon, CloseIcon, SunIcon } from "./Icons";
import { SafePhoto } from "./SafePhoto";

const noop = () => () => {};

export function FieldbookView({ locale, index }: { locale: Locale; index: FieldbookIndex }) {
  const t = ui[locale];
  const saved = useFieldbook();
  const blocked = useStorageBlocked();
  // The stored list is unknown until the browser has hydrated; hold the layout rather than flash "empty".
  const hydrated = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const [announce, setAnnounce] = useState("");

  const groups = index.cities
    .map((c) => ({
      ...c,
      items: saved.filter((id) => parseEntry(id)?.city === c.id && index.entries[id]).map((id) => ({ id, ...index.entries[id] })),
    }))
    .filter((g) => g.items.length > 0);
  // Count only entries this version can show; a stale id from an older version is ignored, not counted.
  const count = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <div className="fieldbook">
      <header className="page-head">
        <p className="kicker">
          <BookmarkIcon filled />
          <span>{hydrated ? t.savedCount(count) : " "}</span>
        </p>
        <h1 className="display">{t.fieldbookTitle}</h1>
        <p className="page-head__intro">{t.fieldbookIntro}</p>
        {blocked && (
          <p className="notice" role="status">
            {t.fieldbookStorage}
          </p>
        )}
      </header>

      {!hydrated ? (
        <div className="fieldbook__skeleton" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      ) : groups.length === 0 ? (
        <section className="empty" aria-labelledby="empty-title">
          <div className="empty__text">
            <h2 id="empty-title" className="display display--2">
              {t.fieldbookEmptyTitle}
            </h2>
            <p>{t.fieldbookEmptyBody}</p>
          </div>
          <div className="empty__starters">
            <p className="label">{t.fieldbookEmptyStart}</p>
            <ul>
              {index.starters.map((s) => (
                <li key={s.href}>
                  <Link className="starter" href={s.href}>
                    <span className="frame frame--thumb">
                      <SafePhoto photo={s.photo} alt="" mode="wide" sizes="(max-width: 699px) 30vw, 180px" label={s.cityName} />
                    </span>
                    <span className="starter__text">
                      <span className="label">
                        {s.cityName}
                        {locale === "ar" ? "، " : ", "}
                        {s.timeName}
                      </span>
                      <span className="starter__headline">{s.headline}</span>
                    </span>
                    <ArrowIcon />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : (
        <div className="fieldbook__groups">
          {groups.map((g) => (
            <section key={g.id} className="fieldbook__group" data-city={g.id} aria-labelledby={`fb-${g.id}`}>
              <h2 id={`fb-${g.id}`} className="display display--2">
                {g.name}
                <CityMark city={g.id} />
              </h2>
              <ul>
                {g.items.map((it) => (
                  <li key={it.id} className="saved">
                    <span className="saved__photo" style={{ backgroundColor: it.photo?.color }}>
                      {it.photo && (
                        <picture>
                          <source type="image/avif" srcSet={`${it.photo.base}-480.avif`} />
                          <img src={`${it.photo.base}-480.webp`} alt="" width={480} height={360} loading="lazy" decoding="async" />
                        </picture>
                      )}
                    </span>
                    <div className="saved__text">
                      <p className="saved__edition">
                        <SunIcon time={it.time} />
                        {t.edition(it.timeName)}
                      </p>
                      <h3 className="saved__name">{it.name}</h3>
                      <p className="saved__detail">{it.detail}</p>
                      <Link className="link-arrow" href={it.href}>
                        {t.fieldbookOpen(`${it.cityName}${locale === "ar" ? "، " : ", "}${it.timeName}`)}
                        <ArrowIcon />
                      </Link>
                    </div>
                    <button
                      type="button"
                      className="btn btn--quiet saved__remove"
                      onClick={() => {
                        removeEntry(it.id);
                        setAnnounce(t.removedFeedback(it.name));
                      }}
                    >
                      <CloseIcon />
                      <span>
                        {t.remove}
                        <span className="sr-only"> {it.name}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}
