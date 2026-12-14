import Image from "next/image";

interface HeroImageProps {
  alt?: string;
}

export function HeroImage({
  alt = "Coastal route campaign showing an aircraft above the shoreline",
}: HeroImageProps) {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: "16 / 9",
        overflow: "hidden",
      }}
    >
      {/*
        A landing-page hero is a likely LCP candidate, so lazy loading is
        disabled and the browser is asked to prioritize the request.
        preload is the alternative when earlier discovery is justified.
        This example does not set preload, so loading and preload are not combined.
        The image is not guaranteed to be the LCP element on every viewport.
        The source path is illustrative.
      */}
      <Image
        src="/images/landing/hero-coast.jpg"
        alt={alt}
        fill
        sizes="100vw"
        loading="eager"
        fetchPriority="high"
        style={{ objectFit: "cover" }}
      />
    </div>
  );
}
