import Image, { type StaticImageData } from "next/image";

type AirlineLogoSource = string | StaticImageData;

interface AirlineLogoProps {
  airlineName: string;
  src: AirlineLogoSource;
  width: number;
  height: number;
  /**
   * When the airline name is already visible beside the logo, the image is
   * decorative and should use an empty alternative. When the logo is the only
   * identification of the airline, the alternative text includes that name.
   */
  decorative?: boolean;
}

export function AirlineLogo({
  airlineName,
  src,
  width,
  height,
  decorative = false,
}: AirlineLogoProps) {
  const alt = decorative ? "" : `${airlineName} logo`;

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      // Logos should keep their full mark. Contain scales the image inside
      // the box without cropping lettering or the airline symbol.
      style={{ objectFit: "contain", width, height: "auto" }}
    />
  );
}

export function NorthstarAirLogo() {
  // Illustrative public path. The file is not created by this collection.
  // A trusted SVG is served unoptimized automatically when the source ends
  // with ".svg". This example does not enable SVG optimization.
  return (
    <AirlineLogo
      airlineName="Northstar Air"
      src="/images/airlines/northstar-air.svg"
      width={160}
      height={48}
      decorative={false}
    />
  );
}
