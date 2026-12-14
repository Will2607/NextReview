import type { ImageLoaderProps } from "next/image";

/**
 * Hypothetical CDN origin on a reserved example hostname.
 * These URLs do not represent an available optimization service.
 * The external service, if one existed, would perform resizing and encoding.
 * This loader only constructs a URL string.
 */
const ILLUSTRATIVE_CDN_ORIGIN = "https://images.example.com";

const ALLOWED_WIDTHS = [
  32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920, 2048, 3840,
] as const;

const ALLOWED_QUALITIES = [75] as const;

const SAFE_ASSET_PATH =
  /^\/images\/[a-z0-9]+(?:[a-z0-9/_-]*[a-z0-9])?\.(?:jpg|jpeg|png|webp|avif)$/i;

function selectAllowedWidth(width: number): number {
  const requestedWidth = Number.isFinite(width) ? Math.ceil(width) : ALLOWED_WIDTHS[0];
  const match = ALLOWED_WIDTHS.find((candidate) => candidate >= requestedWidth);
  return match ?? ALLOWED_WIDTHS[ALLOWED_WIDTHS.length - 1];
}

function selectAllowedQuality(quality: number | undefined): number {
  if (quality === undefined) {
    return 75;
  }

  return ALLOWED_QUALITIES.includes(quality as (typeof ALLOWED_QUALITIES)[number])
    ? quality
    : 75;
}

function encodeAssetPath(src: string): string {
  return src
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

export default function customImageLoader({
  src,
  width,
  quality,
}: ImageLoaderProps): string {
  const safePath = SAFE_ASSET_PATH.test(src)
    ? encodeAssetPath(src)
    : "/images/unavailable.jpg";
  const selectedWidth = selectAllowedWidth(width);
  const selectedQuality = selectAllowedQuality(quality);

  return `${ILLUSTRATIVE_CDN_ORIGIN}${safePath}?w=${selectedWidth}&q=${selectedQuality}`;
}
