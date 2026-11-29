import Link from "next/link";
import type { EditionKey, Locale } from "@/content/types";
import { ui } from "@/content/ui";
import { routePath } from "@/lib/paths";
import type { AtlasView } from "@/lib/view";
import { SafePhoto } from "./SafePhoto";

/** All nine editions as a dense index: one row per destination, one column per hour. */
export function EditionIndex({ locale, view }: { locale: Locale; view: AtlasView }) {
  const t = ui[locale];
  return (
    <section className="index" aria-labelledby="index-title">
      <header className="index__head">
        <h2 id="index-title" className="display display--2">
          {t.indexTitle}
        </h2>
        <p>{t.indexIntro}</p>
      </header>
      <div className="index__rows">
        {view.cities.map((c) => (
          <div className="index__row" key={c.id} data-city={c.id}>
            <h3 className="index__city display">
              {c.name}
              <span>{c.country}</span>
            </h3>
            <ul>
              {view.times.map((x) => {
                const e = view.editions[`${c.id}-${x.id}` as EditionKey];
                return (
                  <li key={x.id}>
                    <Link className="index__card" href={routePath(locale, c.id, x.id)} prefetch={false}>
                      <span className="frame frame--thumb">
                        <SafePhoto photo={e.photo} alt="" mode="wide" sizes="(max-width: 699px) 44vw, 22vw" label={c.name} />
                      </span>
                      <span className="label">{x.name}</span>
                      <span className="index__headline">{e.headline}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
