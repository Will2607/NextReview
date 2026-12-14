import Image from "next/image";

interface LazyLoadedImageProps {
  src?: string;
  alt?: string;
}

export function LazyLoadedImage({
  src = "/images/aircraft/narrow-body.jpg",
  alt = "Narrow-body aircraft parked at the gate",
}: LazyLoadedImageProps) {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        maxWidth: "40rem",
        aspectRatio: "3 / 2",
        overflow: "hidden",
      }}
    >
      {/*
        Native lazy loading is the default for next/image. It is suitable
        for a below-the-fold aircraft or destination image that is not needed
        for the first view. IntersectionObserver is unnecessary here.
        The source path is illustrative.
      */}
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 48rem) 100vw, 40rem"
        loading="lazy"
        style={{ objectFit: "cover" }}
      />
    </div>
  );
}
