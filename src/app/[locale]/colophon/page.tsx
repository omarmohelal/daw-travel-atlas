import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cities, editions, timeNames } from "@/content/atlas";
import { colophon, tableStudy, dayStudy } from "@/content/colophon";
import { DESIGN } from "@/lib/design";
import { CITIES, TIMES, isLocale, type EditionKey } from "@/content/types";
import { ui } from "@/content/ui";
import { asset } from "@/lib/paths";
import { creditView } from "@/lib/view";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/colophon">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = ui[locale];
  return {
    title: `${t.colophonTitle} · ${t.siteName}`,
    description: t.colophonIntro,
  };
}

export default async function ColophonPage({
  params,
}: PageProps<"/[locale]/colophon">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = ui[locale];
  const c = colophon[locale];
  // Light Table adds its own chapter to the case study and shows its own screens.
  const table = DESIGN === "table";
  const day = DESIGN === "day";
  const study = day ? [...c.caseStudy, dayStudy[locale]] : table ? [...c.caseStudy, tableStudy[locale]] : c.caseStudy;
  const shot = day ? "day" : table ? "table" : "hero";
  const keys = CITIES.flatMap((city) =>
    TIMES.map((time) => `${city}-${time}` as EditionKey),
  );
  const sources = [
    ...new Map(
      keys.flatMap((k) => editions[k].sources).map((s) => [s.url, s]),
    ).values(),
  ];

  return (
    <>
      <header className="page-head">
        <p className="kicker">{t.tagline}</p>
        <h1 className="display">{t.colophonTitle}</h1>
        <p className="page-head__intro">{t.colophonIntro}</p>
      </header>

      <div className="colophon">
        <section aria-labelledby="maker">
          <h2 id="maker" className="label">
            {t.madeBy}
          </h2>
          <div className="maker">
            <strong lang="en" dir="ltr">
              Omar Mohamed Helal
            </strong>
            <p>{c.role}</p>
          </div>
        </section>

        <section aria-labelledby="case">
          <h2 id="case" className="display display--2">
            {t.caseStudy}
          </h2>
          <div className="colophon__body">
            <div className="prose">
              {study.map((b) => (
                <div key={b.title} className="prose">
                  <h3>{b.title}</h3>
                  {b.body.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              ))}
            </div>
            <div className="shots">
              <figure>
                {/* eslint-disable-next-line @next/next/no-img-element -- real screenshot of this build, fixed size */}
                <img
                  src={asset(`/case/${shot}-desktop-en.webp`)}
                  alt={c.shots.desktop}
                  width={1440}
                  height={900}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>{c.shots.desktop}</figcaption>
              </figure>
              <figure>
                {/* eslint-disable-next-line @next/next/no-img-element -- real screenshot of this build, fixed size */}
                <img
                  src={asset(`/case/${shot}-phone-ar.webp`)}
                  alt={c.shots.phone}
                  width={390}
                  height={844}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>{c.shots.phone}</figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section aria-labelledby="photos">
          <h2 id="photos" className="display display--2">
            {t.photoCredits}
          </h2>
          <div className="colophon__body">
            <p className="prose">{c.photoNote}</p>
            <ul className="credits">
              {keys.map((k) => {
                const e = editions[k];
                const credit = creditView(k);
                return (
                  <li key={k}>
                    <span className="frame frame--thumb">
                      {/* eslint-disable-next-line @next/next/no-img-element -- tiny pre-sized thumbnail */}
                      <img
                        src={asset(`/photos/${k}-wide-640.webp`)}
                        alt=""
                        width={640}
                        height={427}
                        loading="lazy"
                        decoding="async"
                      />
                    </span>
                    <span className="credits__text">
                      <strong>
                        {cities[e.city].name[locale]} ·{" "}
                        {timeNames[e.time][locale]}
                      </strong>
                      <span>
                        <bdi>{credit.creator}</bdi>
                        {" · "}
                        {credit.licenseUrl ? (
                          <a href={credit.licenseUrl} rel="noreferrer">
                            <bdi>{credit.license}</bdi>
                          </a>
                        ) : (
                          <bdi>{credit.license}</bdi>
                        )}
                      </span>
                      <a
                        href={credit.source}
                        rel="noreferrer"
                        lang="en"
                        dir="ltr"
                      >
                        {credit.title}
                      </a>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section aria-labelledby="data">
          <h2 id="data" className="display display--2">
            {t.dataSources}
          </h2>
          <div className="colophon__body">
            <ul className="plain-list">
              {c.dataNotes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
            <ul className="plain-list">
              {sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} rel="noreferrer" lang="en" dir="ltr">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </>
  );
}
