import type { SiteFigure } from "@shared/content/model";
import { cn } from "@/lib/utils";

/** AVIF, WebP and JPEG source sets for images made by scripts/images.ts ("<base>-<width>.<ext>"). */
const srcSet = (base: string, widths: number[], ext: string) => widths.map((w) => `${base}-${w}.${ext} ${w}w`).join(", ");

export function Picture({ base, widths, width, height, alt, sizes, className, eager = false }: { base: string; widths: number[]; width: number; height: number; alt: string; sizes: string; className?: string; eager?: boolean }) {
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(base, widths, "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(base, widths, "webp")} sizes={sizes} />
      <img
        src={`${base}-${widths[widths.length - 1]}.jpg`}
        srcSet={srcSet(base, widths, "jpg")}
        sizes={sizes}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? "eager" : "lazy"}
        // @ts-expect-error React 18 passes the lowercase attribute through but does not type it.
        fetchpriority={eager ? "high" : undefined}
        // The picture of the first screen comes in the same frame as everything around it.
        decoding={eager ? "sync" : "async"}
        className={className}
      />
    </picture>
  );
}

/** A figure with its caption. One from a paper sits on the white it was drawn for, and a photo fills its frame. */
export function Figure({ figure, sizes, photo = false, className }: { figure: SiteFigure; sizes: string; photo?: boolean; className?: string }) {
  return (
    <figure className={cn("m-0", className)}>
      <div className={cn("overflow-hidden rounded-lg border border-rule", !photo && "bg-white p-3")}>
        <Picture {...figure} sizes={sizes} className="h-auto w-full" />
      </div>
      <figcaption className="mt-3 max-w-text text-small text-quiet">{figure.caption}</figcaption>
    </figure>
  );
}
