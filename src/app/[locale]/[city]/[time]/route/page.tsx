import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { ArrowIcon, SunIcon } from "@/components/Icons";
import { RouteExplorer } from "@/components/RouteExplorer";
import { SafePhoto } from "@/components/SafePhoto";
import { ShareBar } from "@/components/ShareBar";
import { LOCALES, isCity, isLocale, isTime, type EditionKey, type Locale } from "@/content/types";
import { ui } from "@/content/ui";
import { CROP } from "@/lib/crop";
import { editionTitle } from "@/lib/meta";
import { allEditionParams, asset, atlasPath, routePath } from "@/lib/paths";
import { routeView } from "@/lib/view";

export const generateStaticParams = () => LOCALES.flatMap((locale) => allEditionParams().map((p) => ({ locale, ...p })));

export async function generateMetadata({ params }: PageProps<"/[locale]/[city]/[time]/route">): Promise<Metadata> {
  const { locale, city, time } = await params;
  if (!isLocale(locale) || !isCity(city) || !isTime(time)) return {};
  const m = routeView(locale, city, time);
  const title = `${ui[locale].routeTitle}: ${editionTitle(locale, m.headline, m.cityName, m.timeName)}`;
  const other: Locale = locale === "en" ? "ar" : "en";
  return {
    title,
    description: m.excerpt,
    alternates: {
      canonical: routePath(locale, city, time),
      languages: { [locale]: routePath(locale, city, time), [other]: routePath(other, city, time) },
    },
    openGraph: {
      title,
      description: m.excerpt,
      url: routePath(locale, city, time),
      type: "article",
      images: [{ url: asset(`/photos/${city}-${time}-og.jpg`), width: 1200, height: 630, alt: m.caption }],
    },
  };
}

export default async function RoutePage({ params }: PageProps<"/[locale]/[city]/[time]/route">) {
  const { locale, city, time } = await params;
  if (!isLocale(locale) || !isCity(city) || !isTime(time)) notFound();
  const t = ui[locale];
  const m = routeView(locale, city, time);
  const sep = locale === "ar" ? "، " : ", ";
  const key: EditionKey = `${city}-${time}`;
  const word = locale === "ar" ? [m.cityName] : [...m.cityName.toLocaleUpperCase("en")];
  const [lead, ...rest] = m.story;

  return (
    <article className="theme edition" data-city={city} data-time={time}>
      <header className="rt-open">
        <div className="rt-top">
          <Link href={atlasPath(locale, city, time)} className="kicker__back">
            <ArrowIcon />
            {t.backToAtlas}
          </Link>
          <p className="kicker">
            <SunIcon time={time} />
            <span>
              {m.cityName}
              {sep}
              {m.country}
            </span>
            <span className="kicker__dot" aria-hidden="true" />
            <span>{t.edition(m.timeName)}</span>
          </p>
        </div>
        <p className="rt-word" aria-hidden="true">
          {word.map((ch, i) => (
            <span key={i} style={{ "--i": i } as React.CSSProperties}>
              {ch}
            </span>
          ))}
        </p>
        <div className="rt-copy">
          <h1 className="display opening__headline">{m.headline}</h1>
          <div className="rt-aside">
            <p className="opening__standfirst">{m.excerpt}</p>
            <ShareBar locale={locale} title={m.headline} />
          </div>
        </div>
        <figure className="rt-figure">
          <ViewTransition name={`photo-${key}`} share="morph" default="none">
            <div className="rt-photo" style={{ backgroundColor: m.photo.wide.color, "--pd": CROP[key].d, "--pm": CROP[key].m } as React.CSSProperties}>
              <SafePhoto photo={m.photo} alt={m.caption} sizes="100vw" priority label={m.cityName} />
            </div>
          </ViewTransition>
          <figcaption className="caption">
            <span>{m.caption}</span>{" "}
            <span className="caption__credit">
              {t.photoBy}:{" "}
              <a href={m.credit.source} rel="noreferrer">
                <bdi>{m.credit.creator}</bdi>
              </a>
              {sep}
              <bdi>{m.credit.license}</bdi>
            </span>
          </figcaption>
        </figure>
      </header>

      <div className="story">
        {/* The lead is set word by word so the scroll can bring it up to full ink. */}
        <p className="story__lead">
          {lead.split(" ").map((w, i) => (
            <span key={i} className="w">
              {w}{" "}
            </span>
          ))}
        </p>
        {rest.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>

      <RouteExplorer locale={locale} model={m} />

      <section className="sources" aria-labelledby="sources-title">
        <h2 id="sources-title" className="label">
          {t.sources}
        </h2>
        <ul>
          {m.sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} rel="noreferrer" lang="en" dir="ltr">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <nav className="others" aria-labelledby="others-title">
        <h2 id="others-title" className="display display--2">
          {t.otherTimes(m.cityName)}
        </h2>
        <ul>
          {m.others.map((o) => (
            <li key={o.time}>
              <Link className="index__card" href={o.href}>
                <span className="index__photo">
                  <SafePhoto photo={o.photo} alt="" mode="wide" sizes="(max-width: 699px) 92vw, 44vw" label={m.cityName} />
                </span>
                <span className="index__text">
                  <span className="label">
                    <SunIcon time={o.time} />
                    {o.timeName}
                  </span>
                  <span className="index__headline">{o.headline}</span>
                </span>
                <i className="index__go" aria-hidden="true">
                  <ArrowIcon />
                </i>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}
