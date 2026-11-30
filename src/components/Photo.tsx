import { asset } from "@/lib/paths";
import type { PhotoView } from "@/lib/view";

const set = (id: string, kind: "wide" | "tall", widths: number[], ext: string) =>
  widths.map((w) => `${asset(`/photos/${id}-${kind}-${w}.${ext}`)} ${w}w`).join(", ");

interface Props {
  photo: PhotoView;
  alt: string;
  /** `art` serves the separate phone crop below 700px; `wide` always serves the landscape crop. */
  mode?: "art" | "wide";
  /** The `sizes` value for the landscape crop. */
  sizes: string;
  priority?: boolean;
  onLoad?: React.ReactEventHandler<HTMLImageElement>;
  onError?: React.ReactEventHandler<HTMLImageElement>;
  imgRef?: React.Ref<HTMLImageElement>;
}

/** Responsive AVIF/WebP picture with an art directed phone crop. The frame around it reserves the space. */
export function Photo({ photo, alt, mode = "art", sizes, priority = false, onLoad, onError, imgRef }: Props) {
  const { id, wide, tall } = photo;
  return (
    <picture>
      {mode === "art" && (
        <>
          <source
            media="(max-width: 699px)"
            type="image/avif"
            srcSet={set(id, "tall", tall.widths, "avif")}
            sizes="100vw"
          />
          <source
            media="(max-width: 699px)"
            type="image/webp"
            srcSet={set(id, "tall", tall.widths, "webp")}
            sizes="100vw"
          />
        </>
      )}
      <source type="image/avif" srcSet={set(id, "wide", wide.widths, "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={set(id, "wide", wide.widths, "webp")} sizes={sizes} />
      <img
        ref={imgRef}
        src={asset(`/photos/${id}-wide.jpg`)}
        alt={alt}
        width={1536}
        height={1024}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        onLoad={onLoad}
        onError={onError}
      />
    </picture>
  );
}
