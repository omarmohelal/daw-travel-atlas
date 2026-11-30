"use client";

import { useEffect, useId, useRef } from "react";
import type { Locale, TimeId } from "@/content/types";
import { ARC } from "./Brand";

/* The shared arc, in a viewBox widened by 16 units at the start (room for the Dawn label) and carried on
   past Dusk as a dotted line to a ringed marker: the route that the action below it opens. */
const VB_X = -16;
const VB_W = 356;
const ROUTE_END = 322;
const pct = (x: number) => ((x - VB_X) / VB_W) * 100;

interface Props {
  locale: Locale;
  times: { id: TimeId; name: string }[];
  time: TimeId;
  legend: string;
  onSelect: (time: TimeId) => void;
}

/**
 * The hour control. Three native radio buttons (arrow keys, focus and form semantics come from the browser),
 * placed on the light arc. The sun bead travels along the arc to the chosen hour; with reduced motion it jumps.
 * In Arabic the drawing is mirrored so Dawn sits at the reading start.
 */
export function ArcControl({ locale, times, time, legend, onSelect }: Props) {
  const name = useId();
  const track = useRef<SVGPathElement>(null);
  const bead = useRef<SVGCircleElement>(null);
  const lit = useRef<SVGPathElement>(null);
  const at = useRef<number>(ARC.positions[time].t);

  useEffect(() => {
    const path = track.current;
    const dot = bead.current;
    const line = lit.current;
    if (!path || !dot || !line) return;
    const len = path.getTotalLength();
    const place = (t: number) => {
      const p = path.getPointAtLength(t * len);
      dot.setAttribute("cx", p.x.toFixed(2));
      dot.setAttribute("cy", p.y.toFixed(2));
      line.setAttribute("stroke-dasharray", `${(t * 100).toFixed(2)} 100`);
      at.current = t;
    };
    const from = at.current;
    const to = ARC.positions[time].t;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || from === to) {
      place(to);
      return;
    }
    // Length of the travel decides the time: one step is 280ms, Dawn to Dusk 420ms.
    const duration = 200 + Math.abs(to - from) * 260;
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - k, 3);
      place(from + (to - from) * eased);
      if (k < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    // A newer choice interrupts from wherever the bead is, so rapid switching never jumps back.
    return () => cancelAnimationFrame(frame);
  }, [time]);

  const start = ARC.positions[time];

  return (
    <fieldset className="arc" data-locale={locale}>
      <legend className="sr-only">{legend}</legend>
      <div className="arc__figure">
        <svg viewBox={`${VB_X} 0 ${VB_W} 80`} aria-hidden="true" focusable="false">
          <path className="arc__horizon" d={ARC.horizon} />
          <path ref={track} className="arc__track" d={ARC.path} />
          <path ref={lit} className="arc__lit" d={ARC.path} pathLength={100} strokeDasharray={`${start.t * 100} 100`} />
          <path className="arc__route" d={`M232 72H${ROUTE_END - 9}`} />
          <circle className="arc__end" cx={ROUTE_END} cy={72} r={8} />
          <circle className="arc__end-dot" cx={ROUTE_END} cy={72} r={3.5} />
          {times.map((x) => (
            <circle key={x.id} className="arc__stop" cx={ARC.positions[x.id].x} cy={ARC.positions[x.id].y} r={4.5} />
          ))}
          <circle ref={bead} className="arc__bead" cx={start.x} cy={start.y} r={ARC.beadRadius} />
        </svg>
        {/* Large touch targets on the arc itself. They only repeat the labels below, so they are hidden from assistive tech. */}
        {times.map((x) => (
          <label
            key={x.id}
            className="arc__hit"
            htmlFor={`${name}-${x.id}`}
            aria-hidden="true"
            style={
              {
                "--x": pct(ARC.positions[x.id].x).toFixed(2),
                "--y": ((ARC.positions[x.id].y / 80) * 100).toFixed(2),
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      <div className="arc__labels">
        {times.map((x) => (
          <label key={x.id} className="arc__label" style={{ "--x": pct(ARC.positions[x.id].x).toFixed(2) } as React.CSSProperties}>
            <input
              type="radio"
              id={`${name}-${x.id}`}
              name={name}
              value={x.id}
              checked={x.id === time}
              onChange={() => onSelect(x.id)}
            />
            <span>{x.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
