import Image from "next/image";

interface ImageWithPlaceholderProps {
  src: string;
  alt: string;
  /**
   * A string source cannot use placeholder="blur" unless blurDataURL is provided.
   * The value should be a small data URL. A large Base64 placeholder increases
   * the HTML or JavaScript payload.
   */
  blurDataURL: string;
  width?: number;
  height?: number;
}

export function ImageWithPlaceholder({
  src,
  alt,
  blurDataURL,
  width = 1200,
  height = 800,
}: ImageWithPlaceholderProps) {
  return (
    <figure style={{ margin: 0, maxWidth: "40rem" }}>
      {/*
        The blur placeholder is a small preview shown while the final image loads.
        It is enlarged and blurred, then removed when the optimized image arrives.
        A placeholder is not an error fallback, and it does not reduce the final
        image transfer size.
        Manual integration must supply a real blurDataURL. A minimal valid
        placeholder that may be passed during study is a tiny GIF data URL.
      */}
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes="(max-width: 48rem) 100vw, 40rem"
        placeholder="blur"
        blurDataURL={blurDataURL}
        style={{ width: "100%", height: "auto" }}
      />
      <figcaption>Cabin illustration shown after the final image loads</figcaption>
    </figure>
  );
}
