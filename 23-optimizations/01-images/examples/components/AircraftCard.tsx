import Image from "next/image";

interface AircraftCardProps {
  manufacturer: string;
  model: string;
  passengerCapacity: number;
  cabinConfiguration: string;
  imageSrc: string;
  imageAlt: string;
}

export function AircraftCard({
  manufacturer,
  model,
  passengerCapacity,
  cabinConfiguration,
  imageSrc,
  imageAlt,
}: AircraftCardProps) {
  return (
    <article
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "0.75rem",
        maxWidth: "24rem",
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "3 / 2",
          overflow: "hidden",
        }}
      >
        {/*
          Aircraft cards are often placed below the first view, so lazy loading
          is appropriate. Image rendering stays separate from the aircraft data.
          The caller supplies characteristics. Example values, if used later,
          should be treated as fictional rather than as real specifications.
          The image path is illustrative.
        */}
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          sizes="(max-width: 24rem) 100vw, 24rem"
          loading="lazy"
          style={{ objectFit: "cover" }}
        />
      </div>
      <h2 style={{ margin: 0 }}>
        {manufacturer} {model}
      </h2>
      <p style={{ margin: 0 }}>Passenger capacity: {passengerCapacity}</p>
      <p style={{ margin: 0 }}>Cabin configuration: {cabinConfiguration}</p>
    </article>
  );
}

export function IllustrativeAircraftCard() {
  return (
    <AircraftCard
      manufacturer="Example Aero"
      model="NA-320"
      passengerCapacity={168}
      cabinConfiguration="Fictional two-cabin layout"
      imageSrc="/images/aircraft/narrow-body.jpg"
      imageAlt="Example Aero NA-320 parked at the gate"
    />
  );
}
