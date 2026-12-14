import Image from "next/image";
import type { CSSProperties } from "react";

interface OptimizedImageProps {
  destinationName: string;
}

const imageStyle: CSSProperties = {
  // Rendered width follows the card. Automatic height preserves the
  // intrinsic 800 by 500 ratio declared below.
  width: "100%",
  height: "auto",
};

export function OptimizedImage({ destinationName }: OptimizedImageProps) {
  return (
    <figure style={{ margin: 0, maxWidth: "28rem" }}>
      {/*
        next/image generates responsive candidates and, with the default
        loader, points them at the Image Optimization API. The browser still
        selects a candidate, requests it, decodes it, and paints it.
        The source path is illustrative and is not assumed to exist.
      */}
      <Image
        src="/images/destinations/lisbon-card.jpg"
        alt={`${destinationName} waterfront at dusk, with terracotta roofs above the river`}
        width={800}
        height={500}
        sizes="(max-width: 48rem) 100vw, 28rem"
        style={imageStyle}
      />
      <figcaption>{destinationName} destination photograph</figcaption>
    </figure>
  );
}
