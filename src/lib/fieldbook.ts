"use client";

import { useSyncExternalStore } from "react";
import { isCity, isTime, type CityId, type TimeId } from "@/content/types";

/*
  The fieldbook is a list of saved stops kept in localStorage.
  An entry is "<city>/<time>/<place>", for example "istanbul/dusk/maidens-tower", so it is the
  same in every language and always links back to the edition it was saved from.
  If storage is blocked (private mode, disabled cookies) the list lives in memory for the tab.
*/
const KEY = "daw:fieldbook:v1";
const EVENT = "daw:fieldbook";
const EMPTY: readonly string[] = Object.freeze([]);

let memory: string[] | null = null; // in-memory fallback, used only when storage throws
let cacheRaw: string | null | undefined;
let cacheList: readonly string[] = EMPTY;

function readRaw(): string | null {
  if (memory) return JSON.stringify(memory);
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    memory = [];
    return "[]";
  }
}

function parse(raw: string | null): readonly string[] {
  if (!raw) return EMPTY;
  try {
    const v: unknown = JSON.parse(raw);
    if (!Array.isArray(v)) return EMPTY;
    const clean = v.filter((x): x is string => typeof x === "string" && parseEntry(x) !== null);
    return clean.length ? clean : EMPTY;
  } catch {
    return EMPTY;
  }
}

function getSnapshot(): readonly string[] {
  const raw = readRaw();
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    cacheList = parse(raw);
  }
  return cacheList;
}

function write(list: string[]) {
  const raw = JSON.stringify(list);
  if (memory) memory = list;
  else {
    try {
      window.localStorage.setItem(KEY, raw);
    } catch {
      memory = list;
    }
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export const entryId = (city: CityId, time: TimeId, place: string) => `${city}/${time}/${place}`;

export function parseEntry(id: string): { city: CityId; time: TimeId; place: string } | null {
  const [city, time, place, extra] = id.split("/");
  if (!city || !time || !place || extra !== undefined || !isCity(city) || !isTime(time)) return null;
  return { city, time, place };
}

export function toggleEntry(id: string): boolean {
  const list = [...getSnapshot()];
  const at = list.indexOf(id);
  if (at >= 0) list.splice(at, 1);
  else list.push(id);
  write(list);
  return at < 0;
}

export function removeEntry(id: string) {
  write(getSnapshot().filter((x) => x !== id));
}

/** Saved entries. Empty during server rendering and the first client paint, then the stored list. */
export function useFieldbook(): readonly string[] {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
}

function storageBlocked(): boolean {
  getSnapshot();
  if (memory) return true;
  try {
    window.localStorage.setItem(KEY + ":probe", "1");
    window.localStorage.removeItem(KEY + ":probe");
    return false;
  } catch {
    return true;
  }
}

/** True when the browser refuses localStorage, so the page can say saves are temporary. */
export function useStorageBlocked(): boolean {
  return useSyncExternalStore(
    () => () => {},
    storageBlocked,
    () => false,
  );
}
