"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Eased wheel scrolling on desktop pointers. Touch screens keep their native scroll, and nothing runs
 * under reduced motion. Loaded after the first paint.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (still() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let stop = () => {};
    let dead = false;
    (async () => {
      const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([import("lenis"), import("gsap"), import("gsap/ScrollTrigger")]);
      if (dead) return;
      gsap.registerPlugin(ScrollTrigger);
      const lenis = new Lenis({ lerp: 0.12 });
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      (window as unknown as { __lenis?: unknown }).__lenis = lenis;
      stop = () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        delete (window as unknown as { __lenis?: unknown }).__lenis;
      };
    })();
    return () => {
      dead = true;
      stop();
    };
  }, []);
  return null;
}

/**
 * Motion for the pages that are not the opening: on a route the line on the map draws itself as the
 * list of stops scrolls past and each pin lands when the line reaches it; elsewhere blocks rise in once as they
 * enter the screen. Everything is reverted on navigation.
 */
export function PageMotion() {
  const pathname = usePathname();
  useEffect(() => {
    if (still()) return;
    let dead = false;
    let revert = () => {};
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (dead) return;
      gsap.registerPlugin(ScrollTrigger);
      const ctx = gsap.context(() => {
        const line = document.querySelector<SVGPolylineElement>(".map__line polyline");
        const stops = document.querySelector<HTMLElement>(".stops");
        if (line && stops) {
          // The line keeps its width when the map scales (non-scaling-stroke), so its dashes are measured in screen
          // pixels: the length has to be measured on screen too, and again after a resize.
          const length = () => {
            const m = line.getScreenCTM();
            if (!m) return 1;
            let sum = 0;
            for (let i = 1; i < line.points.numberOfItems; i++) {
              const a = line.points.getItem(i - 1).matrixTransform(m);
              const b = line.points.getItem(i).matrixTransform(m);
              sum += Math.hypot(b.x - a.x, b.y - a.y);
            }
            return Math.ceil(sum) + 2;
          };
          const pins = gsap.utils.toArray<HTMLElement>(".map__canvas .pin");
          gsap.set(pins, { opacity: 0 });
          const shown = pins.map(() => false);
          const sync = (progress: number) =>
            pins.forEach((pin, i) => {
              const on = progress >= i / Math.max(1, pins.length - 1) - 0.03;
              if (on === shown[i]) return;
              shown[i] = on;
              gsap.to(pin, { opacity: on ? 1 : 0, duration: 0.35, ease: "power2.out" });
            });
          sync(0);
          gsap.fromTo(
            line,
            { strokeDasharray: length, strokeDashoffset: length },
            {
              strokeDashoffset: 0,
              ease: "none",
              scrollTrigger: {
                trigger: stops,
                start: "top 82%",
                end: "bottom 62%",
                scrub: 0.4,
                invalidateOnRefresh: true,
                onUpdate: (self) => sync(self.progress),
              },
            },
          );
        }
        // The route photograph widens from the page measure to the whole screen as it rises.
        const fig = document.querySelector<HTMLElement>(".rt-figure");
        if (fig) {
          gsap.fromTo(fig, { "--open": 0 }, { "--open": 1, ease: "none", scrollTrigger: { trigger: fig, start: "top 80%", end: "top 12%", scrub: true } });
        }
        // The first line of the story comes up to full ink word by word as it is read.
        const words = gsap.utils.toArray<HTMLElement>(".story__lead .w");
        if (words.length) {
          gsap.fromTo(words, { opacity: 0.16 }, { opacity: 1, ease: "none", stagger: 0.1, scrollTrigger: { trigger: ".story__lead", start: "top 82%", end: "bottom 48%", scrub: true } });
        }
        const rise = gsap.utils.toArray<HTMLElement>(".stop, .saved, .starter, .credits > *, .others li, .rise");
        // fromTo, not from: an element still inside a CSS entrance would otherwise hand its first frame to the tween
        // as the end state and stay invisible.
        rise.forEach((node) => gsap.fromTo(node, { y: 46, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: node, start: "top 92%", once: true } }));
      });
      ScrollTrigger.refresh();
      revert = () => ctx.revert();
    })();
    return () => {
      dead = true;
      revert();
    };
  }, [pathname]);
  return null;
}
