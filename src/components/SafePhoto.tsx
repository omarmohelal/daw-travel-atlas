"use client";

import { useState } from "react";
import type { PhotoView } from "@/lib/view";
import { Photo } from "./Photo";

interface Props {
  photo: PhotoView;
  alt: string;
  mode?: "art" | "wide";
  sizes: string;
  priority?: boolean;
  /** Short text set on the fallback surface, for example the destination name. */
  label: string;
}

/** A photograph that swaps to a deliberate tinted surface if the file fails to load. */
export function SafePhoto({ label, ...photo }: Props) {
  const [failed, setFailed] = useState(false);
  if (failed)
    return (
      <span className="photo-fallback" style={{ backgroundColor: photo.photo.wide.color }} role={photo.alt ? "img" : undefined} aria-label={photo.alt || undefined}>
        <span aria-hidden={photo.alt ? true : undefined}>{label}</span>
      </span>
    );
  return (
    <Photo
      {...photo}
      onError={() => setFailed(true)}
      imgRef={(img) => {
        // An image that already failed before hydration never fires onError again.
        if (img?.complete && img.naturalWidth === 0) setFailed(true);
      }}
    />
  );
}
