import { createImageUrlBuilder } from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url";
import { sanityClient } from "sanity:client";

const builder = createImageUrlBuilder(sanityClient);

/** Build a Sanity image URL. Chain .width()/.height() etc. as needed. */
export function urlForImage(source: SanityImageSource) {
  return builder.image(source).auto("format").fit("max");
}

/** Widths good enough for 1x/2x across phone → desktop without bloating srcset. */
const SRCSET_WIDTHS = [480, 768, 1024, 1440, 1920, 2400];

/**
 * Responsive `srcset` for a Sanity image, capped at `maxWidth` so we never ask
 * for more pixels than the layout can use.
 *
 * ```astro
 * const img = responsiveImage(block.image, 1600);
 * <img src={img.src} srcset={img.srcset} sizes="(max-width: 768px) 100vw, 800px" />
 * ```
 */
export function responsiveImage(source: SanityImageSource, maxWidth = 1600) {
  const widths = SRCSET_WIDTHS.filter((w) => w <= maxWidth);
  if (widths.length === 0) widths.push(maxWidth);

  return {
    src: urlForImage(source).width(widths[widths.length - 1]).url(),
    srcset: widths
      .map((w) => `${urlForImage(source).width(w).url()} ${w}w`)
      .join(", "),
  };
}
