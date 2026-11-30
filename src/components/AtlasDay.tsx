"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ViewTransition, useEffect, useRef } from "react";
import { TIMES, type CityId, type EditionKey, type Locale, type TimeId } from "@/content/types";
import { ui } from "@/content/ui";
import { atlasPath, routePath, withBase } from "@/lib/paths";
import { parseAtlasPath } from "@/lib/paths";
import { editionTitle } from "@/lib/meta";
import type { AtlasView } from "@/lib/view";
import { CROP } from "@/lib/crop";
import { ArrowIcon, SunIcon } from "./Icons";
import { Photo } from "./Photo";

/** Where each hour rests on the scene's timeline (0 to 3): the sun low at the start, at its height, low again. */
const REST = [0, 1, 2];
const hourAt = (t: number) => (t < 0.75 ? 0 : t < 1.75 ? 1 : 2);

/**
 * The opening, Day: the scroll is the time of day. The photograph is seen through a round window, the sun, that
 * travels along an arc as the page scrolls; inside it the city changes from dawn to afternoon to dusk, the letters
 * of the city's name drift apart, and at the end the window opens to the whole screen. Scrolling writes the hour
 * to the address, and choosing an hour (a native radio group) scrolls the scene to it, so the two never disagree.
 * Without motion (reduced motion, or before the animation code has loaded) the window stands still and the radios
 * swap the photograph.
 */
export function AtlasDay({ locale, view }: { locale: Locale; view: AtlasView; children?: React.ReactNode }) {
  const t = ui[locale];
  const pathname = usePathname();
  const { city, time } = parseAtlasPath(pathname);
  const key: EditionKey = `${city}-${time}`;
  const edition = view.editions[key];
  const cityInfo = view.cities.find((c) => c.id === city)!;
  const timeName = view.times.find((x) => x.id === time)!.name;
  const rtl = locale === "ar";
  const sep = rtl ? "، " : ", ";

  const root = useRef<HTMLDivElement>(null);
  const now = useRef({ city, time });
  const lock = useRef(0);
  const api = useRef<{ hour: () => number; toHour: (i: number, smooth: boolean) => void } | null>(null);

  useEffect(() => {
    document.title = editionTitle(locale, edition.headline, cityInfo.name, timeName);
  }, [locale, edition.headline, cityInfo.name, timeName]);

  // The scene. Loaded after the first paint, so the opening never waits for the animation code.
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let dead = false;
    let revert = () => {};
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (dead) return;
      gsap.registerPlugin(ScrollTrigger);
      const day = el.querySelector<HTMLElement>(".dy-day")!;
      const stage = el.querySelector<HTMLElement>(".dy-stage")!;
      const phone = window.matchMedia("(max-width: 699px)").matches;
      const ctx = gsap.context(() => {
        stage.dataset.live = "";
        // The sun's path. Mirrored in Arabic, so the day still runs in reading direction.
        const xs = phone ? [28, 50, 72] : [40, 58, 76];
        if (rtl) xs.forEach((x, i) => (xs[i] = 100 - x));
        const low = phone ? 37 : 56;
        const high = phone ? 34 : 31;
        const o = { x: xs[0], y: low, r: phone ? 17 : 15.5, open: 0 };
        const put = () => {
          stage.style.setProperty("--x", `${o.x}%`);
          stage.style.setProperty("--y", `${o.y}%`);
          stage.style.setProperty("--r", `${o.r + o.open * 150}vmax`);
        };
        put();
        const layers = gsap.utils.toArray<HTMLElement>(".dy-photo", stage);
        const shut = rtl ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)";
        gsap.set(layers.slice(1), { clipPath: shut });
        const letters = gsap.utils.toArray<HTMLElement>(".dy-word span", stage);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: day,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.5,
            onUpdate: (self) => {
              const at = self.progress * 3;
              stage.toggleAttribute("data-open", at > 2.5);
              // Leaving for another page resets the scroll while this scene is still mounted: never answer that
              // by writing an atlas address over the page being opened.
              if (dead || !stage.isConnected || /\/(route|fieldbook|colophon)\/?$/.test(window.location.pathname)) return;
              if (Date.now() < lock.current) return;
              const next = TIMES[hourAt(at)];
              if (next === now.current.time) return;
              now.current.time = next;
              window.history.replaceState(null, "", withBase(atlasPath(locale, now.current.city, next)));
            },
          },
        });
        tl.to(o, { x: xs[1], duration: 1, onUpdate: put }, 0)
          .to(o, { y: high, duration: 1, ease: "sine.out", onUpdate: put }, 0)
          .to(o, { x: xs[2], duration: 1, onUpdate: put }, 1)
          .to(o, { y: low, duration: 1, ease: "sine.in", onUpdate: put }, 1)
          .to(layers[1], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.5 }, 0.5)
          .to(layers[2], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.5 }, 1.5)
          .to(o, { open: 1, duration: 1, ease: "power2.in", onUpdate: put }, 2)
          .to(".dy-ring", { autoAlpha: 0, duration: 0.25 }, 2)
          .to(".dy-word", { autoAlpha: 0, duration: 0.5 }, 2.2)
          .to(".dy-scrim", { opacity: 1, duration: 0.4 }, 2.5);
        if (letters.length > 1)
          tl.to(letters, { yPercent: (i) => (i % 2 ? -1 : 1) * (12 + ((i * 37) % 26)), rotate: (i) => (i % 2 ? -1 : 1) * (2 + (i % 3)), duration: 3 }, 0);
        else tl.to(letters, { scale: 1.18, yPercent: -10, duration: 3 }, 0);

        // The three cities land on top of each other, each one pushing the last back.
        const cards = gsap.utils.toArray<HTMLElement>(".dy-city", el);
        cards.forEach((card, i) => {
          const plate = card.querySelector(".dy-city__photo");
          gsap.fromTo(plate, { clipPath: "inset(14% 10% 14% 10% round 26px)" }, { clipPath: "inset(0% 0% 0% 0% round 26px)", ease: "none", scrollTrigger: { trigger: card, start: "top 90%", end: "top 10%", scrub: 0.4 } });
          gsap.fromTo(card.querySelector(".dy-city__photo img"), { scale: 1.22 }, { scale: 1, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } });
          if (cards[i + 1]) gsap.fromTo(card.querySelector(".dy-city__in"), { scale: 1, filter: "brightness(1)" }, { scale: 0.92, filter: "brightness(0.62)", ease: "none", scrollTrigger: { trigger: cards[i + 1], start: "top bottom", end: "top top", scrub: true } });
        });
      }, el);

      const span = () => day.offsetHeight - window.innerHeight;
      const top = () => day.getBoundingClientRect().top + window.scrollY;
      api.current = {
        hour: () => hourAt(gsap.utils.clamp(0, 1, (window.scrollY - top()) / span()) * 3),
        toHour: (i, smooth) => {
          lock.current = Date.now() + (smooth ? 1500 : 400);
          const y = top() + span() * (REST[i] / 3) + (i ? 2 : 0);
          const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o: object) => void } }).__lenis;
          if (lenis) lenis.scrollTo(y, { immediate: !smooth, duration: 1.1, force: true });
          else window.scrollTo({ top: y, behavior: smooth ? "smooth" : "instant" });
        },
      };
      // A direct address such as /cairo/dusk opens the scene at that hour.
      const i = TIMES.indexOf(now.current.time);
      if (i > 0 && api.current.hour() !== i) api.current.toHour(i, false);
      ScrollTrigger.refresh();
      revert = () => {
        ctx.revert();
        delete stage.dataset.live;
        delete stage.dataset.open;
        api.current = null;
      };
    })();
    return () => {
      dead = true;
      revert();
    };
  }, [locale, rtl]);

  // An hour chosen by hand, or by back and forward, moves the scene to it.
  useEffect(() => {
    now.current = { city, time };
    const a = api.current;
    const i = TIMES.indexOf(time);
    if (a && a.hour() !== i) a.toHour(i, true);
  }, [city, time]);

  const go = (nextCity: CityId, nextTime: TimeId) => {
    if (nextCity === city && nextTime === time) return;
    window.history.pushState(null, "", withBase(atlasPath(locale, nextCity, nextTime)));
  };
  const plain = (e: React.MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0);
  const word = rtl ? [cityInfo.name] : [...cityInfo.name.toLocaleUpperCase("en")];

  return (
    <div className="theme atlas dy" data-city={city} data-time={time} ref={root}>
      <section className="dy-day" aria-labelledby="hero-title">
        <div className="dy-stage">
          <p className="dy-word" aria-hidden="true" key={city}>
            {word.map((ch, i) => (
              <span key={i} style={{ "--i": i } as React.CSSProperties}>
                {ch}
              </span>
            ))}
          </p>
          <div className="dy-sun">
            {view.times.map((x) => {
              const k: EditionKey = `${city}-${x.id}`;
              const e = view.editions[k];
              const on = x.id === time;
              return (
                <div key={k} className="dy-photo" data-on={on || undefined} style={{ backgroundColor: e.photo.wide.color, "--pd": CROP[k].d, "--pm": CROP[k].m } as React.CSSProperties}>
                  <Photo photo={e.photo} alt={on ? e.caption : ""} sizes="100vw" priority={on} />
                </div>
              );
            })}
            <div className="dy-scrim" />
          </div>
          <div className="dy-ring" aria-hidden="true" />

          <div className="dy-copy">
            <p className="dy-kicker">
              <SunIcon time={time} />
              <span>
                {cityInfo.name}
                {sep}
                {timeName}
              </span>
            </p>
            <h1 id="hero-title" className="dy-title">
              <span id="hero-headline" key={key}>
                {edition.headline}
              </span>
            </h1>
            <details className="dy-credit">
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

          <div className="dy-controls">
            <fieldset className="dy-hours">
              <legend className="sr-only">{t.chooseTime}</legend>
              {view.times.map((x) => (
                <label key={x.id} className="dy-hour" data-hour={x.id} data-on={x.id === time || undefined}>
                  <input type="radio" className="sr-only" name="hour" value={x.id} checked={x.id === time} onChange={() => go(city, x.id)} />
                  <SunIcon time={x.id} />
                  {x.name}
                </label>
              ))}
            </fieldset>
            <nav className="dy-cities" data-cities="" aria-label={t.chooseCity}>
              {view.cities.map((c) => (
                <a
                  key={c.id}
                  href={withBase(atlasPath(locale, c.id, time))}
                  aria-current={c.id === city ? "page" : undefined}
                  onClick={(e) => {
                    if (!plain(e)) return;
                    e.preventDefault();
                    go(c.id, time);
                  }}
                >
                  {c.name}
                </a>
              ))}
            </nav>
            <Link className="dy-go" data-go="" href={routePath(locale, city, time)}>
              <span>{t.explore}</span>
              <i aria-hidden="true">
                <ArrowIcon />
              </i>
            </Link>
          </div>
        </div>
      </section>

      <section className="dy-cities-deck" aria-label={t.chooseCity}>
        {view.cities.map((c) => {
          const k: EditionKey = `${c.id}-${time}`;
          const e = view.editions[k];
          return (
            <article key={c.id} className="dy-city" data-current={c.id === city || undefined}>
              <div className="dy-city__in">
                <div className="dy-city__text">
                  <p className="dy-city__meta">
                    <span>
                      {c.country}
                      {sep}
                      {timeName}
                    </span>
                  </p>
                  <h2 className="dy-city__name">{c.name}</h2>
                  <p className="dy-city__headline">{e.headline}</p>
                  <p className="dy-city__excerpt">{e.excerpt}</p>
                  <Link className="dy-go dy-go--ink" href={routePath(locale, c.id, time)}>
                    <span>{t.explore}</span>
                    <i aria-hidden="true">
                      <ArrowIcon />
                    </i>
                  </Link>
                </div>
                {/* The same photograph opens the route page, so it carries across the navigation. */}
                <ViewTransition name={`photo-${k}`} share="morph" default="none">
                  <div className="dy-city__photo" style={{ backgroundColor: e.photo.wide.color }}>
                    <Photo photo={e.photo} alt={e.caption} sizes="(min-width: 900px) 50vw, 100vw" />
                  </div>
                </ViewTransition>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
