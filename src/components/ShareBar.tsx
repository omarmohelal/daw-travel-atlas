"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import type { Locale } from "@/content/types";
import { ui } from "@/content/ui";
import { ShareIcon } from "./Icons";

const noop = () => () => {};

/**
 * Shares the current address, which already encodes destination, time and language.
 * Native share sheet when the browser has one, copy to clipboard always,
 * and a selectable field if the clipboard is refused.
 */
export function ShareBar({ locale, title }: { locale: Locale; title: string }) {
  const t = ui[locale];
  const canShare = useSyncExternalStore(
    noop,
    () => typeof navigator.share === "function",
    () => false,
  );
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  const [url, setUrl] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // The address already holds destination, hour, language and (on a route) the chosen stop.
  const here = () => window.location.origin + window.location.pathname + window.location.search;

  async function copy() {
    const link = here();
    setUrl(link);
    try {
      await navigator.clipboard.writeText(link);
      setStatus("copied");
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setStatus("idle"), 4000);
    } catch {
      // Clipboard blocked (permissions, insecure origin): show the link, selected, ready to copy by hand.
      setStatus("manual");
      requestAnimationFrame(() => field.current?.select());
    }
  }

  async function share() {
    try {
      await navigator.share({ title, text: t.shareText(title), url: here() });
    } catch (err) {
      if ((err as DOMException)?.name !== "AbortError") await copy();
    }
  }

  return (
    <div className="share">
      <div className="share__actions">
        {canShare && (
          <button type="button" className="btn btn--outline" onClick={share}>
            <ShareIcon />
            {t.share}
          </button>
        )}
        <button type="button" className={canShare ? "btn btn--quiet" : "btn btn--outline"} onClick={copy}>
          {!canShare && <ShareIcon />}
          {t.copyLink}
        </button>
        <span className="share__status" role="status" aria-live="polite">
          {status === "copied" ? t.shareCopied : status === "manual" ? t.shareFailed : ""}
        </span>
      </div>
      {status === "manual" && (
        <label className="share__manual">
          <span className="label">{t.shareManual}</span>
          <input ref={field} type="text" readOnly value={url} dir="ltr" onFocus={(e) => e.currentTarget.select()} />
        </label>
      )}
    </div>
  );
}
