"use client";

import { useId } from "react";
import type { TimeId } from "@/content/types";
import { SunIcon } from "./Icons";

interface Props {
  times: { id: TimeId; name: string }[];
  time: TimeId;
  legend: string;
  /** `from` is the label that was chosen: the new photograph opens from its centre. */
  onSelect: (time: TimeId, from: HTMLElement | null) => void;
}

/**
 * The hour control: three native radio buttons (one Tab stop, arrow keys and form semantics come from the
 * browser) in a glass dock. A white bead travels to the chosen hour. In Arabic the dock mirrors, so Dawn
 * sits at the reading start.
 */
export function HourDock({ times, time, legend, onSelect }: Props) {
  const name = useId();
  const at = times.findIndex((x) => x.id === time);
  return (
    <fieldset className="dock glass" style={{ "--at": at } as React.CSSProperties}>
      <legend className="sr-only">{legend}</legend>
      <span className="dock__bead" aria-hidden="true" />
      {times.map((x) => (
        <label key={x.id} className="dock__hour" data-hour={x.id} data-on={x.id === time || undefined}>
          <input
            type="radio"
            className="sr-only"
            name={name}
            value={x.id}
            checked={x.id === time}
            onChange={(e) => onSelect(x.id, e.currentTarget.closest("label"))}
          />
          <SunIcon time={x.id} />
          <span>{x.name}</span>
        </label>
      ))}
    </fieldset>
  );
}
