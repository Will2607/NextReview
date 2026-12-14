import Image from "next/image";

interface ResponsiveImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  /**
   * sizes must describe the layout that contains this image.
   * A reusable component cannot hardcode one sizes value for every caller,
   * because card grids, heroes, and article columns occupy different slots.
   */
  sizes: string;
}

export function ResponsiveImage({
  src,
  alt,
  width,
  height,
  sizes,
}: ResponsiveImageProps) {
  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      style={{ width: "100%", height: "auto" }}
    />
  );
}
