import type { CSSProperties } from "react";

interface NativeImageProps {
  destinationName: string;
}

const imageStyle: CSSProperties = {
  // CSS controls the rendered size. The width and height attributes still
  // communicate intrinsic dimensions so the browser can reserve aspect ratio.
  width: "100%",
  height: "auto",
  display: "block",
};

export function NativeImage({ destinationName }: NativeImageProps) {
  return (
    <figure style={{ margin: 0, maxWidth: "28rem" }}>
      {/*
        The browser discovers this URL, requests or reuses the resource,
        decodes it, and paints it. Native img does not receive automatic
        Next.js image transformation, resizing, or format negotiation.
        If a Next.js ESLint configuration warns about native img usage,
        that warning is expected for this educational comparison.
      */}
      <img
        src="/images/destinations/lisbon-card.jpg"
        alt={`${destinationName} waterfront at dusk, with terracotta roofs above the river`}
        width={800}
        height={500}
        loading="lazy"
        decoding="async"
        style={imageStyle}
      />
      <figcaption>{destinationName} destination photograph</figcaption>
    </figure>
  );
}
